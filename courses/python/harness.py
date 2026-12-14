"""Runs lesson code inside Pyodide and reports back to the page.

The worker (py-worker.js) imports this file as a module and calls run_job().
- Your code runs as "main.py" in a fresh namespace and a fresh, empty folder.
- Environment variables are reset for every run, with COURSE_ENV added.
- The folder holds a fresh "checker.db" (see CHECKER_SQL) and the files in COURSE_FILES.
  Lesson code can import .py files from that folder.
- print() output is sent to the page one line at a time.
- An error is sent as a real Python traceback.
- Lesson checks are small pieces of Python. Each one becomes the body of a
  function: it returns True to pass, or a string that says what is wrong.

Inside a check you can use:
  logs                 list of printed lines
  out                  the same lines as one string
  errors               [] or [{"name", "message", "line", "traceback"}]
  src                  your code as text
  ns                   your variables as a dict (ns.get("total"))
  run_with(name=value) run your code again with top-level variables changed
  run_edited(fn)       run your code again after fn(src) edits the text
  capture(fn, *args)   call a function and collect what it prints
  re                   the regular expression module
Your own variables and functions are also there by name.
"""
import ast
import builtins
import importlib
import io
import json
import linecache
import os
import re
import shutil
import sys
import textwrap
import traceback

FILENAME = "main.py"
MAX_LINES = 500  # stop sending output after this many lines (runaway loops)

# Environment variables every run starts with, as if they were set in the terminal.
# Unit 6 reads the (fake) API token from here instead of from the code.
COURSE_ENV = {"CHECKER_TOKEN": "test-token-123"}
_START_ENV = dict(os.environ)

# Every run starts with a fresh copy of this small database as "checker.db" (Unit 7).
CHECKER_SQL = """
CREATE TABLE sites (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    active INTEGER NOT NULL
);
CREATE TABLE checks (
    id INTEGER PRIMARY KEY,
    site_id INTEGER NOT NULL REFERENCES sites (id),
    status INTEGER,
    seconds REAL,
    checked_at TEXT
);
INSERT INTO sites (id, name, active) VALUES
    (1, 'shop.example.test', 1),
    (2, 'blog.example.test', 1),
    (3, 'docs.example.test', 1),
    (4, 'old.example.test', 0);
INSERT INTO checks (id, site_id, status, seconds, checked_at) VALUES
    (1, 1, 200, 0.4, '2026-03-01 09:00'),
    (2, 2, 200, 1.1, '2026-03-01 09:00'),
    (3, 3, 500, 2.6, '2026-03-01 09:00'),
    (4, 1, 200, 0.5, '2026-03-02 09:00'),
    (5, 2, 404, 1.3, '2026-03-02 09:00'),
    (6, 3, 200, 0.9, '2026-03-02 09:00'),
    (7, 1, 200, 0.3, '2026-03-03 09:00'),
    (8, 2, 404, 1.2, '2026-03-03 09:00'),
    (9, 3, NULL, NULL, '2026-03-03 09:00');
"""

# Small files every run folder also gets (Unit 8): two modules to import and a
# requirements file to read. Lessons show their contents.
COURSE_FILES = {
    "sitecheck.py": '''"""Small helpers for the site checker."""

LIMIT = 2


def label_for(status):
    """Turn a status code into a word."""
    if status >= 400:
        return "down"
    return "up"


def is_slow(seconds, limit=LIMIT):
    """True when a response took longer than the limit."""
    return seconds > limit


if __name__ == "__main__":
    print("sitecheck was run directly")
''',
    "quick_report.py": '''"""A report script with no main guard."""

sites = ["shop.example.test", "blog.example.test"]
print("Quick report:", len(sites), "sites")


def format_line(site, status):
    return f"{site}: {status}"
''',
    "requirements.txt": "requests==2.32.3\npytest>=8.0\npython-dotenv\n",
}

