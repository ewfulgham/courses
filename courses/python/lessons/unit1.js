/* Unit 1: Basics
   Authoring notes:
   - Code samples use L('line', 'line'): one string per line of Python.
   - Test checks are Python, written in R`...` (String.raw) so backslashes stay as written.
     A check is the body of a function. Return True to pass, or a string that says what's wrong.
     Inside a check you get: logs, out, entries, errors, src, ns, re,
     run_with(name=value), run_edited(fn), capture(fn, *args). See js/harness.py.
   - Don't name lesson variables logs, out, entries, errors, src, ns or re: checks use those names.
   - All site names are made up and end in .test, a domain reserved for testing.
*/
(function () {
  const L = JSC.lines;
  const R = String.raw;
  const add = JSC.course.addLesson;

  const NO_ERRORS = { name: "No errors", check: R`return not errors or "There's still an error: " + errors[0]["name"] + ": " + errors[0]["message"]` };

  /* ===================================================================== 1.1 */
  add({
    id: "1.1",
    title: "print and values",
    building: "The site checker's first sign of life: it prints the site it is checking and what it found.",
    idea: {
      text: L(
        "Python runs a file **one line at a time, top to bottom**. `print()` shows a [[value]] in the terminal. Here, output shows under the editor.",
        "",
        "Every value has a [[type]]. Four you will see in every script:",
        "- `str`: text, in quotes. `\"shop.example.test\"`",
        "- `int`: a whole number. `200`",
        "- `float`: a number with a decimal point. `0.42`",
        "- `bool`: `True` or `False`. Capital first letter."
      ),
      example: L(
        '# The site checker says what it found',
        'print("Checking shop.example.test")',
        'print(200)',
        'print("Response time:", 0.42, "seconds")',
        'print(True)'
      ),
      after: L(
        "`#` starts a [[comment]]: Python skips the rest of that line.",
        "",
        "Give `print()` several values with commas. It prints them with one space between.",
        "",
        "Not sure what type a value is? Ask: `print(type(200))` prints `<class 'int'>`."
      )
    },
    tryIt: {
      prompt: L(
        "Change the code and press **Run**. One at a time:",
        "- Change the status from `200` to `404`.",
        "- Add a line: `print(type(0.42))`",
        "- Put `#` in front of a line. What happens to it?"
      )
    },
    bug: {
      story: L(
        "Claude wrote the checker's startup log. It should print **4 lines**. Run it: one line shows, then an error. Find the bug and fix it.",
        "",
        "> Read the **last line** of the red error first. It names the problem."
      ),
      code: L(
        'print("Site checker ready")',
        'pritn("Loading sites.json...")',
        'print("Sites found:", 3)',
        'print("Starting checks")'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints all 4 lines", check: R`return len(logs) == 4 or f"Printed {len(logs)} line(s), expected 4"` },
        { name: 'Line 2 says "Loading sites.json..."', check: R`return (len(logs) > 1 and logs[1] == "Loading sites.json...") or "Line 2 is not right yet"` }
      ],
      hints: [
        "The last line of the error says `NameError: name 'pritn' is not defined`. Which word on line 2 looks different from the other lines?",
        "`pritn` is a typo. The real name is `print`. Two letters swapped, and Python can't find it."
      ],
      fix: L(
        'print("Site checker ready")',
        'print("Loading sites.json...")',
        'print("Sites found:", 3)',
        'print("Starting checks")'
      ),
      explain: "One typo stopped **everything after it**. An error ends the script right there, so lines 3 and 4 never ran. A `NameError` means: *Python doesn't know this name.* Most of the time it's a typo."
    },
    write: {
      task: L(
        "Write the checker's startup banner yourself. Print these 3 lines, in this order:",
        "1. `Site checker ready`",
        "2. `Sites to check: 3` Give `print()` two values: the text, then the **number** `3`.",
        "3. `All sites up: True` Give `print()` two values: the text, then the **bool** `True`.",
        "",
        "Spelling and capitals must match exactly."
      ),
      starter: "# Write your 3 lines below\n",
      tests: [
        { name: "Line 1: Site checker ready", check: R`return (len(logs) > 0 and logs[0] == "Site checker ready") or "Line 1 is: " + (logs[0] if logs else "(missing)")` },
        { name: "Line 2: Sites to check: 3", check: R`return (len(logs) > 1 and logs[1] == "Sites to check: 3") or "Line 2 is: " + (logs[1] if len(logs) > 1 else "(missing)")` },
        { name: "Line 2 uses the number 3, not text", check: R`return bool(re.search(r',\s*3\s*\)', src)) or 'Write it as: print("Sites to check:", 3)'` },
        { name: "Line 3: All sites up: True", check: R`return (len(logs) > 2 and logs[2] == "All sites up: True") or "Line 3 is: " + (logs[2] if len(logs) > 2 else "(missing)")` },
        { name: "Line 3 uses the bool True, not text", check: R`return bool(re.search(r',\s*True\s*\)', src)) or 'Write it as: print("All sites up:", True)'` },
        { name: "Exactly 3 lines", check: R`return len(logs) == 3 or f"Printed {len(logs)} line(s)"` }
      ],
      hints: [
        "You need three lines of code. Each one starts with `print(`",
        'Line 2 is `print("Sites to check:", 3)`. The comma separates two values, and `print()` adds the space. Line 3 works the same way with `True`.'
      ],
      solution: L(
        'print("Site checker ready")',
        'print("Sites to check:", 3)',
        'print("All sites up:", True)'
      ),
      after: "That's a whole working script. Short, but real. The output looks the same as all-text lines, but `3` and `True` are real values the program could do math or logic with.",
      wrong: [
        { label: "everything typed as text", code: L('print("Site checker ready")', 'print("Sites to check: 3")', 'print("All sites up: True")') },
        { label: "wrong capitals", code: L('print("site checker ready")', 'print("Sites to check:", 3)', 'print("All sites up:", True)') },
        { label: "extra space before the comma value", code: L('print("Site checker ready")', 'print("Sites to check: ", 3)', 'print("All sites up: ", True)') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('print("A")', '# print("B")', 'print("C")'),
        options: ["A\nB\nC", "A\nC", "C\nA", "B"],
        answer: 1,
        explain: "`#` turns line 2 into a comment, so it never runs."
      },
      {
        q: "What type is the value `\"200\"`?",
        options: ["`str`", "`int`", "`float`", "`bool`"],
        answer: 0,
        explain: "The quotes make it text. `\"200\"` is a `str`. `200` without quotes is an `int`. AI code mixes these up when data comes from a file or a form."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('print("one")', 'prnt("two")', 'print("three")'),
        options: ["one\ntwo\nthree", "one, then an error", "Just an error. Nothing prints.", "one\nthree"],
        answer: 1,
        verify: { logs: ["one"], errorName: "NameError" },
        explain: "Line 1 runs. Line 2 raises a `NameError`: `prnt` doesn't exist. The error stops the script, so line 3 never runs."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('print("Status:", 200)'),
        options: ["Status:200", "Status: 200", "Status:, 200", "\"Status:\" 200"],
        answer: 1,
        explain: "`print()` puts one space between the values you separate with commas. The quotes are not printed."
      }
    ],
    keyIdeas: [
      "Python runs top to bottom, one line at a time. An error stops everything after it.",
      "`print(a, b)` shows values with a space between. `#` starts a comment.",
      "Every value has a type: `str`, `int`, `float`, `bool`. `type(x)` tells you which."
    ]
  });

  /* ===================================================================== 1.2 */
  add({
    id: "1.2",
    title: "Variables and types",
    building: "The checker remembers one site: its address, its status code, and how many checks it has done.",
    idea: {
      text: L(
        "A [[variable]] is a name for a value. You make one with `=`. That's called [[assignment]].",
        "",
        "There is no keyword. The first `name = value` creates the variable. A later `name = value` gives it a new value.",
        "",
        "Names use [[snake_case]]: `status_code`, not `statusCode`."
      ),
      example: L(
        'site_url = "shop.example.test"',
        'status_code = 200',
        'checks_done = 0',
        '',
        'checks_done = checks_done + 1   # first check',
        'checks_done += 1                # same thing, shorter',
        '',
        'print(site_url, status_code, checks_done)',
        'print(type(status_code))'
      ),
      after: L(
        "A variable can hold any type, and can even switch type later. That's [[dynamic typing]]. Python won't stop you, so read carefully.",
        "",
        "Python has no real constants. A name in capitals, like `MAX_RETRIES = 3`, is a promise between people: *don't change this.* Python does not enforce it."
      )
    },
    tryIt: {
      prompt: L(
        "- Add one more check: `checks_done += 1`",
        '- Change `status_code = 200` to `status_code = "200"`. What does the last line print now?',
        "- Add `print(site_name)` at the end. Run and read the last line of the error."
      )
    },
    bug: {
      story: L(
        "Claude wrote a counter for checks. Run it: **no error**, but it prints `Checks done: 0`. It should print `Checks done: 2`.",
        "",
        "> No traceback this time. Read each name, letter by letter."
      ),
      code: L(
        'site_url = "shop.example.test"',
        'checks_done = 0',
        '',
        'print("Checking", site_url)',
        'check_done = checks_done + 1',
        'print("Checking", site_url, "again")',
        'check_done = checks_done + 1',
        '',
        'print("Checks done:", checks_done)'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: Checks done: 2", check: R`return (bool(logs) and logs[-1] == "Checks done: 2") or "Last line is: " + (logs[-1] if logs else "(nothing)")` },
        { name: "No stray variable `check_done`", check: R`return "check_done" not in ns or "There is still a variable named check_done (no s)"` },
        { name: "It really counts (start at 5, end at 7)", check: R`
          r = run_with(checks_done=5)
          return (bool(r.logs) and r.logs[-1] == "Checks done: 7") or "Starting from 5 it should print Checks done: 7"` }
      ],
      hints: [
        "Two lines are meant to add 1 to the counter. Look at the name on the **left** of `=` on those lines.",
        "`check_done` is missing an `s`. Python made a new variable with that name and never touched `checks_done`. Fix the name on lines 5 and 7."
      ],
      fix: L(
        'site_url = "shop.example.test"',
        'checks_done = 0',
        '',
        'print("Checking", site_url)',
        'checks_done = checks_done + 1',
        'print("Checking", site_url, "again")',
        'checks_done = checks_done + 1',
        '',
        'print("Checks done:", checks_done)'
      ),
      explain: "A typo on the **right** of `=` gives a `NameError`. A typo on the **left** gives nothing: Python happily makes a new variable. This is a silent bug, and it's why you run code and check the output even when there is no error."
    },
    write: {
      task: L(
        "A retry worked, so one failure goes away. Write code that:",
        '1. Makes `site_name` with the value `"docs.example.test"`.',
        "2. Makes `failures` with the value `3`.",
        "3. Takes 1 away from `failures`. (Don't just type 2!)",
        "4. Prints `site_name`, the text `failures:`, and `failures` with one `print()`.",
        "",
        "It should print: `docs.example.test failures: 2`"
      ),
      starter: "# Your code here\n",
      tests: [
        { name: '`site_name` is "docs.example.test"', check: R`return ns.get("site_name") == "docs.example.test" or 'Make it with: site_name = "docs.example.test"'` },
        { name: "`failures` is 2 at the end", check: R`return ns.get("failures") == 2 or f"failures is {ns.get('failures')!r}"` },
        { name: "You took 1 away (no typing 2)", check: R`return (bool(re.search(r'failures\s*(-=\s*1|=\s*failures\s*-\s*1)', src)) and not re.search(r'failures\s*=\s*2\b', src)) or "Subtract 1 from failures instead of typing 2"` },
        { name: "Prints: docs.example.test failures: 2", check: R`return "docs.example.test failures: 2" in logs or f"Printed: {logs}"` }
      ],
      hints: [
        "Start with the two variables: `site_name = ...` and `failures = ...`",
        'To take one away: `failures = failures - 1` or `failures -= 1`. Then `print(site_name, "failures:", failures)`.'
      ],
      solution: L(
        'site_name = "docs.example.test"',
        'failures = 3',
        '',
        'failures -= 1   # the retry worked',
        '',
        'print(site_name, "failures:", failures)'
      ),
      wrong: [
        { label: "typed 2 instead of subtracting", code: L('site_name = "docs.example.test"', 'failures = 3', 'failures = 2', 'print(site_name, "failures:", failures)') },
        { label: "forgot to subtract", code: L('site_name = "docs.example.test"', 'failures = 3', 'print(site_name, "failures:", failures)') },
        { label: "typo makes a second variable", code: L('site_name = "docs.example.test"', 'failures = 3', 'failure = failures - 1', 'print(site_name, "failures:", failures)') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('count = 1', 'count += 2', 'count = count * 2', 'print(count)'),
        options: ["6", "5", "3", "2"],
        answer: 0,
        explain: "`count` starts at 1, becomes 3, then 3 * 2 = 6."
      },
      {
        q: "Which name follows Python's naming style for a variable?",
        options: ["`response_time`", "`responseTime`", "`ResponseTime`", "`response-time`"],
        answer: 0,
        explain: "Python uses snake_case: lowercase words joined with underscores. `response-time` isn't even a name: Python reads it as `response` minus `time`."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('total = 10', 'totl = total + 5', 'print(total)'),
        options: ["10", "15", "5", "An error"],
        answer: 0,
        explain: "`totl` is a typo on the left of `=`, so Python makes a new variable. `total` is still 10, and there is no error."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('code = 404', 'code = "not found"', 'print(type(code))'),
        options: ["<class 'int'>", "<class 'str'>", "not found", "404"],
        answer: 1,
        explain: "Dynamic typing: the name `code` now points at text, so its type is `str`. Python allows it. Whether it's a good idea is another matter."
      }
    ],
    keyIdeas: [
      "`name = value` makes a variable. No keyword needed. Names use snake_case.",
      "A typo on the left of `=` makes a new variable with no error. Check the output, not just the lack of errors.",
      "A variable can change value and even type. `CAPITALS` mean *don't change this*, by agreement only."
    ]
  });

  /* ===================================================================== 1.3 */
  add({
    id: "1.3",
    title: "Strings",
    building: "People type addresses badly. The checker cleans one up before it checks the site.",
    idea: {
      text: L(
        "A [[string]] is text in quotes. Single or double quotes mean the same thing.",
        "",
        "Strings have [[method]]s: actions you call with a dot. `.strip()` removes spaces at both ends. `.lower()` makes it lowercase.",
        "",
        "Strings are [[immutable]]: a method never changes the string. It **returns a new one**. Store the result, or it's gone."
      ),
      example: L(
        'raw_url = "  HTTPS://Shop.Example.test/  "',
        '',
        'clean_url = raw_url.strip().lower()',
        '',
        'print(clean_url)',
        'print(len(clean_url))',
        'print(clean_url.startswith("https://"))',
        'print("example" in clean_url)',
        'print(clean_url[0], clean_url[-1])'
      ),
      after: L(
        "- `len(s)` counts characters. It's a function, not a method: `len(s)`, not `s.len()`.",
        "- `\"example\" in s` asks *is this text inside?* and gives a `bool`.",
        "- `s[0]` is the first character. `s[-1]` is the last. That's called an index.",
        "- `.replace(old, new)` swaps text. `.startswith()` and `.endswith()` give a `bool`."
      )
    },
    tryIt: {
      prompt: L(
        "- Remove `.lower()` and run. What changes?",
        '- Add `print(clean_url.replace("https://", ""))`',
        "- Add `print(raw_url)` at the end. Did `.strip()` change the original?"
      )
    },
    bug: {
      story: L(
        "Claude wrote code to clean an address. It should print `Checking: shop.example.test`. Run it: no error, but the spaces and capitals are still there.",
        "",
        "> Lines 2 and 3 do some work. Where does the result go?"
      ),
      code: L(
        'raw_url = "  Shop.Example.test  "',
        'raw_url.strip()',
        'raw_url.lower()',
        'print("Checking:", raw_url)'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: Checking: shop.example.test", check: R`return (bool(logs) and logs[-1] == "Checking: shop.example.test") or "Last line is: " + repr(logs[-1] if logs else "")` },
        { name: "Works for another address too", check: R`
          r = run_with(raw_url="   BLOG.example.TEST ")
          return (bool(r.logs) and r.logs[-1] == "Checking: blog.example.test") or "With '   BLOG.example.TEST ' it printed: " + repr(r.logs[-1] if r.logs else "")` }
      ],
      hints: [
        "`raw_url.strip()` makes a new, clean string. Nothing on that line keeps it.",
        "Store the result in a variable: `clean_url = raw_url.strip().lower()`. Then print `clean_url`."
      ],
      fix: L(
        'raw_url = "  Shop.Example.test  "',
        'clean_url = raw_url.strip().lower()',
        'print("Checking:", clean_url)'
      ),
      explain: "Strings are immutable, so `raw_url.strip()` on its own line does nothing useful: it builds the clean string and throws it away. AI code sometimes does this after a refactor. Look for string methods with no `=` in front."
    },
    write: {
      task: L(
        "The starter has a messy address in `raw_url`. Write code that:",
        "1. Makes `clean_url`: `raw_url` with spaces stripped and in lowercase.",
        '2. Then swaps `"http://"` for `"https://"` in `clean_url`.',
        "3. Prints `clean_url`.",
        '4. Prints whether `clean_url` ends with `".test"`.',
        "",
        "It should print `https://docs.example.test` and then `True`. Leave `raw_url` as it is."
      ),
      starter: 'raw_url = "  HTTP://Docs.Example.test  "\n\n# Your code here\n',
      tests: [
        NO_ERRORS,
        { name: '`clean_url` is "https://docs.example.test"', check: R`return ns.get("clean_url") == "https://docs.example.test" or f"clean_url is {ns.get('clean_url')!r}"` },
        { name: "Prints the address, then True", check: R`return logs == ["https://docs.example.test", "True"] or f"Printed: {logs}"` },
        { name: "Works for another address too", check: R`
          r = run_with(raw_url=" HTTP://Blog.Example.org   ")
          return r.logs == ["https://blog.example.org", "False"] or f"With ' HTTP://Blog.Example.org   ' it printed: {r.logs}"` }
      ],
      hints: [
        "Step 1 is the line from the example: `clean_url = raw_url.strip().lower()`",
        'Step 2: `clean_url = clean_url.replace("http://", "https://")`. Step 4: `print(clean_url.endswith(".test"))`.'
      ],
      solution: L(
        'raw_url = "  HTTP://Docs.Example.test  "',
        '',
        'clean_url = raw_url.strip().lower()',
        'clean_url = clean_url.replace("http://", "https://")',
        '',
        'print(clean_url)',
        'print(clean_url.endswith(".test"))'
      ),
      after: "Order mattered: `.replace(\"http://\", ...)` only finds lowercase `http://`, so `.lower()` had to come first.",
      wrong: [
        { label: "result not stored", code: L('raw_url = "  HTTP://Docs.Example.test  "', 'clean_url = raw_url', 'clean_url.strip().lower()', 'print(clean_url)', 'print(clean_url.endswith(".test"))') },
        { label: "typed the answer", code: L('raw_url = "  HTTP://Docs.Example.test  "', 'clean_url = "https://docs.example.test"', 'print(clean_url)', 'print(True)') },
        { label: "replace before lower", code: L('raw_url = "  HTTP://Docs.Example.test  "', 'clean_url = raw_url.strip().replace("http://", "https://").lower()', 'print(clean_url)', 'print(clean_url.endswith(".test"))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('site = "Shop"', 'site.upper()', 'print(site)'),
        options: ["SHOP", "Shop", "shop", "An error"],
        answer: 1,
        explain: "`.upper()` returns a new string, and nothing stores it. `site` is unchanged."
      },
      {
        q: "How do you get the number of characters in `site_url`?",
        options: ["`len(site_url)`", "`site_url.len()`", "`site_url.size`", "`length(site_url)`"],
        answer: 0,
        explain: "`len()` is a built-in function that works on strings, lists and more."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('url = "shop.example.test"', 'print(url[0], url[-1])'),
        options: ["s t", "s e", "shop test", "An error"],
        answer: 0,
        explain: "Index `0` is the first character. Index `-1` is the last."
      },
      {
        q: "What does *immutable* mean for a string?",
        options: ["A method can't change it. It returns a new string instead.", "It can't be printed twice.", "It can't be stored in a variable.", "It can't contain numbers."],
        answer: 0,
        explain: "You can point the variable at a new string, but no method edits a string in place."
      }
    ],
    keyIdeas: [
      "String methods return a **new** string. Store the result: `clean = raw.strip().lower()`.",
      "`len(s)` for length, `x in s` to search, `s[0]` first character, `s[-1]` last.",
      "A string method on a line by itself, with no `=`, is almost always a bug."
    ]
  });

  /* ===================================================================== 1.4 */
  add({
    id: "1.4",
    title: "f-strings",
    building: "The checker's report line: `shop.example.test: 200 in 0.42s`.",
    idea: {
      text: L(
        "An [[f-string]] builds text from values. Put `f` right before the opening quote. Inside, anything in `{ }` is run as Python and its result is dropped into the text.",
        "",
        "What goes inside the braces is an [[expression]]: a variable, some math, a method call."
      ),
      example: L(
        'site = "shop.example.test"',
        'status = 200',
        'seconds = 0.4179',
        '',
        'print(f"{site}: {status} in {seconds:.2f}s")',
        'print(f"Next check in {5 * 60} seconds")',
        'print(f"Site name in capitals: {site.upper()}")'
      ),
      after: L(
        "`{seconds:.2f}` has a format after the colon: `.2f` means *2 digits after the decimal point*.",
        "",
        "Forget the `f` and nothing breaks. You just get the braces printed as plain text.",
        "",
        "Joining with `+` is strict: `\"Status: \" + 200` is a `TypeError`. Python won't mix `str` and `int`. An f-string does the converting for you."
      )
    },
    tryIt: {
      prompt: L(
        "- Delete the `f` from the first `print`. Run it.",
        "- Change `.2f` to `.0f`, then to `.3f`.",
        '- Add `print("Status: " + status)` and read the error. Then fix it with an f-string.'
      )
    },
    bug: {
      story: L(
        "Claude wrote the report for one check. It has **two** bugs. Fix one at a time: run, read, fix, run again.",
        "",
        "It should print:",
        "```",
        "Checked blog.example.test",
        "Status: 404",
        "Took 1.2s",
        "```"
      ),
      code: L(
        'site = "blog.example.test"',
        'status = 404',
        'seconds = 1.2345',
        '',
        'print("Checked {site}")',
        'print("Status: " + status)',
        'print(f"Took {seconds:.1f}s")'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the 3 report lines", check: R`return logs == ["Checked blog.example.test", "Status: 404", "Took 1.2s"] or f"Printed: {logs}"` },
        { name: "Works for another site too", check: R`
          r = run_with(site="shop.example.test", status=500)
          return r.logs[:2] == ["Checked shop.example.test", "Status: 500"] or f"For shop.example.test and 500 it printed: {r.logs}"` }
      ],
      hints: [
        "First run: a `TypeError` on line 6. You can't glue text and a number with `+`. Use an f-string there.",
        "Second run: line 5 prints `{site}` as plain text. It's missing the `f` before the quote."
      ],
      fix: L(
        'site = "blog.example.test"',
        'status = 404',
        'seconds = 1.2345',
        '',
        'print(f"Checked {site}")',
        'print(f"Status: {status}")',
        'print(f"Took {seconds:.1f}s")'
      ),
      explain: "The `TypeError` was loud. The missing `f` was silent: valid Python, wrong output. In logs and error messages written by AI, look for `{name}` showing up as plain text. That's a missing `f`."
    },
    write: {
      task: L(
        "The starter has three variables. Print one report line with an f-string:",
        "",
        "`docs.example.test returned 503 after 2.05s`",
        "",
        "Use the variables, and show `seconds` with 2 digits after the decimal point."
      ),
      starter: 'site = "docs.example.test"\nstatus = 503\nseconds = 2.0481\n\n# Your code here\n',
      tests: [
        NO_ERRORS,
        { name: "Prints: docs.example.test returned 503 after 2.05s", check: R`return logs == ["docs.example.test returned 503 after 2.05s"] or f"Printed: {logs}"` },
        { name: "Uses an f-string", check: R`return bool(re.search(r'\bf["\']', src)) or 'Start the text with f" so the braces work'` },
        { name: "Works for other values too", check: R`
          r = run_with(site="shop.example.test", status=200, seconds=0.5)
          return r.logs == ["shop.example.test returned 200 after 0.50s"] or f"For shop.example.test, 200, 0.5 it printed: {r.logs}"` }
      ],
      hints: [
        'Start with `print(f"...")` and put each variable in braces: `{site}`, `{status}`, `{seconds}`.',
        'Round with a format: `{seconds:.2f}`. Full line: `print(f"{site} returned {status} after {seconds:.2f}s")`'
      ],
      solution: L(
        'site = "docs.example.test"',
        'status = 503',
        'seconds = 2.0481',
        '',
        'print(f"{site} returned {status} after {seconds:.2f}s")'
      ),
      wrong: [
        { label: "typed the text", code: L('site = "docs.example.test"', 'status = 503', 'seconds = 2.0481', 'print(f"docs.example.test returned 503 after 2.05s")') },
        { label: "no rounding", code: L('site = "docs.example.test"', 'status = 503', 'seconds = 2.0481', 'print(f"{site} returned {status} after {seconds}s")') },
        { label: "commas instead of an f-string", code: L('site = "docs.example.test"', 'status = 503', 'seconds = 2.0481', 'print(site, "returned", status, "after", seconds, "s")') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('count = 3', 'print("{count} sites")'),
        options: ["3 sites", "{count} sites", "count sites", "An error"],
        answer: 1,
        explain: "No `f` before the quote, so the braces are plain text."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('print(f"{2 + 3} checks")'),
        options: ["2 + 3 checks", "5 checks", "{5} checks", "23 checks"],
        answer: 1,
        explain: "The braces hold an expression. Python runs it and puts the result, `5`, in the text."
      },
      {
        q: "What does `{seconds:.2f}` do inside an f-string?",
        options: ["Shows `seconds` with 2 digits after the decimal point", "Multiplies `seconds` by 2", "Shows the first 2 characters of `seconds`", "Changes the variable `seconds` to a rounded value"],
        answer: 0,
        explain: "The part after the colon is a format. It changes how the value is shown, not the variable itself."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('print("start")', 'print("Status: " + 200)'),
        options: ["start\nStatus: 200", "start, then a TypeError", "Just a TypeError. Nothing prints.", "start\nStatus: "],
        answer: 1,
        verify: { logs: ["start"], errorName: "TypeError" },
        explain: "Python won't join `str` and `int` with `+`. Use an f-string: `f\"Status: {200}\"`."
      }
    ],
    keyIdeas: [
      "`f\"{site}: {status}\"` builds text from values. The `f` goes before the quote.",
      "A missing `f` is not an error: the braces just print as text.",
      "`{value:.2f}` shows 2 decimal places. `\"text\" + 200` is a `TypeError`."
    ]
  });

  /* ===================================================================== 1.5 */
  add({
    id: "1.5",
    title: "Indentation",
    building: "The checker warns about a slow site, and only a slow site. Indentation decides which lines belong to the warning.",
    idea: {
      text: L(
        "In Python, [[indentation]] is part of the code. A line that ends with `:` opens a [[block]]. The block is every line after it that is indented, by 4 spaces.",
        "",
        "The first line that goes back to the left **ends** the block."
      ),
      example: L(
        'seconds = 3.2',
        '',
        'if seconds > 2:',
        '    print("Slow response")',
        '    print("Add to the watch list")',
        '',
        'print("Check finished")'
      ),
      after: L(
        "The two indented lines run only when `seconds > 2` is true. `Check finished` is back at the left edge, so it always runs.",
        "",
        "Indent a line where no block is open, or forget to indent after a `:`, and you get an `IndentationError` before anything runs.",
        "",
        "The quiet case is worse: move a line 4 spaces and you change what the program does, often with no error at all. When you paste AI code, check that the indentation survived the paste."
      )
    },
    tryIt: {
      prompt: L(
        "- Change `seconds` to `0.5`. Which lines print?",
        "- Keep `0.5`. Remove the 4 spaces in front of `print(\"Add to the watch list\")`. Run again.",
        "- Put 4 spaces in front of `print(\"Check finished\")`. Now when does it print?"
      )
    },
    bug: {
      story: L(
        "Claude wrote the slow-site alert. The site answered in 0.4 seconds, which is fast. Run it: the team still gets an alert.",
        "",
        "> No error. Look at the left edge of each line."
      ),
      code: L(
        'seconds = 0.4',
        '',
        'if seconds > 2:',
        '    print("Slow response")',
        'print("Alert sent to the team")',
        '',
        'print("Check finished")'
      ),
      tests: [
        NO_ERRORS,
        { name: "Fast site (0.4s): prints only Check finished", check: R`
          r = run_with(seconds=0.4)
          return r.logs == ["Check finished"] or f"For 0.4 it printed: {r.logs}"` },
        { name: "Slow site (3.5s): prints all 3 lines", check: R`
          r = run_with(seconds=3.5)
          return r.logs == ["Slow response", "Alert sent to the team", "Check finished"] or f"For 3.5 it printed: {r.logs}"` }
      ],
      hints: [
        "Which lines are inside the `if` block? Only the indented ones. Is the alert line indented?",
        "Add 4 spaces in front of `print(\"Alert sent to the team\")` so it belongs to the `if`."
      ],
      fix: L(
        'seconds = 0.4',
        '',
        'if seconds > 2:',
        '    print("Slow response")',
        '    print("Alert sent to the team")',
        '',
        'print("Check finished")'
      ),
      explain: "Four missing spaces moved the alert out of the `if`, so it ran every time. Python saw nothing wrong: both versions are valid code. This is the bug to look for when AI adds a line to an existing block."
    },
    write: {
      task: L(
        "The starter has `status = 500`. Write code that:",
        "1. When `status >= 500`, prints `Server error` and then `Retry in 60 seconds`.",
        "2. Always prints `Done` at the end, whatever the status is.",
        "",
        "`>=` means *greater than or equal to*."
      ),
      starter: "status = 500\n\n# Your code here\n",
      tests: [
        NO_ERRORS,
        { name: "Status 503: all 3 lines", check: R`
          r = run_with(status=503)
          return r.logs == ["Server error", "Retry in 60 seconds", "Done"] or f"For 503 it printed: {r.logs}"` },
        { name: "Status 500: all 3 lines", check: R`
          r = run_with(status=500)
          return r.logs == ["Server error", "Retry in 60 seconds", "Done"] or f"For 500 it printed: {r.logs}"` },
        { name: "Status 200: only Done", check: R`
          r = run_with(status=200)
          return r.logs == ["Done"] or f"For 200 it printed: {r.logs}"` }
      ],
      hints: [
        "Start with `if status >= 500:` and don't forget the colon at the end.",
        "Indent the two error prints by 4 spaces. Write `print(\"Done\")` at the left edge, with no indent."
      ],
      solution: L(
        'status = 500',
        '',
        'if status >= 500:',
        '    print("Server error")',
        '    print("Retry in 60 seconds")',
        '',
        'print("Done")'
      ),
      wrong: [
        { label: "Done is inside the block", code: L('status = 500', 'if status >= 500:', '    print("Server error")', '    print("Retry in 60 seconds")', '    print("Done")') },
        { label: "Retry is outside the block", code: L('status = 500', 'if status >= 500:', '    print("Server error")', 'print("Retry in 60 seconds")', 'print("Done")') },
        { label: "> instead of >=", code: L('status = 500', 'if status > 500:', '    print("Server error")', '    print("Retry in 60 seconds")', 'print("Done")') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('site_up = False', '', 'if site_up:', '    print("A")', '    print("B")', 'print("C")'),
        options: ["A\nB\nC", "C", "B\nC", "Nothing"],
        answer: 1,
        explain: "`A` and `B` are inside the block, and the condition is `False`. `C` is back at the left edge, so it always runs."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('print("start")', '    print("indented")'),
        options: ["start\nindented", "start, then an error", "Just an error. Nothing prints.", "indented"],
        answer: 2,
        verify: { logs: [], errorName: "IndentationError" },
        explain: "Python reads the **whole file** before it runs line 1. A bad indent is found in that first read, so not even `start` prints."
      },
      {
        q: "What ends a block in Python?",
        options: ["The first line that is indented less", "A second `:`", "The word `end`", "A blank line"],
        answer: 0,
        explain: "No closing mark. The block ends when the indentation goes back. Blank lines inside a block are fine."
      },
      {
        q: "How far does Python style indent a block?",
        options: ["4 spaces", "2 spaces", "1 tab and 1 space", "Any amount, changing line by line"],
        answer: 0,
        explain: "4 spaces is the standard (it comes from a style guide named PEP 8). Every line in one block must use the same indent."
      }
    ],
    keyIdeas: [
      "A `:` opens a block. The indented lines after it are the block. Indent with 4 spaces.",
      "The block ends at the first line indented less. There is no closing mark.",
      "Wrong indentation is often valid code that does the wrong thing. Check which block each line is in."
    ]
  });

  /* ===================================================================== 1.6 */
  add({
    id: "1.6",
    title: "if, elif, else",
    building: "The checker turns a status code into one word a person can read.",
    idea: {
      text: L(
        "`if` runs a block when a [[condition]] is true. `elif` (*else if*) tries another condition. `else` catches everything left.",
        "",
        "Python goes down the list and runs **the first branch that is true**. Then it skips the rest.",
        "",
        "Comparisons: `==` equal, `!=` not equal, `<` `<=` `>` `>=`. Join conditions with the words `and`, `or`, `not`."
      ),
      example: L(
        'status = 404',
        '',
        'if status == 200:',
        '    label = "up"',
        'elif status == 404:',
        '    label = "missing"',
        'elif status >= 500:',
        '    label = "down"',
        'else:',
        '    label = "other"',
        '',
        'print(f"{status}: {label}")'
      ),
      after: L(
        "One `=` stores. Two `==` compare. `==` never converts types: `\"200\" == 200` is `False`.",
        "",
        "A condition doesn't have to be a comparison. Any value works: `0`, `\"\"` (empty text) and `None` count as false. They are [[falsy]]. Almost everything else is [[truthy]]. So `if error_message:` means *if there is a message*."
      )
    },
    tryIt: {
      prompt: L(
        "- Change `status` to `200`, then `503`, then `301`. Which branch runs each time?",
        "- Change `status` to `\"404\"` (with quotes). Read the error: can Python compare text with a number?",
        "- Add a branch: `elif status == 301:` with `label = \"moved\"`. Put it before the `else`."
      )
    },
    bug: {
      story: L(
        "Claude wrote code to name the kind of status. For `503` it should print `server error`. Run it: it prints `client error`.",
        "",
        "> Python takes the **first** true branch. Is `503 >= 400` true?"
      ),
      code: L(
        'status = 503',
        '',
        'if status >= 400:',
        '    label = "client error"',
        'elif status >= 500:',
        '    label = "server error"',
        'elif status >= 300:',
        '    label = "redirect"',
        'else:',
        '    label = "ok"',
        '',
        'print(label)'
      ),
      tests: [
        NO_ERRORS,
        { name: "503 is a server error", check: R`
          r = run_with(status=503)
          return r.logs == ["server error"] or f"For 503 it printed: {r.logs}"` },
        { name: "404 is a client error", check: R`
          r = run_with(status=404)
          return r.logs == ["client error"] or f"For 404 it printed: {r.logs}"` },
        { name: "301 is a redirect", check: R`
          r = run_with(status=301)
          return r.logs == ["redirect"] or f"For 301 it printed: {r.logs}"` },
        { name: "200 is ok", check: R`
          r = run_with(status=200)
          return r.logs == ["ok"] or f"For 200 it printed: {r.logs}"` }
      ],
      hints: [
        "`503 >= 400` is true, so the first branch wins and Python never looks at `>= 500`.",
        "Put the biggest number first: check `>= 500`, then `>= 400`, then `>= 300`. Move the two lines of the server error branch to the top."
      ],
      fix: L(
        'status = 503',
        '',
        'if status >= 500:',
        '    label = "server error"',
        'elif status >= 400:',
        '    label = "client error"',
        'elif status >= 300:',
        '    label = "redirect"',
        'else:',
        '    label = "ok"',
        '',
        'print(label)'
      ),
      explain: "Every branch was correct on its own. The **order** was wrong: a wide condition sat above a narrow one, so the narrow one could never run. Code that can never run is called unreachable code. When you review an `if` chain, test a value for each branch."
    },
    write: {
      task: L(
        "The starter has `status` and `seconds`. Set a variable named `result`:",
        '- `"healthy"` when `status` is 200 **and** `seconds` is under 2',
        '- `"slow"` when `status` is 200 but it was not under 2 seconds',
        '- `"down"` for any other status',
        "",
        "Then print `result`."
      ),
      starter: "status = 200\nseconds = 0.8\n\n# Your code here\n",
      tests: [
        NO_ERRORS,
        { name: "200 in 0.8s is healthy", check: R`
          r = run_with(status=200, seconds=0.8)
          return r.logs == ["healthy"] or f"Printed: {r.logs}"` },
        { name: "200 in 3.0s is slow", check: R`
          r = run_with(status=200, seconds=3.0)
          return r.logs == ["slow"] or f"Printed: {r.logs}"` },
        { name: "200 in exactly 2s is slow", check: R`
          r = run_with(status=200, seconds=2)
          return r.logs == ["slow"] or f"Printed: {r.logs}"` },
        { name: "500 in 0.1s is down", check: R`
          r = run_with(status=500, seconds=0.1)
          return r.logs == ["down"] or f"Printed: {r.logs}"` },
        { name: "404 in 5s is down", check: R`
          r = run_with(status=404, seconds=5)
          return r.logs == ["down"] or f"Printed: {r.logs}"` }
      ],
      hints: [
        "Three outcomes, so three branches: `if`, `elif`, `else`. The first condition joins two tests with `and`.",
        "`if status == 200 and seconds < 2:` then `elif status == 200:` then `else:`. Each branch sets `result`. Print after the chain, at the left edge."
      ],
      solution: L(
        'status = 200',
        'seconds = 0.8',
        '',
        'if status == 200 and seconds < 2:',
        '    result = "healthy"',
        'elif status == 200:',
        '    result = "slow"',
        'else:',
        '    result = "down"',
        '',
        'print(result)'
      ),
      after: "The `elif` could stay short because order did the work: any 200 that reaches it was already not under 2 seconds.",
      wrong: [
        { label: "or instead of and", code: L('status = 200', 'seconds = 0.8', 'if status == 200 or seconds < 2:', '    result = "healthy"', 'elif status == 200:', '    result = "slow"', 'else:', '    result = "down"', 'print(result)') },
        { label: "two separate ifs", code: L('status = 200', 'seconds = 0.8', 'if status == 200 and seconds < 2:', '    result = "healthy"', 'if status == 200:', '    result = "slow"', 'else:', '    result = "down"', 'print(result)') },
        { label: "no slow branch", code: L('status = 200', 'seconds = 0.8', 'if status == 200 and seconds < 2:', '    result = "healthy"', 'else:', '    result = "down"', 'print(result)') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('status = 301', '', 'if status >= 200:', '    print("ok")', 'elif status >= 300:', '    print("redirect")', 'else:', '    print("error")'),
        options: ["ok", "redirect", "ok\nredirect", "error"],
        answer: 0,
        explain: "`301 >= 200` is true, so the first branch runs and the rest are skipped."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('error_message = ""', '', 'if error_message:', '    print("problem")', 'else:', '    print("all clear")'),
        options: ["problem", "all clear", "Nothing", "An error"],
        answer: 1,
        explain: "An empty string is falsy, so the `else` branch runs."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('print("200" == 200)'),
        options: ["True", "False", "200", "An error"],
        answer: 1,
        explain: "`==` never converts types. Text is not equal to a number. This bites when a status code was read from a file as text."
      },
      {
        q: "Which line is correct Python?",
        options: ["`if status == 200 and seconds < 2:`", "`if status == 200 and seconds < 2`", "`if status = 200 and seconds < 2:`", "`if status == 200, seconds < 2:`"],
        answer: 0,
        explain: "`==` compares, `and` joins, and the line ends with a colon. One `=` inside an `if`, a missing colon, or a comma between conditions is a `SyntaxError`."
      }
    ],
    keyIdeas: [
      "`if` / `elif` / `else`: Python runs the first true branch and skips the rest. Order matters.",
      "`==` compares and never converts types. Join conditions with `and`, `or`, `not`.",
      "`0`, `\"\"` and `None` are falsy. `if value:` means *if there is something there*."
    ]
  });

  /* ===================================================================== 1.7 */
  add({
    id: "1.7",
    title: "Reading a traceback",
    building: "The checker crashes. You read the error report and find the line in under a minute.",
    idea: {
      text: L(
        "When Python hits an error it stops and prints a [[traceback]]. The error itself is called an [[exception]].",
        "",
        "```",
        "Traceback (most recent call last):",
        '  File "main.py", line 2, in <module>',
        "    status = int(status_text)",
        "ValueError: invalid literal for int() with base 10: '200 OK'",
        "```",
        "",
        "**Read it from the bottom.**",
        "1. Last line: the error type and a message. `ValueError`: the value is the wrong shape.",
        "2. Just above: the file, the line number, and the line of code.",
        "",
        "Run the example to get this traceback for real."
      ),
      example: L(
        'status_text = "200 OK"',
        'status = int(status_text)',
        'print(status + 1)'
      ),
      expectError: true,
      after: L(
        "Five types cover most of what you'll meet this early:",
        "- [[NameError]]: Python doesn't know this name. Usually a typo.",
        "- [[TypeError]]: wrong type for the job. `\"5\" + 5`.",
        "- [[ValueError]]: right type, bad value. `int(\"200 OK\")`.",
        "- [[SyntaxError]]: the code isn't valid Python. Nothing runs at all.",
        "- [[IndentationError]]: a kind of `SyntaxError`, about indentation.",
        "",
        "Some tracebacks add a row of `~~~^~~~` under the code. The marks point at the exact part of the line that failed.",
        "",
        "`int(\"200\")` and `float(\"0.42\")` turn text into numbers. `str(200)` goes the other way. Data from files and forms arrives as text, so AI code is full of these."
      )
    },
    tryIt: {
      prompt: L(
        "The example crashes on purpose. Read the traceback, then:",
        '- Fix it: change `"200 OK"` to `"200"`.',
        "- Change line 3 to `print(status_text + 1)`. Which error type now?",
        "- Change line 3 to `print(statu + 1)`. Which error type now?"
      ),
      expectError: true
    },
    bug: {
      story: L(
        "Claude wrote a summary for one check. The values arrive as text, the way they do from a file. It has **two** bugs.",
        "",
        "Fix one at a time: run, read the **last line** of the traceback, go to the line number, fix, run again.",
        "",
        "It should print: `shop.example.test: 200, total wait 2.0s`"
      ),
      code: L(
        'site = "shop.example.test"',
        'status_text = "200"',
        'seconds_text = "0.5"',
        '',
        'status = int(status_text)',
        'total = seconds_text + 1.5',
        'print(f"{sitee}: {status}, total wait {total}s")'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: shop.example.test: 200, total wait 2.0s", check: R`return logs == ["shop.example.test: 200, total wait 2.0s"] or f"Printed: {logs}"` },
        { name: "`total` is a number", check: R`return isinstance(ns.get("total"), float) or "total should be a float, like 2.0"` },
        { name: "Works for other values too", check: R`
          r = run_with(status_text="404", seconds_text="1.0")
          return r.logs == ["shop.example.test: 404, total wait 2.5s"] or f"For '404' and '1.0' it printed: {r.logs}"` }
      ],
      hints: [
        "First traceback: `TypeError` on line 6. `seconds_text` is text, and you can't add text and a number. Convert it first.",
        "Line 6: `total = float(seconds_text) + 1.5`. Second traceback: `NameError` on line 7. Compare `sitee` with the name on line 1."
      ],
      fix: L(
        'site = "shop.example.test"',
        'status_text = "200"',
        'seconds_text = "0.5"',
        '',
        'status = int(status_text)',
        'total = float(seconds_text) + 1.5',
        'print(f"{site}: {status}, total wait {total}s")'
      ),
      explain: "You only ever see **one** traceback at a time: the first error stops the script, so the second one stays hidden until the first is fixed. That is normal. Fix, run, read, repeat."
    },
    write: {
      task: L(
        "The starter has two values that arrived as text. Write code that:",
        "1. Makes `status`: `raw_status` as an `int`.",
        "2. Makes `seconds`: `raw_seconds` as a `float`.",
        "3. Makes `retry_after`: `seconds` times 2.",
        "4. Prints with an f-string: `Status 503, retry after 2.5s`"
      ),
      starter: 'raw_status = "503"\nraw_seconds = "1.25"\n\n# Your code here\n',
      tests: [
        NO_ERRORS,
        { name: "`status` is the int 503", check: R`
          v = ns.get("status")
          return (isinstance(v, int) and v == 503) or f"status is {v!r}"` },
        { name: "`seconds` is the float 1.25", check: R`
          v = ns.get("seconds")
          return (isinstance(v, float) and v == 1.25) or f"seconds is {v!r}"` },
        { name: "Prints: Status 503, retry after 2.5s", check: R`return logs == ["Status 503, retry after 2.5s"] or f"Printed: {logs}"` },
        { name: "Works for other values too", check: R`
          r = run_with(raw_status="404", raw_seconds="0.5")
          return r.logs == ["Status 404, retry after 1.0s"] or f"For '404' and '0.5' it printed: {r.logs}"` }
      ],
      hints: [
        "`int(...)` makes a whole number from text. `float(...)` makes a decimal number from text.",
        '`status = int(raw_status)`, `seconds = float(raw_seconds)`, `retry_after = seconds * 2`, then `print(f"Status {status}, retry after {retry_after}s")`.'
      ],
      solution: L(
        'raw_status = "503"',
        'raw_seconds = "1.25"',
        '',
        'status = int(raw_status)',
        'seconds = float(raw_seconds)',
        'retry_after = seconds * 2',
        '',
        'print(f"Status {status}, retry after {retry_after}s")'
      ),
      after: "Try it without `float()`: `\"1.25\" * 2` is not an error. Python repeats the text and gives `\"1.251.25\"`. Not every type mistake comes with a traceback.",
      wrong: [
        { label: "no conversion (text times 2)", code: L('raw_status = "503"', 'raw_seconds = "1.25"', 'status = raw_status', 'seconds = raw_seconds', 'retry_after = seconds * 2', 'print(f"Status {status}, retry after {retry_after}s")') },
        { label: "int() on a decimal", code: L('raw_status = "503"', 'raw_seconds = "1.25"', 'status = int(raw_status)', 'seconds = int(raw_seconds)', 'retry_after = seconds * 2', 'print(f"Status {status}, retry after {retry_after}s")') },
        { label: "typed the numbers", code: L('raw_status = "503"', 'raw_seconds = "1.25"', 'status = 503', 'seconds = 1.25', 'retry_after = 2.5', 'print(f"Status {status}, retry after {retry_after}s")') }
      ]
    },
    quiz: [
      {
        q: "A traceback fills the screen. Where do you look first?",
        options: ["The last line: the error type and message", "The first line", "The longest line", "The line that mentions `Traceback`"],
        answer: 0,
        explain: "The last line says what went wrong. The lines just above say where."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('print("start")', 'count = "3"', 'print(count + 1)', 'print("end")'),
        options: ["start\n4\nend", "start, then a TypeError", "start\n31\nend", "Just a TypeError. Nothing prints."],
        answer: 1,
        verify: { logs: ["start"], errorName: "TypeError" },
        explain: "`count` is text. Text plus a number is a `TypeError`, and the script stops there, so `end` never prints."
      },
      {
        q: "You see `NameError: name 'respones' is not defined`. What is the most likely cause?",
        options: ["A typo in a variable name", "A number where text was expected", "Wrong indentation", "A missing colon"],
        answer: 0,
        explain: "`NameError` means Python doesn't know the name. Compare the spelling with where the variable was made."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('print(int("12") + 1)'),
        options: ["13", "121", "12 1", "An error"],
        answer: 0,
        explain: "`int(\"12\")` turns the text into the number 12. Then 12 + 1 is 13."
      }
    ],
    keyIdeas: [
      "Read a traceback from the bottom: error type and message first, then the line number above it.",
      "`NameError`: unknown name. `TypeError`: wrong type. `ValueError`: bad value. `SyntaxError`: nothing ran.",
      "`int()`, `float()` and `str()` convert between text and numbers. You see one error at a time: fix, run, repeat."
    ]
  });
})();
