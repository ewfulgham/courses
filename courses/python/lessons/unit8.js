/* Unit 8: Organizing code
   Authoring notes: see the top of unit1.js. In short:
   - Code samples use L(...), one string per line of Python. Lines that mix both kinds of
     quotes are written with backticks.
   - Checks are Python in R`...`. Return True to pass, or a string that says what's wrong.
   - Every run folder holds sitecheck.py, quick_report.py and requirements.txt (see
     COURSE_FILES in harness.py), and lesson code can import .py files from that folder.
     The learner's own code always runs as "__main__".
   - AS_MODULE below is a piece of check code: it saves the learner's code as a file,
     imports it, and gives back what that import printed. That is how the main guard
     lessons prove "nothing runs on import".
   - Don't name lesson variables logs, out, entries, errors, src, ns or re.
   - No comparisons with other programming languages anywhere in this course.
*/
(function () {
  const L = JSC.lines;
  const R = String.raw;
  const add = JSC.course.addLesson;

  const NO_ERRORS = { name: "No errors", check: R`return not errors or "There's still an error: " + errors[0]["name"] + ": " + errors[0]["message"]` };

  // Start of a check: import the learner's code as a module named as_import.
  // Leaves `imported` (a capture result: .logs, .error, .value is the module).
  const AS_MODULE = R`
          import importlib, sys
          with open("as_import.py", "w", encoding="utf-8") as f:
              f.write(src)
          sys.modules.pop("as_import", None)
          importlib.invalidate_caches()
          imported = capture(importlib.import_module, "as_import")
          if imported.error:
              return "Importing your file failed: " + imported.error["name"] + ": " + imported.error["message"]`;

  /* ===================================================================== 8.1 */
  add({
    id: "8.1",
    title: "Modules and imports",
    building: "The checker's helper functions move into their own file, and the main script imports them.",
    idea: {
      text: L(
        "A [[module]] is a `.py` file. `import` makes the names in one file usable in another.",
        "",
        "Two styles:",
        "- `import sitecheck` brings in the module. You write `sitecheck.label_for(...)`.",
        "- `from sitecheck import is_slow` brings in one name. You write `is_slow(...)`.",
        "",
        "Next to your script is a file named `sitecheck.py`. This is what is in it:",
        "```",
        '"""Small helpers for the site checker."""',
        "",
        "LIMIT = 2",
        "",
        "",
        "def label_for(status):",
        '    """Turn a status code into a word."""',
        "    if status >= 400:",
        '        return "down"',
        '    return "up"',
        "",
        "",
        "def is_slow(seconds, limit=LIMIT):",
        '    """True when a response took longer than the limit."""',
        "    return seconds > limit",
        "```"
      ),
      example: L(
        'import sitecheck',
        'from sitecheck import is_slow',
        '',
        'print(sitecheck.label_for(404))',
        'print(sitecheck.LIMIT)',
        'print(is_slow(3.5))'
      ),
      after: L(
        "Imports come from three places:",
        "- the [[standard library]]: `json`, `csv`, `sqlite3`, `pathlib`. It comes with Python.",
        "- third-party packages: `requests`. Installed separately (lesson 8.4).",
        "- your own files: `sitecheck`.",
        "",
        "What can go wrong:",
        "- `ModuleNotFoundError`: no module with that name was found.",
        "- `ImportError: cannot import name ...`: the module exists, the name in it does not.",
        "- `AttributeError: module ... has no attribute ...`: same thing, with the dot style.",
        "",
        "**Don't give your own file the name of a library.** A file named `json.py` or `requests.py` next to your script gets imported in place of the real one.",
        "",
        "`import sitecheck as sc` gives the module a shorter name. `from sitecheck import *` brings in everything: avoid it, because you can no longer tell where a name came from."
      )
    },
    tryIt: {
      prompt: L(
        "- Remove the `sitecheck.` in front of `label_for`. Read the error: that name was never brought in.",
        "- Put it back. Change the second line to `from sitecheck import is_slw`. Read the error.",
        "- Fix it. Change line 1 to `import sitecheck as sc` and update the two lines that use it."
      )
    },
    bug: {
      story: L(
        "Claude moved the helpers into `sitecheck.py` and wrote this script to use them. Run it: `NameError: name 'label_for' is not defined`.",
        "",
        "The function exists, in the other file. It should print:",
        "```",
        "200 up",
        "404 down",
        "```"
      ),
      code: L(
        'import sitecheck',
        '',
        'for status in [200, 404]:',
        '    print(status, label_for(status))'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints 200 up, then 404 down", check: R`return logs == ["200 up", "404 down"] or f"Printed: {logs}"` },
        { name: "Uses the function from sitecheck.py, not a new copy", check: R`return (not re.search(r'^\s*def\s', src, re.M) and bool(re.search(r'\bsitecheck\b', src))) or "Don't write label_for again. Import it from sitecheck"` }
      ],
      hints: [
        "`import sitecheck` brings in the module, not the names inside it. The function is reached through the module.",
        "Either write `sitecheck.label_for(status)`, or change line 1 to `from sitecheck import label_for`."
      ],
      fix: L(
        'import sitecheck',
        '',
        'for status in [200, 404]:',
        '    print(status, sitecheck.label_for(status))'
      ),
      explain: "The two import styles got mixed: the module style at the top, the bare-name style below. Each works, and they don't combine. When a name is *not defined* in a file that has imports, look at the import lines first: was the name itself imported, or only the module it lives in?"
    },
    write: {
      task: L(
        "Use the `sitecheck` module. Don't copy its functions.",
        "",
        "1. Import what you need from `sitecheck`.",
        "2. Print the label for status `503`.",
        "3. Print whether `3.5` seconds is slow.",
        "",
        "It should print:",
        "```",
        "down",
        "True",
        "```"
      ),
      starter: L(
        '# Your import, then two print lines',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints down, then True", check: R`return logs == ["down", "True"] or f"Printed: {logs}"` },
        { name: "Imports from sitecheck", check: R`return bool(re.search(r'^\s*(import\s+sitecheck\b|from\s+sitecheck\s+import\b)', src, re.M)) or "Start with: import sitecheck, or: from sitecheck import ..."` },
        { name: "Calls both functions, and defines none", check: R`
          if re.search(r'^\s*def\s', src, re.M):
              return "Don't define the functions again. Use the ones in sitecheck.py"
          return ("label_for(" in src and "is_slow(" in src) or "Call label_for(503) and is_slow(3.5)"` }
      ],
      hints: [
        "One line brings in both names: `from sitecheck import label_for, is_slow`.",
        "Then `print(label_for(503))` and `print(is_slow(3.5))`."
      ],
      solution: L(
        'from sitecheck import label_for, is_slow',
        '',
        'print(label_for(503))',
        'print(is_slow(3.5))'
      ),
      wrong: [
        { label: "module imported, names used bare", code: L('import sitecheck', '', 'print(label_for(503))', 'print(is_slow(3.5))') },
        { label: "copied the functions", code: L('def label_for(status):', '    if status >= 400:', '        return "down"', '    return "up"', '', 'def is_slow(seconds, limit=2):', '    return seconds > limit', '', 'print(label_for(503))', 'print(is_slow(3.5))') },
        { label: "typed the answers", code: L('import sitecheck', '', 'print("down")', 'print(True)') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "`sitecheck.py` is the file shown in this lesson. What will this print?",
        code: L('import sitecheck', '', 'print(sitecheck.label_for(404), sitecheck.LIMIT)'),
        options: ["down 2", "up 2", "down LIMIT", "A NameError"],
        answer: 0,
        explain: "Everything defined at the top level of the module is reached with `sitecheck.`: functions and variables alike."
      },
      {
        type: "predict",
        q: "The name is misspelled. What will this print?",
        code: L('print("start")', 'from sitecheck import lable_for', 'print(lable_for(200))'),
        options: ["start\nup", "start, then an ImportError", "start, then a NameError", "Just an ImportError. Nothing prints."],
        answer: 1,
        verify: { logs: ["start"], errorName: "ImportError" },
        explain: "The module was found, but it has no `lable_for`. The message is `cannot import name 'lable_for' from 'sitecheck'`."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('from sitecheck import is_slow as slow', '', 'print(slow(3))'),
        options: ["True", "False", "A NameError", "is_slow"],
        answer: 0,
        explain: "`as slow` gives the imported function another name in this file. `slow(3)` runs `is_slow(3)`, and 3 is more than the limit of 2."
      },
      {
        q: "You save your own script as `requests.py`. In the same folder, another script runs `import requests`. What gets imported?",
        options: ["Your file, in place of the real library", "The real library, always", "Both", "Nothing: Python raises an error at once"],
        answer: 0,
        explain: "Python looks in the script's own folder first. Your file hides the library, and you get odd errors like `module 'requests' has no attribute 'get'`."
      }
    ],
    keyIdeas: [
      "A module is a `.py` file. `import x` gives `x.name`. `from x import name` gives `name`.",
      "Imports come from the standard library, installed packages, or your own files.",
      "Never name your file after a library. Check import lines first when a name is not defined."
    ]
  });

  /* ===================================================================== 8.2 */
  add({
    id: "8.2",
    title: "The main guard",
    building: "The checker's file can be run as a script and imported by other files, without surprises.",
    idea: {
      text: L(
        "**Importing a file runs it**, top to bottom, once. Every `print` and every call at the left edge happens during the import.",
        "",
        "Python sets a variable named `__name__` in every file:",
        "- `\"__main__\"` in the file you **ran**.",
        "- the module's name in a file that was **imported**.",
        "",
        "`if __name__ == \"__main__\":` is the [[main guard]]. Code under it runs only when the file is run directly."
      ),
      example: L(
        'def label_for(status):',
        '    if status >= 400:',
        '        return "down"',
        '    return "up"',
        '',
        '',
        'def main():',
        '    for status in [200, 404]:',
        '        print(status, label_for(status))',
        '',
        '',
        'print("__name__ is", __name__)',
        '',
        'if __name__ == "__main__":',
        '    main()'
      ),
      after: L(
        "The usual layout of a script:",
        "1. imports",
        "2. functions",
        "3. a `main()` function that does the work",
        "4. the guard, with one line under it: `main()`",
        "",
        "The guard is the script's [[entry point]]: where running starts. When you open an unknown file, look for it at the bottom.",
        "",
        "Why it matters: a test file, or another script, imports your file to use one function. Without the guard, that import runs your whole program: requests get sent, files get written, rows get saved."
      )
    },
    tryIt: {
      prompt: L(
        "- Add `import sitecheck` as the first line and `print(sitecheck.__name__)` as the last. Inside that module, `__name__` is its own name.",
        "- Add `import quick_report` under it. That file has no guard: what did the import print?",
        "- In the guard line, change `\"__main__\"` to `\"main\"`. Why does the script do nothing now?"
      )
    },
    bug: {
      story: L(
        "This file is meant to be `report.py`. Other scripts import `format_line` from it. Claude left the trial run at the left edge, so every import prints two report lines.",
        "",
        "Move the run code into a `main()` function behind a main guard.",
        "",
        "Run directly, it should still print:",
        "```",
        "shop.example.test: 200",
        "blog.example.test: 404",
        "```",
        "Imported, it should print nothing."
      ),
      code: L(
        'def format_line(site, status):',
        '    return f"{site}: {status}"',
        '',
        '',
        'print(format_line("shop.example.test", 200))',
        'print(format_line("blog.example.test", 404))'
      ),
      tests: [
        NO_ERRORS,
        { name: "Run directly: prints both lines", check: R`return logs == ["shop.example.test: 200", "blog.example.test: 404"] or f"Printed: {logs}"` },
        { name: "Imported: prints nothing", check: AS_MODULE + R`
          return imported.logs == [] or f"When imported it printed: {imported.logs}"` },
        { name: "Imported: format_line still works", check: AS_MODULE + R`
          fn = getattr(imported.value, "format_line", None)
          return (callable(fn) and fn("api.example.test", 503) == "api.example.test: 503") or "Keep format_line at the left edge, outside main()"` },
        { name: "Has a main() function", check: AS_MODULE + R`
          return callable(getattr(imported.value, "main", None)) or "Put the two print lines in a function named main"` }
      ],
      hints: [
        "Write `def main():` and indent the two `print` lines under it.",
        "At the bottom, at the left edge: `if __name__ == \"__main__\":` and under it, indented, `main()`."
      ],
      fix: L(
        'def format_line(site, status):',
        '    return f"{site}: {status}"',
        '',
        '',
        'def main():',
        '    print(format_line("shop.example.test", 200))',
        '    print(format_line("blog.example.test", 404))',
        '',
        '',
        'if __name__ == "__main__":',
        '    main()'
      ),
      explain: "Two prints are harmless. The same mistake with a database write or a hundred requests is not, and it fires from a place nobody expects: an `import` line. When AI gives you a file that other files will import, check that nothing at the left edge **does** anything. Definitions and constants are fine. Calls and prints belong in `main()`."
    },
    write: {
      task: L(
        "The starter has `label_for`. Add two things:",
        "1. A function named `main` that prints the label for `200` and then for `503`.",
        "2. A main guard that calls `main()`.",
        "",
        "Run directly, it should print:",
        "```",
        "up",
        "down",
        "```"
      ),
      starter: L(
        'def label_for(status):',
        '    if status >= 400:',
        '        return "down"',
        '    return "up"',
        '',
        '',
        '# Write main() and the main guard here',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Run directly: prints up, then down", check: R`return logs == ["up", "down"] or f"Printed: {logs}"` },
        { name: "Imported: prints nothing", check: AS_MODULE + R`
          return imported.logs == [] or f"When imported it printed: {imported.logs}"` },
        { name: "Calling main() prints both labels", check: AS_MODULE + R`
          fn = getattr(imported.value, "main", None)
          if not callable(fn):
              return "There is no function named main"
          r = capture(fn)
          return r.logs == ["up", "down"] or f"main() printed: {r.logs}"` }
      ],
      hints: [
        "`def main():` with two lines under it: `print(label_for(200))` and `print(label_for(503))`.",
        "Then, at the left edge: `if __name__ == \"__main__\":` and under it `main()`. Two underscores on each side of `name` and `main`."
      ],
      solution: L(
        'def label_for(status):',
        '    if status >= 400:',
        '        return "down"',
        '    return "up"',
        '',
        '',
        'def main():',
        '    print(label_for(200))',
        '    print(label_for(503))',
        '',
        '',
        'if __name__ == "__main__":',
        '    main()'
      ),
      wrong: [
        { label: "calls main() with no guard", code: L('def label_for(status):', '    if status >= 400:', '        return "down"', '    return "up"', '', 'def main():', '    print(label_for(200))', '    print(label_for(503))', '', 'main()') },
        { label: "guard compares with \"main\"", code: L('def label_for(status):', '    if status >= 400:', '        return "down"', '    return "up"', '', 'def main():', '    print(label_for(200))', '    print(label_for(503))', '', 'if __name__ == "main":', '    main()') },
        { label: "guard, but no main() function", code: L('def label_for(status):', '    if status >= 400:', '        return "down"', '    return "up"', '', 'if __name__ == "__main__":', '    print(label_for(200))', '    print(label_for(503))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "This code is run directly. What will it print?",
        code: L('print(__name__)'),
        options: ["__main__", "main", "main.py", "None"],
        answer: 0,
        explain: "In the file that was run, `__name__` is the text `\"__main__\"`."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('import sitecheck', '', 'print(sitecheck.__name__)'),
        options: ["sitecheck", "__main__", "sitecheck.py", "module"],
        answer: 0,
        explain: "Inside an imported file, `__name__` is the module's name. So its main guard is false there, and the code under it is skipped."
      },
      {
        type: "predict",
        q: "`quick_report.py` has no main guard. At its left edge is one line that prints `Quick report: 2 sites`. What will this print?",
        code: L('import quick_report', '', 'print(quick_report.format_line("shop.example.test", 200))'),
        options: ["Quick report: 2 sites\nshop.example.test: 200", "shop.example.test: 200", "Quick report: 2 sites", "An error"],
        answer: 0,
        explain: "The import runs the whole file, including its `print`. Then your own line runs."
      },
      {
        q: "What is the main guard for?",
        options: ["So code runs when the file is run directly, and not when it is imported", "So the file can't be imported at all", "So the file runs faster", "So errors in `main()` are hidden"],
        answer: 0,
        explain: "It lets one file be both a script you run and a module others import."
      }
    ],
    keyIdeas: [
      "Importing a file runs it. Everything at the left edge happens on import.",
      "`if __name__ == \"__main__\":` is true only in the file that was run.",
      "Layout: imports, functions, `main()`, then the guard. Start reading at the guard."
    ]
  });

  /* ===================================================================== 8.3 */
  add({
    id: "8.3",
    title: "Classes, just enough",
    building: "One check result becomes its own kind of object, with its data and its questions in one place.",
    idea: {
      text: L(
        "You have used objects all along: a response, a connection, a `Path`. Each bundles **data** (`response.status_code`) with **functions** that work on it (`response.json()`).",
        "",
        "A [[class]] is the plan for a kind of object. Calling the class makes one object from the plan: an [[instance]].",
        "",
        "- `__init__` runs when an instance is made. It stores the starting data.",
        "- `self` is the instance itself. `self.url = url` stores a value **on** it: an [[attribute]].",
        "- A function inside a class is a [[method]]. Its first parameter is always `self`."
      ),
      example: L(
        'class SiteCheck:',
        '    def __init__(self, url, status):',
        '        self.url = url',
        '        self.status = status',
        '',
        '    def is_up(self):',
        '        return self.status is not None and self.status < 400',
        '',
        '    def label(self):',
        '        if self.is_up():',
        '            return "up"',
        '        return "down"',
        '',
        '',
        'first = SiteCheck("https://shop.example.test/", 200)',
        'second = SiteCheck("https://blog.example.test/", 404)',
        '',
        'print(first.url, first.status)',
        'print(first.label())',
        'print(second.label())'
      ),
      after: L(
        "- `SiteCheck(\"...\", 200)` calls `__init__`. You pass two arguments: Python fills in `self`.",
        "- `first.label()` calls the method with `self` set to `first`.",
        "- Each instance has its own attributes. Changing `first.status` does nothing to `second`.",
        "",
        "You will often see a shorter form in AI-written code:",
        "```",
        "from dataclasses import dataclass",
        "",
        "@dataclass",
        "class SiteCheck:",
        "    url: str",
        "    status: int | None",
        "```",
        "`@dataclass` writes `__init__` for you from the type hints. A class like this is a named bundle of fields.",
        "",
        "You don't need classes for small scripts: functions and dicts go a long way. You do need to **read** them, because libraries are full of them."
      )
    },
    tryIt: {
      prompt: L(
        "- Add `print(second.status)` at the end, then `second.status = 200` and `print(second.label())`. Attributes can change.",
        "- Add `print(first.speed)`. Read the error: no such attribute.",
        "- Add `third = SiteCheck(\"https://docs.example.test/\")` with one argument. Read the error, and notice how it counts."
      )
    },
    bug: {
      story: L(
        "Claude wrote the `SiteCheck` class. Run it: `AttributeError: 'SiteCheck' object has no attribute 'status'`.",
        "",
        "It should print:",
        "```",
        "https://shop.example.test/ True",
        "https://blog.example.test/ False",
        "```"
      ),
      code: L(
        'class SiteCheck:',
        '    def __init__(self, url, status):',
        '        self.url = url',
        '        status = status',
        '',
        '    def is_up(self):',
        '        return self.status < 400',
        '',
        '',
        'checks = [',
        '    SiteCheck("https://shop.example.test/", 200),',
        '    SiteCheck("https://blog.example.test/", 404),',
        ']',
        '',
        'for item in checks:',
        '    print(item.url, item.is_up())'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints both sites with True and False", check: R`return logs == ["https://shop.example.test/ True", "https://blog.example.test/ False"] or f"Printed: {logs}"` },
        { name: "A new SiteCheck keeps its own status", check: R`
          a = SiteCheck("https://a.example.test/", 503)
          b = SiteCheck("https://b.example.test/", 201)
          return (getattr(a, "status", None) == 503 and getattr(b, "status", None) == 201 and a.is_up() is False and b.is_up() is True) or "Each instance should store the status it was given"` }
      ],
      hints: [
        "Compare the two lines in `__init__`. One stores a value on the instance. The other only gives a local variable its own value back.",
        "Change `status = status` to `self.status = status`."
      ],
      fix: L(
        'class SiteCheck:',
        '    def __init__(self, url, status):',
        '        self.url = url',
        '        self.status = status',
        '',
        '    def is_up(self):',
        '        return self.status < 400',
        '',
        '',
        'checks = [',
        '    SiteCheck("https://shop.example.test/", 200),',
        '    SiteCheck("https://blog.example.test/", 404),',
        ']',
        '',
        'for item in checks:',
        '    print(item.url, item.is_up())'
      ),
      explain: "Inside a method, a bare name like `status` is a local variable: it is gone when the method ends (lesson 3.5). Only `self.status` lives on the instance. The error appears later, in a different method, which makes it look like `is_up` is broken. For an `AttributeError` on your own class, go to `__init__` and check that the attribute is set there with `self.`."
    },
    write: {
      task: L(
        "The starter has the `SiteCheck` class. Add a method named `summary` to it.",
        "- It takes no arguments besides `self`.",
        "- It returns text like `https://shop.example.test/ answered 200`.",
        "- When the status is `None`, it returns text like `https://down.example.test/ did not answer`.",
        "",
        "Leave the lines under the class as they are."
      ),
      starter: L(
        'class SiteCheck:',
        '    def __init__(self, url, status):',
        '        self.url = url',
        '        self.status = status',
        '',
        '    # Write the summary method here',
        '',
        '',
        '# Leave these lines as they are',
        'print(SiteCheck("https://shop.example.test/", 200).summary())',
        'print(SiteCheck("https://down.example.test/", None).summary())',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints both summaries", check: R`return logs == ["https://shop.example.test/ answered 200", "https://down.example.test/ did not answer"] or f"Printed: {logs}"` },
        { name: "Works for another instance", check: R`
          r = capture(SiteCheck("https://api.example.test/", 503).summary)
          if r.error:
              return r.error["name"] + ": " + r.error["message"]
          return r.value == "https://api.example.test/ answered 503" or f"It returned {r.value!r}"` },
        { name: "The method returns the text, and prints nothing", check: R`
          r = capture(SiteCheck("https://api.example.test/", None).summary)
          return (r.logs == [] and r.value == "https://api.example.test/ did not answer") or f"It returned {r.value!r} and printed {r.logs}"` }
      ],
      hints: [
        "Indent it like `__init__`, inside the class: `def summary(self):`",
        "`if self.status is None:` returns `f\"{self.url} did not answer\"`. Otherwise return `f\"{self.url} answered {self.status}\"`."
      ],
      solution: L(
        'class SiteCheck:',
        '    def __init__(self, url, status):',
        '        self.url = url',
        '        self.status = status',
        '',
        '    def summary(self):',
        '        if self.status is None:',
        '            return f"{self.url} did not answer"',
        '        return f"{self.url} answered {self.status}"',
        '',
        '',
        '# Leave these lines as they are',
        'print(SiteCheck("https://shop.example.test/", 200).summary())',
        'print(SiteCheck("https://down.example.test/", None).summary())'
      ),
      wrong: [
        { label: "forgot self in the def line", code: L('class SiteCheck:', '    def __init__(self, url, status):', '        self.url = url', '        self.status = status', '', '    def summary():', '        return "answered"', '', 'print(SiteCheck("https://shop.example.test/", 200).summary())', 'print(SiteCheck("https://down.example.test/", None).summary())') },
        { label: "no case for None", code: L('class SiteCheck:', '    def __init__(self, url, status):', '        self.url = url', '        self.status = status', '', '    def summary(self):', '        return f"{self.url} answered {self.status}"', '', 'print(SiteCheck("https://shop.example.test/", 200).summary())', 'print(SiteCheck("https://down.example.test/", None).summary())') },
        { label: "prints instead of returning", code: L('class SiteCheck:', '    def __init__(self, url, status):', '        self.url = url', '        self.status = status', '', '    def summary(self):', '        if self.status is None:', '            print(f"{self.url} did not answer")', '        else:', '            print(f"{self.url} answered {self.status}")', '', 'SiteCheck("https://shop.example.test/", 200).summary()', 'SiteCheck("https://down.example.test/", None).summary()') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('class Counter:', '    def __init__(self):', '        self.count = 0', '', '    def add(self):', '        self.count = self.count + 1', '', '', 'first = Counter()', 'second = Counter()', 'first.add()', 'first.add()', 'second.add()', 'print(first.count, second.count)'),
        options: ["2 1", "3 3", "2 2", "1 1"],
        answer: 0,
        explain: "Each instance has its own `count`. Two calls on `first`, one on `second`."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('class Site:', '    def __init__(self, name):', '        name = name', '', '', 'print("start")', 'site = Site("shop.example.test")', 'print(site.name)'),
        options: ["start\nshop.example.test", "start, then an AttributeError", "start\nNone", "Just an AttributeError. Nothing prints."],
        answer: 1,
        verify: { logs: ["start"], errorName: "AttributeError" },
        explain: "`name = name` never stores anything on the instance. It needed `self.name = name`. Making the object works, and reading `site.name` fails."
      },
      {
        q: "In `def is_up(self):` what is `self`?",
        options: ["The instance the method was called on", "The class", "The module", "A keyword that marks a function as public"],
        answer: 0,
        explain: "`first.is_up()` runs the method with `self` set to `first`. That is how the method reaches that object's data."
      },
      {
        q: "What does `@dataclass` above a class do?",
        options: ["Writes `__init__` for you, from the fields listed in the class", "Saves the class to a database", "Makes the class faster", "Stops the fields from being changed"],
        answer: 0,
        explain: "You list the fields with type hints, and get an `__init__` that stores each one. It is a short way to make a named bundle of data."
      }
    ],
    keyIdeas: [
      "A class is a plan. Calling it makes an instance, and runs `__init__`.",
      "`self.name = value` stores data on the instance. A bare `name = value` does not.",
      "A method is a function in a class, with `self` first: `obj.method()`."
    ]
  });

  /* ===================================================================== 8.4 */
  add({
    id: "8.4",
    title: "Virtual environments and pip",
    building: "The checker's list of outside packages, checked so that every computer installs the same thing.",
    idea: {
      text: L(
        "Third-party packages are installed with a tool named [[pip]]. Each one a project needs is a [[dependency]].",
        "",
        "A [[virtual environment]] is a private folder of installed packages for **one** project, usually named `.venv`. Each project gets its own, so their packages can't clash.",
        "",
        "These are typed in a terminal, in the project folder. They don't run in this course:",
        "```",
        "python3 -m venv .venv                # make the environment, once",
        "source .venv/bin/activate            # switch it on, in every new terminal",
        "pip install requests                 # install one package",
        "pip install -r requirements.txt      # install everything the project lists",
        "pip freeze > requirements.txt        # write down what is installed",
        "```",
        "",
        "`requirements.txt` is the list of dependencies, one per line. `==` **pins** an exact version."
      ),
      example: L(
        'import sys',
        'from pathlib import Path',
        '',
        'print("Python", sys.version_info.major, sys.version_info.minor)',
        '',
        'text = Path("requirements.txt").read_text(encoding="utf-8")',
        'for line in text.splitlines():',
        '    print(line)'
      ),
      after: L(
        "The three lines of this project's file:",
        "- `requests==2.32.3` is pinned: everyone gets exactly this version.",
        "- `pytest>=8.0` is this version or any newer one.",
        "- `python-dotenv` is whatever is newest on the day you install.",
        "",
        "Unpinned lines mean two computers can end up with different code. That is how *it works on my machine* happens.",
        "",
        "- `ModuleNotFoundError` for a package you know you installed: the environment is not switched on, or it went into another one.",
        "- The `.venv` folder stays out of git. `requirements.txt` goes in.",
        "",
        "**Check a package before you install it.** AI sometimes suggests packages that don't exist, or misspells a real name. Attackers publish bad packages under exactly those names. Look the name up on pypi.org first: is it the project you mean, and is it widely used?"
      )
    },
    tryIt: {
      prompt: L(
        "- Add `import flask` as the last line. It is not installed here. Read the error.",
        "- Remove it. Print only the lines that contain `==`: put `if \"==\" in line:` above the `print`.",
        "- Add `print(sys.prefix)`. In a real project with the environment switched on, this ends in `.venv`."
      )
    },
    bug: {
      story: L(
        "Claude wrote a small audit that lists the dependencies with no pinned version. Run it: it reports one. There are two.",
        "",
        "It should print:",
        "```",
        "Not pinned: pytest>=8.0",
        "Not pinned: python-dotenv",
        "```"
      ),
      code: L(
        'from pathlib import Path',
        '',
        '',
        'def is_pinned(line):',
        '    return "=" in line',
        '',
        '',
        'text = Path("requirements.txt").read_text(encoding="utf-8")',
        'for line in text.splitlines():',
        '    if not is_pinned(line):',
        '        print("Not pinned:", line)'
      ),
      tests: [
        NO_ERRORS,
        { name: "Reports both unpinned lines", check: R`return logs == ["Not pinned: pytest>=8.0", "Not pinned: python-dotenv"] or f"Printed: {logs}"` },
        { name: "`is_pinned` is right for ==, >=, <= and no version", check: R`
          expected = {"requests==2.32.3": True, "pytest>=8.0": False, "rich<=13.0": False, "python-dotenv": False}
          bad = [line for line in expected if capture(is_pinned, line).value is not expected[line]]
          return not bad or f"Wrong answer for: {bad}"` }
      ],
      hints: [
        "`\"=\" in line` is also true for `pytest>=8.0`. There is an `=` in `>=`.",
        "A pin is two equals signs: `return \"==\" in line`."
      ],
      fix: L(
        'from pathlib import Path',
        '',
        '',
        'def is_pinned(line):',
        '    return "==" in line',
        '',
        '',
        'text = Path("requirements.txt").read_text(encoding="utf-8")',
        'for line in text.splitlines():',
        '    if not is_pinned(line):',
        '        print("Not pinned:", line)'
      ),
      explain: "The audit ran, printed a result, and under-reported. A checking tool that misses cases is worse than none, because people trust it. This is why lesson 5.5 said to test the edges: `>=` is the edge here. When AI writes a check or a validator, try it on the awkward inputs yourself."
    },
    write: {
      task: L(
        "Write a function named `pinned_packages` that takes `path`.",
        "- It reads the requirements file at that path.",
        "- It returns a **dict**: package name to version, for the pinned lines only.",
        "",
        "`line.split(\"==\")` cuts a string at `==` and gives a list of the parts: `\"requests==2.32.3\".split(\"==\")` is `[\"requests\", \"2.32.3\"]`.",
        "",
        "Leave the last line as it is."
      ),
      starter: L(
        'from pathlib import Path',
        '',
        '# Write your function here',
        '',
        '',
        '# Leave this line as it is',
        'print(pinned_packages("requirements.txt"))',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the one pinned package", check: R`return logs == ["{'requests': '2.32.3'}"] or f"Printed: {logs}"` },
        { name: "Works for another file", check: R`
          with open("other.txt", "w", encoding="utf-8") as f:
              f.write("alpha==1.0\nbeta>=2\ngamma\ndelta==3.1.4\n")
          r = capture(pinned_packages, "other.txt")
          if r.error:
              return r.error["name"] + ": " + r.error["message"]
          return r.value == {"alpha": "1.0", "delta": "3.1.4"} or f"For another file it returned {r.value!r}"` },
        { name: "The function prints nothing itself", check: R`return capture(pinned_packages, "requirements.txt").logs == [] or "pinned_packages should return the dict, not print it"` }
      ],
      hints: [
        "Start with an empty dict. Loop over `Path(path).read_text(encoding=\"utf-8\").splitlines()`, and only handle lines where `\"==\" in line`.",
        "Inside the `if`: `parts = line.split(\"==\")` then `pinned[parts[0]] = parts[1]`. After the loop, `return pinned`."
      ],
      solution: L(
        'from pathlib import Path',
        '',
        '',
        'def pinned_packages(path):',
        '    pinned = {}',
        '    for line in Path(path).read_text(encoding="utf-8").splitlines():',
        '        if "==" in line:',
        '            parts = line.split("==")',
        '            pinned[parts[0]] = parts[1]',
        '    return pinned',
        '',
        '',
        '# Leave this line as it is',
        'print(pinned_packages("requirements.txt"))'
      ),
      wrong: [
        { label: "returns a list of names", code: L('from pathlib import Path', 'def pinned_packages(path):', '    names = []', '    for line in Path(path).read_text(encoding="utf-8").splitlines():', '        if "==" in line:', '            names.append(line.split("==")[0])', '    return names', 'print(pinned_packages("requirements.txt"))') },
        { label: "includes >= lines", code: L('from pathlib import Path', 'def pinned_packages(path):', '    pinned = {}', '    for line in Path(path).read_text(encoding="utf-8").splitlines():', '        if "=" in line:', '            parts = line.split("=")', '            pinned[parts[0]] = parts[-1]', '    return pinned', 'print(pinned_packages("requirements.txt"))') },
        { label: "ignores the path it was given", code: L('from pathlib import Path', 'def pinned_packages(path):', '    pinned = {}', '    for line in Path("requirements.txt").read_text(encoding="utf-8").splitlines():', '        if "==" in line:', '            parts = line.split("==")', '            pinned[parts[0]] = parts[1]', '    return pinned', 'print(pinned_packages("requirements.txt"))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "The package `flask` is not installed here. What will this print?",
        code: L('print("start")', 'import flask', 'print("ready")'),
        options: ["start\nready", "start, then a ModuleNotFoundError", "start", "Just a ModuleNotFoundError. Nothing prints."],
        answer: 1,
        verify: { logs: ["start"], errorName: "ModuleNotFoundError" },
        explain: "An import of a package that is not installed in this environment fails with `No module named 'flask'`."
      },
      {
        q: "What is a virtual environment for?",
        options: ["Giving each project its own set of installed packages", "Running Python in a browser", "Making code run faster", "Hiding secrets from git"],
        answer: 0,
        explain: "Project A can use one version of a package and project B another, with no clash and no changes to the system Python."
      },
      {
        q: "`requirements.txt` has the line `requests==2.32.3`. What does `==` do?",
        options: ["Pins the exact version, so every install gets the same code", "Installs the newest version", "Compares two packages", "Marks the package as optional"],
        answer: 0,
        explain: "A pin makes installs repeatable. `>=` or no version lets the result change from day to day."
      },
      {
        q: "AI tells you to run `pip install fastjson-utils-pro`. You have never heard of it. What do you do first?",
        options: ["Look it up on pypi.org: does it exist, and is it the real, widely used project?", "Run the command", "Add it to `requirements.txt`", "Rename it to something shorter"],
        answer: 0,
        explain: "AI can invent package names, and attackers register invented and misspelled names. Installing a package runs its code on your computer."
      },
      {
        q: "You ran `pip install requests`, and the script still fails with `ModuleNotFoundError: No module named 'requests'`. What is the most likely cause?",
        options: ["The script is running in a different environment than the one you installed into", "The package is broken", "`requests` has to be imported twice", "The file needs a main guard"],
        answer: 0,
        explain: "Usually the virtual environment was not switched on in this terminal, or the editor uses another Python."
      }
    ],
    keyIdeas: [
      "One virtual environment (`.venv`) per project. Switch it on, then `pip install -r requirements.txt`.",
      "`==` pins a version. Unpinned lines make installs differ between computers.",
      "Check a package on pypi.org before installing it. AI can invent names."
    ]
  });

  /* ===================================================================== 8.5 */
  // The whole checker in one file. The parts that lessons change are parameters.
  function checkerScript(opts) {
    const upLine = opts.upLine || '    up = [result for result in results if result["up"]]';
    return L.apply(null, [
      '"""Site checker: checks each site and stores the result."""',
      'import sqlite3',
      '',
      'import requests',
      '',
      'TIMEOUT = 5',
      'SITES = [',
      '    "https://shop.example.test/",',
      '    "https://blog.example.test/",',
      '    "https://down.example.test/",',
      ']',
      '',
      '',
      'def check_site(url):',
      '    """Check one site. Always returns a dict with url, status and up."""',
      '    try:',
      '        response = requests.get(url, timeout=TIMEOUT)',
      '        return {"url": url, "status": response.status_code, "up": response.ok}',
      '    except requests.RequestException:',
      '        return {"url": url, "status": None, "up": False}',
      '',
      '',
      'def check_all(urls):',
      '    """Check every site in the list."""',
      '    return [check_site(url) for url in urls]',
      '',
      '',
      'def save_results(conn, results):',
      '    """Store the results in the database."""',
      '    conn.execute(',
      '        "CREATE TABLE IF NOT EXISTS results"',
      '        " (id INTEGER PRIMARY KEY, url TEXT NOT NULL, status INTEGER, up INTEGER NOT NULL)"',
      '    )',
      '    for result in results:',
      '        conn.execute(',
      '            "INSERT INTO results (url, status, up) VALUES (?, ?, ?)",',
      '            (result["url"], result["status"], result["up"]),',
      '        )',
      '    conn.commit()',
      '',
      '',
      'def summary(results):',
      '    """One line that says how many sites are up."""',
      upLine,
      '    return f"{len(up)} of {len(results)} up"',
      ''
    ].concat(opts.extraFunction || [], [
      '',
      'def main():',
      '    conn = sqlite3.connect("results.db")',
      '    results = check_all(SITES)',
      '    save_results(conn, results)',
      '    conn.close()',
      '    print(summary(results))'
    ], opts.mainExtra || [], [
      '',
      '',
      'if __name__ == "__main__":',
      '    main()'
    ]));
  }

  const DOWN_FN = [
    '',
    'def down_urls(results):',
    '    """The addresses of the sites that are not up."""',
    '    return [result["url"] for result in results if not result["up"]]',
    ''
  ];
  const DOWN_MAIN = [
    '    for url in down_urls(results):',
    '        print("DOWN", url)'
  ];

  add({
    id: "8.5",
    title: "Reading someone else's code",
    building: "The whole site checker, in one file. You find your way around it, fix it, and extend it.",
    idea: {
      text: L(
        "Most of your work with AI-written code is reading it. A file you didn't write is easier with a fixed route:",
        "",
        "1. **Bottom first.** Find the main guard, then `main()`. It is the table of contents.",
        "2. **Imports.** They tell you what the file works with: a database, the network, files.",
        "3. **Names and docstrings.** Read each `def` line and its first line of text. Skip the bodies.",
        "4. **Follow one path.** Pick one call in `main()` and read only what it leads to.",
        "5. **Run it.** Add a `print` where you are unsure. Guessing is slower.",
        "",
        "Below is the site checker, built from the pieces of Units 3 to 7. Read it by that route before you run it."
      ),
      example: checkerScript({}),
      after: L(
        "What the route gives you here:",
        "- `main()` has five lines: open the database, check all sites, save, close, print a summary.",
        "- The imports say: a database and the network.",
        "- Five functions, each with one job you can say in a sentence.",
        "",
        "Things worth checking in any file like this, all from earlier units:",
        "- Does every request have a `timeout` and a handler for *no answer*? (6.6)",
        "- Is all SQL built with placeholders? Is there a `commit()`? (7.3, 7.4)",
        "- Are there secrets in the code? (6.5)",
        "- Is anything done at the left edge, outside `main()`? (8.2)"
      )
    },
    tryIt: {
      prompt: L(
        "- Before you run it: from `main()` alone, what will be printed? Then run and compare.",
        "- Add `print(results)` in `main()`, right after `check_all`. That is the data every other function receives.",
        "- Which function would you change to check a fourth site? Which to change what counts as *up*? Find each without reading the others."
      )
    },
    bug: {
      story: L(
        "Same script, with one line changed. Run it: `2 of 3 up`. Only the shop is up: the blog answers 404 and the third site can't be reached.",
        "",
        "It should print `1 of 3 up`.",
        "",
        "Don't read top to bottom. Start at `main()`: which call produces the line that is wrong? Go there."
      ),
      code: checkerScript({ upLine: '    up = [result for result in results if result["status"] is not None]' }),
      tests: [
        NO_ERRORS,
        { name: "Prints: 1 of 3 up", check: R`return logs == ["1 of 3 up"] or f"Printed: {logs}"` },
        { name: "`summary` counts only results that are up", check: R`
          data = [{"url": "a", "status": 500, "up": False}, {"url": "b", "status": 200, "up": True}, {"url": "c", "status": 201, "up": True}, {"url": "d", "status": None, "up": False}]
          r = capture(summary, data)
          return r.value == "2 of 4 up" or f"For 2 up out of 4 it returned {r.value!r}"` },
        { name: "`check_site` is unchanged: a 404 is not up", check: R`
          r = capture(check_site, "https://blog.example.test/")
          return r.value == {"url": "https://blog.example.test/", "status": 404, "up": False} or "check_site was fine. The wrong line is in another function"` }
      ],
      hints: [
        "The wrong line of output comes from `print(summary(results))`. So read `summary`, and nothing else yet.",
        "`summary` counts every site that **answered**, even with a 404. It should count the ones that are up: `if result[\"up\"]`."
      ],
      fix: checkerScript({}),
      explain: "Fifty lines, and you needed to read three of them. The route did the work: the symptom was in the printed line, `main()` showed which function makes that line, and the function was short. The bug itself is a common kind: two fields that sound alike (*answered* and *up*), and the code used the wrong one. When you ask AI to fix something, tell it which function. You will get a smaller, safer change."
    },
    write: {
      task: L(
        "Extend the script, in its own style:",
        "1. Add a function named `down_urls` that takes `results` and returns a list of the `\"url\"` values of the results that are **not** up. Give it a docstring, like the others.",
        "2. In `main()`, after the summary, print one line per down site: `DOWN` and the address.",
        "",
        "Change nothing else. It should print:",
        "```",
        "1 of 3 up",
        "DOWN https://blog.example.test/",
        "DOWN https://down.example.test/",
        "```"
      ),
      starter: checkerScript({}),
      tests: [
        NO_ERRORS,
        { name: "Prints the summary, then the two down sites", check: R`return logs == ["1 of 3 up", "DOWN https://blog.example.test/", "DOWN https://down.example.test/"] or f"Printed: {logs}"` },
        { name: "`down_urls` returns the addresses that are not up", check: R`
          if not callable(ns.get("down_urls")):
              return "There is no function named down_urls"
          data = [{"url": "a", "status": 500, "up": False}, {"url": "b", "status": 200, "up": True}, {"url": "c", "status": None, "up": False}]
          r = capture(down_urls, data)
          if r.error:
              return r.error["name"] + ": " + r.error["message"]
          return (r.value == ["a", "c"] and r.logs == []) or f"It returned {r.value!r} and printed {r.logs}"` },
        { name: "`down_urls` has a docstring", check: R`return bool(getattr(ns.get("down_urls"), "__doc__", None)) or "Add a one-line docstring under the def line, like the other functions have"` },
        { name: "Nothing runs on import", check: AS_MODULE + R`
          return imported.logs == [] or "Keep the new print lines inside main()"` }
      ],
      hints: [
        "The function is close to `summary`: `return [result[\"url\"] for result in results if not result[\"up\"]]`. Put it above `main()`.",
        "At the end of `main()`, indented like its other lines: `for url in down_urls(results):` and under it `print(\"DOWN\", url)`."
      ],
      solution: checkerScript({ extraFunction: DOWN_FN, mainExtra: DOWN_MAIN }),
      after: "That is the course. You read an unfamiliar file by a route, found a bug from its symptom, and made a change that fits the code around it. Those three moves are the job when AI writes the code.",
      wrong: [
        { label: "returns the sites that are up", code: checkerScript({ extraFunction: ['', 'def down_urls(results):', '    """The addresses of the sites that are not up."""', '    return [result["url"] for result in results if result["up"]]', ''], mainExtra: DOWN_MAIN }) },
        { label: "function prints, returns nothing", code: checkerScript({ extraFunction: ['', 'def down_urls(results):', '    """The addresses of the sites that are not up."""', '    for result in results:', '        if not result["up"]:', '            print("DOWN", result["url"])', ''], mainExtra: ['    down_urls(results)'] }) },
        { label: "no docstring", code: checkerScript({ extraFunction: ['', 'def down_urls(results):', '    return [result["url"] for result in results if not result["up"]]', ''], mainExtra: DOWN_MAIN }) }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "`helper` is defined **below** `main`. What will this print?",
        code: L('def main():', '    print(helper())', '', '', 'def helper():', '    return "ready"', '', '', 'if __name__ == "__main__":', '    main()'),
        options: ["ready", "A NameError", "None", "Nothing"],
        answer: 0,
        explain: "By the time the guard calls `main()`, Python has read the whole file, so `helper` exists. That is why `main()` can sit above the functions it uses, and why the guard goes last."
      },
      {
        q: "You open a Python file you have never seen. Where do you look first?",
        options: ["At the bottom: the main guard and `main()`", "At line 1, and then every line in order", "At the longest function", "At the comments only"],
        answer: 0,
        explain: "`main()` is the table of contents. It shows what the script does, in order, before you read any detail."
      },
      {
        q: "What do the import lines at the top tell you?",
        options: ["What the file works with: files, the network, a database", "How fast the code runs", "Who wrote the file", "Which functions have bugs"],
        answer: 0,
        explain: "`import sqlite3` and `import requests` tell you in two lines that this file talks to a database and to the network."
      },
      {
        q: "A script prints a wrong total. What is the quickest way to find the cause?",
        options: ["Find the `print` that shows it, then read the function that produced the value", "Read every function from the top", "Ask AI to rewrite the whole file", "Add `try` and `except` around `main()`"],
        answer: 0,
        explain: "Start at the symptom and walk backwards through the calls. A rewrite replaces code you understand a little with code you don't understand at all."
      }
    ],
    keyIdeas: [
      "Read by a route: guard and `main()`, imports, `def` lines and docstrings, then one path.",
      "Start from the symptom and follow the calls back. Run it and print when unsure.",
      "Make changes in the file's own style, and as small as the task allows."
    ]
  });
})();