# Lesson code can import files from its run folder. Don't leave .pyc files behind:
# a stale one could be picked up after the learner edits a module.
sys.dont_write_bytecode = True

_post = None  # set by the worker: a JavaScript function (kind, json_text)
_run_count = 0


def set_sender(fn):
    global _post
    _post = fn


class RunResult:
    """What one run of your code produced."""

    def __init__(self, live=False):
        self.live = live
        self.entries = []  # [{"type": "log" | "warn" | "error", "text": "..."}]
        self.error = None  # None, or a dict made by _describe()
        self.ns = {}       # your variables after the run
        self.value = None  # only used by capture()

    def _sink(self, kind, text):
        count = len(self.entries)
        if count > MAX_LINES:
            return
        if count == MAX_LINES:
            kind, text = "warn", f"Output cut off after {MAX_LINES} lines."
        self.entries.append({"type": kind, "text": text})
        if self.live and _post:
            _post("console", json.dumps({"type": kind, "text": text}))

    @property
    def logs(self):
        return [e["text"] for e in self.entries if e["type"] == "log"]


class _Stream(io.TextIOBase):
    """Stands in for sys.stdout / sys.stderr and passes on whole lines."""

    def __init__(self, kind, sink):
        self.kind = kind
        self.sink = sink
        self.pending = ""

    def writable(self):
        return True

    def write(self, text):
        self.pending += text
        while "\n" in self.pending:
            line, self.pending = self.pending.split("\n", 1)
            self.sink(self.kind, line)
        return len(text)

    def finish(self):
        if self.pending:
            self.sink(self.kind, self.pending)
            self.pending = ""


class _Redirect:
    """Context manager: send print() output to a RunResult for a while."""

    def __init__(self, run):
        self.out = _Stream("log", run._sink)
        self.err = _Stream("warn", run._sink)

    def __enter__(self):
        self.saved = sys.stdout, sys.stderr
        sys.stdout, sys.stderr = self.out, self.err

    def __exit__(self, *exc_info):
        self.out.finish()
        self.err.finish()
        sys.stdout, sys.stderr = self.saved
        return False


def _describe(exc):
    """Turn an exception into {name, message, line, traceback}."""
    tb = exc.__traceback__
    # Skip this file's own frames, so the traceback starts at your code.
    while tb is not None and tb.tb_frame.f_code.co_filename != FILENAME:
        tb = tb.tb_next
    line = None
    if isinstance(exc, SyntaxError):
        line = exc.lineno
        message = exc.msg
        tb = None
    else:
        message = str(exc)
        step = tb
        while step is not None:
            if step.tb_frame.f_code.co_filename == FILENAME:
                line = step.tb_lineno
            step = step.tb_next
    text = "".join(traceback.format_exception(type(exc), exc, tb)).rstrip()
    return {"name": type(exc).__name__, "message": message, "line": line, "traceback": text}


def _no_input(prompt=""):
    raise RuntimeError("input() does not work in this course. Put the value in a variable instead.")


def _forget_run_modules():
    """Drop modules that were imported from a run folder, so the next run (or the
    next check) imports the file as it is now."""
    for name, module in list(sys.modules.items()):
        if str(getattr(module, "__file__", "") or "").startswith("/runs/"):
            del sys.modules[name]
    importlib.invalidate_caches()


def _execute(source, live=False, tree=None):
    """Run code in a fresh namespace. Never raises: errors land in result.error."""
    _forget_run_modules()
    run = RunResult(live)
    ns = {"__name__": "__main__", "__builtins__": builtins, "input": _no_input}
    # linecache lets the traceback show the line of code that failed.
    linecache.cache[FILENAME] = (len(source), None, source.splitlines(True), FILENAME)
    with _Redirect(run):
        try:
            code = compile(tree if tree is not None else source, FILENAME, "exec")
            exec(code, ns)
        except BaseException as exc:  # also SystemExit and KeyboardInterrupt
            run.error = _describe(exc)
    run.ns = ns
    if run.error:
        run.entries.append({"type": "error", "text": run.error["traceback"]})
        if live and _post:
            _post("error", json.dumps(run.error))
    return run


