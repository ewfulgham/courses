/* Cheat sheets, one per unit. Each section: { title, body (markdown) }. */
window.JSC = window.JSC || {};

(function () {
  const L = JSC.lines;
  JSC.cheatsheets = {
    1: [
      {
        title: "Running code",
        body: L(
          "```",
          'print("Checking", 3, "sites")   # Checking 3 sites',
          "print(type(0.42))               # <class 'float'>",
          "```",
          "- Code runs top to bottom. An error stops everything after it.",
          "- `#` starts a comment.",
          "- A line ends where the line ends. Indentation marks the blocks.",
          "- On your own machine: `python3 check.py` runs a file."
        )
      },
      {
        title: "Values and types",
        body: L(
          "```",
          '"shop.example.test"   # str   (text)',
          "200                   # int   (whole number)",
          "0.42                  # float (decimal number)",
          "True   False          # bool  (capital first letter)",
          "```",
          "- `\"200\"` is text. `200` is a number. `\"200\" == 200` is `False`."
        )
      },
      {
        title: "Variables",
        body: L(
          "```",
          "checks_done = 0      # first assignment makes the variable",
          "checks_done += 1     # same as checks_done = checks_done + 1",
          "MAX_RETRIES = 3      # capitals: please don't change (not enforced)",
          "```",
          "- snake_case names.",
          "- A typo on the left of `=` makes a new variable. No error."
        )
      },
      {
        title: "Strings",
        body: L(
          "```",
          's = "  Shop.Example.test  "',
          's.strip()              # "Shop.Example.test"',
          's.lower()              # "  shop.example.test  "',
          's.replace("a", "b")    # swap text',
          's.startswith("  S")    # True',
          'len(s)                 # 21',
          '"Example" in s         # True',
          's[0]   s[-1]           # first and last character',
          "```",
          "- Methods return a **new** string. Store the result."
        )
      },
      {
        title: "f-strings",
        body: L(
          "```",
          'f"{site}: {status}"        # values in braces',
          'f"{seconds:.2f}s"          # 2 decimal places',
          'f"{5 * 60} seconds"        # any expression',
          "```",
          "- No `f`: the braces print as text. No error.",
          "- `\"Status: \" + 200` is a `TypeError`. Use an f-string."
        )
      },
      {
        title: "Indentation and if",
        body: L(
          "```",
          "if status >= 500:",
          '    label = "server error"    # 4 spaces: inside the block',
          "elif status >= 400:",
          '    label = "client error"',
          "else:",
          '    label = "ok"',
          "print(label)                  # left edge: always runs",
          "```",
          "- First true branch wins. Put narrow conditions first.",
          "- `==` `!=` `<` `<=` `>` `>=`, joined with `and` `or` `not`.",
          "- Falsy: `False`, `0`, `\"\"`, `None`. Everything else here is truthy."
        )
      },
      {
        title: "Reading a traceback",
        body: L(
          "```",
          "Traceback (most recent call last):",
          '  File "main.py", line 2, in <module>     <- 2. where',
          "    status = int(status_text)",
          "ValueError: invalid literal for int()...   <- 1. what (read this first)",
          "```",
          "- `NameError`: unknown name, often a typo.",
          "- `TypeError`: wrong type, like text + number.",
          "- `ValueError`: right type, bad value, like `int(\"abc\")`.",
          "- `SyntaxError` / `IndentationError`: not valid Python. Nothing ran.",
          "- Convert: `int(\"200\")`, `float(\"0.42\")`, `str(200)`."
        )
      }
    ],
    2: [
      {
        title: "Lists",
        body: L(
          "```",
          'sites = ["shop.example.test", "blog.example.test"]',
          "sites[0]    sites[-1]        # first, last",
          'sites.append("docs.example.test")   # changes the list, returns None',
          "len(sites)                   # how many",
          '"blog.example.test" in sites # True or False',
          "sites[:2]                    # slice: new list, first 2 items",
          "```",
          "- Index starts at 0. A missing position is an `IndexError`."
        )
      },
      {
        title: "Dicts",
        body: L(
          "```",
          'result = {"site": "shop.example.test", "status": 200}',
          'result["status"]             # read    (missing key: KeyError)',
          'result["status"] = 503       # change',
          'result["seconds"] = 0.4      # add',
          'result.get("note")           # None when missing, no error',
          'result.get("note", "none")   # your default when missing',
          '"status" in result           # checks keys',
          "```",
          "- Keys need quotes. No dot access: `result.status` is an error."
        )
      },
      {
        title: "Lists of dicts",
        body: L(
          "```",
          "results = [",
          '    {"site": "shop.example.test", "status": 200},',
          '    {"site": "blog.example.test", "status": 404},',
          "]",
          'results[1]["site"]           # row first, then key',
          'results.append({"site": "docs.example.test", "status": 500})',
          "```",
          "- `list indices must be integers`: you gave a list a key."
        )
      },
      {
        title: "Loops",
        body: L(
          "```",
          "failures = 0                     # before the loop",
          "for result in results:",
          '    if result["status"] >= 400:',
          "        failures += 1            # inside",
          "print(failures)                  # after",
          "",
          "for i in range(3):               # 0, 1, 2",
          "for i, site in enumerate(sites): # position and item",
          "for key, value in result.items():",
          "```",
          "- Test loops with an empty list.",
          "- `while condition:` can run forever. `break` leaves a loop."
        )
      },
      {
        title: "Comprehensions",
        body: L(
          "```",
          '[r["site"] for r in results]                         # every site',
          '[r["site"] for r in results if r["status"] >= 400]   # only failures',
          "```",
          "- Read from the middle: for each, if, keep the front part.",
          "- Builds a new list. The original is unchanged.",
          "- A test at the front, with no `if`, gives a list of `True`/`False`."
        )
      },
      {
        title: "Copy vs change",
        body: L(
          "```",
          "b = a            # same list, two names",
          "b = a.copy()     # separate list (shallow copy)",
          "a.sort()         # changes a, returns None",
          "sorted(a)        # returns a new list, a unchanged",
          "```",
          "- `x = items.sort()` is always a bug: `x` is `None`.",
          "- Dicts work the same way."
        )
      },
      {
        title: "None",
        body: L(
          "```",
          "if status is None:",
          '    print("no response")',
          "elif status >= 400:      # safe: None was handled first",
          '    print("failed")',
          "```",
          "- Comes from `.get()`, from methods like `.sort()`, and from JSON `null`.",
          "- `if not x:` is also true for `0` and `\"\"`. Use `is None` when those are real values.",
          "- `NoneType` in a traceback: a value you expected is missing."
        )
      }
    ],
    3: [
      {
        title: "def and return",
        body: L(
          "```",
          "def label_for(status):",
          "    if status >= 400:",
          '        return "down"     # hands the value back, ends the function',
          '    return "up"',
          "",
          "label = label_for(503)    # call it, keep the result",
          "```",
          "- `print` shows. `return` gives. No `return` means the call gives `None`.",
          "- The `def` must come before the first call."
        )
      },
      {
        title: "Parameters and arguments",
        body: L(
          "```",
          "def report_line(site, status):       # parameters",
          '    return f"{site}: {status}"',
          "",
          'report_line("shop.example.test", 200)   # arguments, matched by position',
          "```",
          "- Wrong count: `TypeError`. Swapped order: no error, wrong output."
        )
      },
      {
        title: "Defaults",
        body: L(
          "```",
          "def is_slow(seconds, limit=2):       # limit is optional",
          "    return seconds > limit",
          "",
          "def add_failure(site, failures=None):   # never =[] or ={}",
          "    if failures is None:",
          "        failures = []",
          "```",
          "- Defaults go after required parameters.",
          "- A default is made once and shared by every call."
        )
      },
      {
        title: "Keyword arguments",
        body: L(
          "```",
          'check("shop.example.test", retries=0)             # skip timeout, keep its default',
          'check("shop.example.test", retries=1, timeout=30) # any order',
          "```",
          "- Positional first, keywords after.",
          "- A wrong name is a `TypeError`: `unexpected keyword argument`.",
          "- `*args`, `**kwargs` in a `def`: *and whatever else is passed*."
        )
      },
      {
        title: "Scope",
        body: L(
          "```",
          "TIMEOUT = 5                  # global: functions can read it",
          "",
          "def total_wait(attempts):",
          "    total = attempts * TIMEOUT   # total is local",
          "    return total",
          "```",
          "- Locals and parameters are gone when the call ends.",
          "- Assigning to a global's name inside a function makes a new local (shadowing).",
          "- `UnboundLocalError`: the function reads a name it also assigns to.",
          "- In through parameters, out through `return`. `global` is a warning sign."
        )
      },
      {
        title: "Type hints",
        body: L(
          "```",
          "def label_for(status: int) -> str:",
          '    """Turn a status code into a word."""',
          "",
          "def slow_sites(results: list[dict], limit: float = 2) -> list[str]:",
          "def find_status(site: str) -> int | None:    # might give back None",
          "```",
          "- Not checked when the code runs. A type checker checks them separately.",
          "- Review: does every path return what the hint promises?"
        )
      }
    ],
    4: [
      {
        title: "Open, read, write",
        body: L(
          "```",
          'with open("sites.txt", encoding="utf-8") as f:        # read (default)',
          "    for line in f:",
          "        name = line.strip()      # lines end with a line break",
          "",
          'with open("log.txt", "a", encoding="utf-8") as f:     # add to the end',
          '    f.write("shop.example.test up\\n")',
          "```",
          '- `"w"` empties the file first. `"a"` appends. `"r"` needs the file to exist.',
          "- `with` closes the file when the block ends.",
          "- `f.read()` gives the whole file as one string."
        )
      },
      {
        title: "Paths",
        body: L(
          "```",
          "from pathlib import Path",
          "",
          'report = Path("reports") / "today.txt"',
          "report.name      # today.txt",
          "report.stem      # today",
          "report.suffix    # .txt",
          "report.parent    # reports",
          "report.exists()",
          "report.parent.mkdir(parents=True, exist_ok=True)",
          'report.write_text("ok", encoding="utf-8")',
          'report.read_text(encoding="utf-8")',
          "```",
          "- A relative path starts from the working directory: `Path.cwd()`.",
          "- `FileNotFoundError` on a write: the folder is missing."
        )
      },
      {
        title: "JSON",
        body: L(
          "```",
          "import json",
          "",
          'with open("sites.json", encoding="utf-8") as f:',
          "    sites = json.load(f)                 # file to dicts and lists",
          "",
          'with open("results.json", "w", encoding="utf-8") as f:',
          "    json.dump(results, f, indent=2)      # dicts and lists to file",
          "",
          "json.loads(text)     # string to values",
          "json.dumps(data)     # values to string",
          "```",
          "- `true` / `false` / `null` become `True` / `False` / `None`.",
          "- `JSONDecodeError`: single quotes, a trailing comma, or a comment.",
          "- `not JSON serializable`: convert dates, sets and paths first.",
          "- Never write JSON with `str()` or an f-string."
        )
      },
      {
        title: "CSV",
        body: L(
          "```",
          "import csv",
          "",
          'with open("results.csv", newline="", encoding="utf-8") as f:',
          "    rows = list(csv.DictReader(f))       # one dict per row",
          "",
          'int(rows[0]["status"])                   # every value is text',
          "",
          'with open("report.csv", "w", newline="", encoding="utf-8") as f:',
          '    writer = csv.DictWriter(f, fieldnames=["site", "status"])',
          "    writer.writeheader()",
          "    writer.writerows(results)",
          "```",
          "- Don't split on commas yourself: values can hold a quoted comma."
        )
      }
    ],
    5: [
      {
        title: "try and except",
        body: L(
          "```",
          "try:",
          "    status = int(raw)          # an error here skips the rest of the try block",
          "except ValueError as error:",
          '    print("Skipped:", error)',
          "```",
          "- No error: the `except` block is skipped.",
          "- Keep the `try` around the smallest piece that can fail.",
          "- `finally:` runs at the end either way."
        )
      },
      {
        title: "Catch the right error",
        body: L(
          "```",
          "try:",
          '    seconds = float(result["seconds"])',
          "except KeyError:",
          '    print("no time")',
          "except ValueError:",
          '    print("bad time")',
          "",
          "except (KeyError, ValueError):   # one handler for both",
          "```",
          "- `except Exception:` and bare `except:` also hide typos and bugs.",
          "- `pass` in a handler is a red flag: a silent failure."
        )
      },
      {
        title: "raise",
        body: L(
          "```",
          "def check_timeout(seconds):",
          "    if seconds <= 0:",
          '        raise ValueError(f"timeout must be above 0, got {seconds}")',
          "    return seconds",
          "```",
          "- `ValueError`: right type, bad value. `TypeError`: wrong type.",
          "- Say what was wrong and include the value.",
          "- Raise. Don't return `0` or `None` that can pass for a real result."
        )
      },
      {
        title: "assert",
        body: L(
          "```",
          'assert label_for(200) == "up"',
          'assert label_for(400) == "down", "400 should count as down"',
          "```",
          "- Silent when true. `AssertionError` when false.",
          "- `assert f(x)` alone only checks truthiness. Compare with `==`.",
          "- For bad input from outside, use `raise`."
        )
      },
      {
        title: "A small test",
        body: L(
          "```",
          "def test_average_of_two_times():",
          "    assert average([1.0, 3.0]) == 2.0",
          "",
          "def test_empty_list_is_refused():",
          "    try:",
          "        average([])",
          "    except ValueError:",
          "        return",
          '    assert False, "expected a ValueError"',
          "```",
          "- One behavior per test. Cover a normal case, an edge and an error.",
          "- The expected value comes from you, not from the code.",
          "- Break the code once. A test that still passes tests nothing."
        )
      }
    ],
    6: [
      {
        title: "A request and its response",
        body: L(
          "```",
          "import requests",
          "",
          'response = requests.get("https://shop.example.test/", timeout=5)',
          "response.status_code    # 200",
          "response.ok             # True below 400",
          "response.text           # the body, as a string",
          "```",
          "- A bad status is not a Python error. Check it.",
          "- In this course `requests` is a stand-in. No network."
        )
      },
      {
        title: "Status codes",
        body: L(
          "- **2xx** worked: `200` OK, `201` created",
          "- **3xx** moved: `301`",
          "- **4xx** request is wrong: `400`, `401` who are you, `403` not allowed, `404` not found, `429` slow down",
          "- **5xx** server failed: `500`, `503`",
          "",
          "```",
          "if response.ok: ...",
          "response.raise_for_status()    # 4xx / 5xx becomes requests.HTTPError",
          "```"
        )
      },
      {
        title: "JSON and query strings",
        body: L(
          "```",
          "response = requests.get(",
          '    "https://api.example.test/sites",',
          '    params={"active": "true"},        # adds ?active=true',
          "    timeout=5,",
          ")",
          "sites = response.json()               # list or dict",
          "```",
          "- Error responses have a different shape. Check the status before reading keys.",
          "- `KeyError` right after `.json()`: print `response.status_code` and `response.text`."
        )
      },
      {
        title: "Auth and sending data",
        body: L(
          "```",
          'headers = {"Authorization": f"Bearer {token}"}',
          "",
          "requests.get(url, headers=headers, timeout=5)",
          "requests.post(url, json={...}, headers=headers, timeout=5)",
          "```",
          "- `401` with the right token: look at how the header is built.",
          "- The token goes in a header, never in the address."
        )
      },
      {
        title: "Secrets",
        body: L(
          "```",
          "import os",
          "",
          'token = os.environ["CHECKER_TOKEN"]      # KeyError if not set',
          'os.environ.get("CHECKER_TOKEN")          # None if not set',
          "```",
          "- No keys or tokens typed into code. No printing of headers.",
          "- `.env` files stay out of git.",
          "- A secret that was pushed or pasted must be replaced."
        )
      },
      {
        title: "Timeouts and failures",
        body: L(
          "```",
          "try:",
          "    response = requests.get(url, timeout=5)",
          "except requests.Timeout: ...            # no answer in time",
          "except requests.ConnectionError: ...    # could not reach it",
          "",
          "except requests.RequestException: ...   # parent of both",
          "```",
          "- Always pass `timeout=`.",
          "- Two kinds of failure: a bad status (check it), no answer (catch it)."
        )
      }
    ],
    7: [
      {
        title: "The practice database",
        body: L(
          "- `sites`: `id`, `name`, `active` (1 or 0)",
          "- `checks`: `id`, `site_id`, `status`, `seconds`, `checked_at`",
          "",
          "`checks.site_id` holds the `id` of a row in `sites`."
        )
      },
      {
        title: "SELECT",
        body: L(
          "```",
          "SELECT site_id, status, seconds     -- columns (* is all of them)",
          "FROM checks                         -- table",
          "WHERE status >= 400                 -- which rows",
          "ORDER BY seconds DESC               -- sort, largest first",
          "LIMIT 10                            -- at most 10 rows",
          "```",
          "- The parts always go in this order.",
          "- Text in single quotes: `WHERE name = 'shop.example.test'`",
          "- `SELECT COUNT(*) FROM checks` counts rows.",
          "- Empty cell: `IS NULL` / `IS NOT NULL`. Never `= NULL`."
        )
      },
      {
        title: "sqlite3 from Python",
        body: L(
          "```",
          "import sqlite3",
          "",
          'conn = sqlite3.connect("checker.db")',
          'rows = conn.execute("SELECT name, active FROM sites").fetchall()   # list of tuples',
          'row = conn.execute("SELECT ... WHERE id = ?", (2,)).fetchone()     # one tuple, or None',
          'total = conn.execute("SELECT COUNT(*) FROM checks").fetchone()[0]',
          "conn.commit()     # save changes",
          "conn.close()",
          "```",
          "- No `commit()`: inserts and updates are thrown away.",
          "- `conn.row_factory = sqlite3.Row` allows `row[\"name\"]`."
        )
      },
      {
        title: "Safe parameters",
        body: L(
          "```",
          "conn.execute(",
          '    "INSERT INTO checks (site_id, status, seconds) VALUES (?, ?, ?)",',
          "    (site_id, status, seconds),",
          ")",
          'conn.execute("SELECT id FROM sites WHERE name = ?", (name,))    # one value: (name,)',
          "```",
          "- **Never** build SQL with an f-string, `+` or `.format()`: SQL injection.",
          "- Columns, `?` marks and values: same number, same order."
        )
      },
      {
        title: "JOIN",
        body: L(
          "```",
          "SELECT sites.name, checks.status",
          "FROM checks",
          "JOIN sites ON sites.id = checks.site_id",
          "```",
          "- `ON` pairs the foreign key with the other table's `id`. Read it every time.",
          "- `JOIN` drops rows with no partner. `LEFT JOIN` keeps them, with `NULL`."
        )
      },
      {
        title: "Indexes",
        body: L(
          "```",
          "CREATE INDEX idx_checks_site_id ON checks (site_id)",
          "",
          "EXPLAIN QUERY PLAN SELECT ... WHERE site_id = 2",
          "```",
          "- `SCAN checks`: reads the whole table. `SEARCH ... USING INDEX`: jumps to the rows.",
          "- Index what big tables are searched or joined by. Each index costs space and slows writes."
        )
      },
      {
        title: "Creating a table",
        body: L(
          "```",
          "CREATE TABLE IF NOT EXISTS results (",
          "    id INTEGER PRIMARY KEY,     -- filled in by the database",
          "    url TEXT NOT NULL,          -- a value is required",
          "    status INTEGER,             -- may be NULL",
          "    up INTEGER NOT NULL         -- True / False are stored as 1 / 0",
          ")",
          "```",
          "- `IF NOT EXISTS` makes it safe to run again (idempotent).",
          "- Types: `INTEGER`, `REAL`, `TEXT`. `None` is stored as `NULL`."
        )
      }
    ],
    8: [
      {
        title: "Imports",
        body: L(
          "```",
          "import sitecheck                    # then: sitecheck.label_for(404)",
          "from sitecheck import is_slow       # then: is_slow(3.5)",
          "import sitecheck as sc              # then: sc.label_for(404)",
          "```",
          "- Standard library (`json`, `sqlite3`), installed packages (`requests`), your own files.",
          "- `ModuleNotFoundError`: no such module. `ImportError`: no such name in it.",
          "- Never name your file after a library."
        )
      },
      {
        title: "Script layout and the main guard",
        body: L(
          "```",
          "import sqlite3",
          "",
          "def check_site(url): ...",
          "",
          "def main():",
          "    ...",
          "",
          'if __name__ == "__main__":',
          "    main()",
          "```",
          "- Importing a file runs everything at its left edge.",
          "- Code under the guard runs only when the file is run directly."
        )
      },
      {
        title: "Classes",
        body: L(
          "```",
          "class SiteCheck:",
          "    def __init__(self, url, status):",
          "        self.url = url              # stored on the instance",
          "        self.status = status",
          "",
          "    def is_up(self):                # a method: self comes first",
          "        return self.status is not None and self.status < 400",
          "",
          'first = SiteCheck("https://shop.example.test/", 200)',
          "first.is_up()",
          "```",
          "- A bare `status = status` in `__init__` stores nothing.",
          "- `@dataclass` writes `__init__` from the listed fields."
        )
      },
      {
        title: "Environments and packages (terminal)",
        body: L(
          "```",
          "python3 -m venv .venv",
          "source .venv/bin/activate",
          "pip install -r requirements.txt",
          "pip freeze > requirements.txt",
          "```",
          "- `requests==2.32.3` is pinned. `>=` or no version is not.",
          "- `.venv` stays out of git. `requirements.txt` goes in.",
          "- Look a package up on pypi.org before installing what AI suggests."
        )
      },
      {
        title: "Reading a file you didn't write",
        body: L(
          "1. Bottom first: the main guard, then `main()`.",
          "2. Imports: what does it work with?",
          "3. `def` lines and docstrings. Skip the bodies.",
          "4. Follow one path from `main()`.",
          "5. Run it. Print where unsure.",
          "",
          "Review list: `timeout=` and a handler on every request, placeholders in all SQL, a `commit()`, no secrets in code, nothing done at the left edge."
        )
      }
    ]
  };
})();