def _helpers(source):
    def run_with(**values):
        """Run the code again with some top-level variables set to other values."""
        try:
            tree = ast.parse(source, FILENAME)
        except SyntaxError:
            return _execute(source)
        todo = dict(values)
        for node in tree.body:
            target = None
            if isinstance(node, ast.Assign) and len(node.targets) == 1:
                target = node.targets[0]
            elif isinstance(node, ast.AnnAssign) and node.value is not None:
                target = node.target
            if isinstance(target, ast.Name) and target.id in todo:
                new_value = ast.parse(repr(todo.pop(target.id)), mode="eval").body
                node.value = ast.copy_location(new_value, node.value)
        ast.fix_missing_locations(tree)
        return _execute(source, tree=tree)

    def run_edited(edit):
        """Run the code again after edit(source) changes the text."""
        return _execute(edit(source))

    def capture(fn, *args, **kwargs):
        """Call fn and collect what it prints. Returns a RunResult with .value."""
        run = RunResult()
        with _Redirect(run):
            try:
                run.value = fn(*args, **kwargs)
            except BaseException as exc:
                run.error = {"name": type(exc).__name__, "message": str(exc), "line": None, "traceback": ""}
        return run

    return {"run_with": run_with, "run_edited": run_edited, "capture": capture, "re": re}


def _run_tests(main, source, tests):
    helpers = _helpers(source)
    results = []
    quiet = RunResult()  # anything a check prints is thrown away
    for test in tests:
        env = dict(main.ns)
        env.update(helpers)
        env.update(
            logs=main.logs,
            out="\n".join(main.logs),
            entries=list(main.entries),
            errors=[main.error] if main.error else [],
            src=source,
            ns=main.ns,
        )
        passed, why = False, ""
        body = textwrap.indent(textwrap.dedent(test["check"]).strip(), "    ")
        try:
            with _Redirect(quiet):
                exec("def __check__():\n" + body, env)
                answer = env["__check__"]()
            passed = answer is True
            if not passed and isinstance(answer, str):
                why = answer
        except BaseException as exc:
            why = f"{type(exc).__name__}: {exc}"
        results.append({"name": test["name"], "pass": passed, "why": why})
    return results


def _fresh_surroundings():
    """Reset what a run could have changed outside its folder."""
    os.environ.clear()
    os.environ.update(_START_ENV)
    os.environ.update(COURSE_ENV)
    # The stand-in requests module (fake_requests.py) keeps a list of calls.
    fake = sys.modules.get("requests")
    if fake is not None and hasattr(fake, "_reset"):
        fake._reset()
    # The practice database for Unit 7, made new in this run's folder.
    import sqlite3
    conn = sqlite3.connect("checker.db")
    conn.executescript(CHECKER_SQL)
    conn.commit()
    conn.close()
    for name, text in COURSE_FILES.items():
        with open(name, "w", encoding="utf-8") as f:
            f.write(text)


def run_job(job_json):
    """Entry point for the worker. Takes and returns JSON text."""
    global _run_count
    job = json.loads(job_json)
    source = job.get("code") or ""
    tests = job.get("tests") or []

    # Each run gets its own empty folder, so files from one run never leak into the next.
    _run_count += 1
    folder = f"/runs/{_run_count}"
    os.makedirs(folder, exist_ok=True)
    os.chdir(folder)
    sys.path.insert(0, folder)  # so "import sitecheck" finds files in the run folder
    _fresh_surroundings()
    try:
        main = _execute(source, live=True)
        results = _run_tests(main, source, tests) if tests else None
    finally:
        if folder in sys.path:
            sys.path.remove(folder)
        _forget_run_modules()
        os.chdir("/")
        shutil.rmtree(folder, ignore_errors=True)
    return json.dumps({"results": results})
