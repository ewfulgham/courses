/* Unit 3: Functions
   Authoring notes: see the top of unit1.js. In short:
   - Code samples use L(...), one string per line of Python. Lines that mix both kinds of
     quotes are written with backticks.
   - Checks are Python in R`...`. Return True to pass, or a string that says what's wrong.
     A check can call the learner's functions by name, and capture(fn, *args) collects
     what a call prints (.logs), returns (.value) or raises (.error).
   - Don't name lesson variables logs, out, entries, errors, src, ns or re.
   - No comparisons with other programming languages anywhere in this course.
*/
(function () {
  const L = JSC.lines;
  const R = String.raw;
  const add = JSC.course.addLesson;

  const NO_ERRORS = { name: "No errors", check: R`return not errors or "There's still an error: " + errors[0]["name"] + ": " + errors[0]["message"]` };

  /* ===================================================================== 3.1 */
  add({
    id: "3.1",
    title: "def and return",
    building: "The status-to-word logic gets a name, so the checker can use it for every site.",
    idea: {
      text: L(
        "A [[function]] is a named block of code. `def` makes it. The indented lines under it are its body.",
        "",
        "Making a function doesn't run it. To run it you [[call]] it: its name, then `( )`.",
        "",
        "`return` hands a value back to the line that called, and **ends the function right there**."
      ),
      example: L(
        'def label_for(status):',
        '    if status >= 500:',
        '        return "down"',
        '    if status >= 400:',
        '        return "broken"',
        '    return "up"',
        '',
        '',
        'print(label_for(200))',
        'print(label_for(404))',
        '',
        'label = label_for(503)',
        'print(f"The site is {label}")'
      ),
      after: L(
        "`print` and `return` are different jobs:",
        "- `print()` **shows** text to a person. The program gets nothing back.",
        "- `return` **gives** a value to the program. Nothing is shown.",
        "",
        "A function that reaches its end without a `return` gives back `None`.",
        "",
        "Python reads top to bottom, so the `def` must come before the first call."
      )
    },
    tryIt: {
      prompt: L(
        "- Delete the last line of the function, `return \"up\"`. What does `label_for(200)` print now?",
        "- Put it back. Add `print(label_for)` with no `( )`. That's the function itself, not a call.",
        "- Move `print(label_for(200))` above the `def`. Read the error."
      )
    },
    bug: {
      story: L(
        "Claude wrote `label_for` and used it in a report line. Run it: you get a stray `down`, and then `shop.example.test is None`.",
        "",
        "It should print one line: `shop.example.test is down`"
      ),
      code: L(
        'def label_for(status):',
        '    if status >= 400:',
        '        print("down")',
        '    else:',
        '        print("up")',
        '',
        '',
        'label = label_for(503)',
        'print(f"shop.example.test is {label}")'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints one line: shop.example.test is down", check: R`return logs == ["shop.example.test is down"] or f"Printed: {logs}"` },
        { name: "`label_for(503)` returns \"down\"", check: R`
          r = capture(label_for, 503)
          return r.value == "down" or f"label_for(503) returned {r.value!r}"` },
        { name: "`label_for(200)` returns \"up\"", check: R`
          r = capture(label_for, 200)
          return r.value == "up" or f"label_for(200) returned {r.value!r}"` },
        { name: "The function prints nothing itself", check: R`return capture(label_for, 200).logs == [] or "label_for should hand the word back, not print it"` }
      ],
      hints: [
        "The function **shows** the word and hands back nothing. So `label` is `None`.",
        "Change both `print(...)` lines inside the function to `return ...`. `return \"down\"` and `return \"up\"`."
      ],
      fix: L(
        'def label_for(status):',
        '    if status >= 400:',
        '        return "down"',
        '    else:',
        '        return "up"',
        '',
        '',
        'label = label_for(503)',
        'print(f"shop.example.test is {label}")'
      ),
      explain: "A function that prints looks fine when you run it alone. It breaks the moment another line tries to **use** the result. When you see `None` where a value should be, check whether the function returns or only prints."
    },
    write: {
      task: L(
        "Write a function named `is_slow` that takes `seconds`.",
        "- It returns `True` when `seconds` is more than 2.",
        "- It returns `False` otherwise.",
        "",
        "The starter already has two lines that call it. Leave those as they are."
      ),
      starter: L(
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'print(is_slow(3.5))',
        'print(is_slow(0.4))',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "`is_slow(3.5)` returns True", check: R`
          r = capture(is_slow, 3.5)
          return r.value is True or f"is_slow(3.5) returned {r.value!r}"` },
        { name: "`is_slow(0.4)` returns False", check: R`
          r = capture(is_slow, 0.4)
          return r.value is False or f"is_slow(0.4) returned {r.value!r}"` },
        { name: "Exactly 2 seconds is not slow", check: R`
          r = capture(is_slow, 2)
          return r.value is False or f"is_slow(2) returned {r.value!r}"` },
        { name: "The function prints nothing itself", check: R`return capture(is_slow, 3.5).logs == [] or "is_slow should return the answer, not print it"` },
        { name: "Prints True, then False", check: R`return logs == ["True", "False"] or f"Printed: {logs}"` }
      ],
      hints: [
        "First line: `def is_slow(seconds):` with the colon. The body is indented 4 spaces.",
        "A comparison already gives `True` or `False`, so the body can be one line: `return seconds > 2`."
      ],
      solution: L(
        'def is_slow(seconds):',
        '    return seconds > 2',
        '',
        '',
        '# Leave these lines as they are',
        'print(is_slow(3.5))',
        'print(is_slow(0.4))'
      ),
      after: "An `if` with `return True` and an `else` with `return False` works too. `return seconds > 2` says the same thing in one line.",
      wrong: [
        { label: "prints instead of returning", code: L('def is_slow(seconds):', '    print(seconds > 2)', '', 'print(is_slow(3.5))', 'print(is_slow(0.4))') },
        { label: ">= instead of >", code: L('def is_slow(seconds):', '    return seconds >= 2', '', 'print(is_slow(3.5))', 'print(is_slow(0.4))') },
        { label: "returns text, not a bool", code: L('def is_slow(seconds):', '    if seconds > 2:', '        return "True"', '    return "False"', '', 'print(is_slow(3.5))', 'print(is_slow(0.4))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('def greet():', '    return "hello"', '    print("after")', '', '', 'print(greet())'),
        options: ["hello", "hello\nafter", "after\nhello", "None"],
        answer: 0,
        explain: "`return` ends the function right there. The `print` under it can never run."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('def show(status):', '    print(status)', '', '', 'answer = show(200)', 'print(answer)'),
        options: ["200", "200\n200", "200\nNone", "None"],
        answer: 2,
        explain: "The call prints `200`. The function has no `return`, so it gives back `None`, and that is what `answer` holds."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('def announce():', '    print("checking")', '', '', 'print("start")'),
        options: ["checking\nstart", "start", "start\nchecking", "Nothing"],
        answer: 1,
        explain: "`def` only makes the function. Nothing calls `announce()`, so its body never runs."
      },
      {
        q: "What is the difference between `print(x)` and `return x` inside a function?",
        options: ["`print` shows `x` to a person. `return` hands `x` back to the code that called.", "They do the same thing", "`return` shows `x` on screen and then stops the whole script", "`print` hands `x` back. `return` only shows it."],
        answer: 0,
        explain: "A value that is only printed is gone. A returned value can be stored, compared, or passed on."
      }
    ],
    keyIdeas: [
      "`def name(...):` makes a function. `name(...)` calls it. No call, nothing runs.",
      "`return` hands a value back and ends the function. No `return` means it gives back `None`.",
      "`print` shows, `return` gives. A function others will use should return."
    ]
  });

  /* ===================================================================== 3.2 */
  add({
    id: "3.2",
    title: "Parameters",
    building: "One function builds the report line for any site and any status.",
    idea: {
      text: L(
        "A [[parameter]] is a name in the `def` line. An [[argument]] is the value you put in the call.",
        "",
        "Python matches them up **by position**: first argument to first parameter, second to second. These are called [[positional argument]]s.",
        "",
        "Inside the function, parameters work like normal variables."
      ),
      example: L(
        'def report_line(site, status):',
        '    return f"{site}: {status}"',
        '',
        '',
        'print(report_line("shop.example.test", 200))',
        'print(report_line("blog.example.test", 404))',
        '',
        'results = [',
        '    {"site": "docs.example.test", "status": 500},',
        '    {"site": "api.example.test", "status": 200},',
        ']',
        '',
        'for result in results:',
        '    print(report_line(result["site"], result["status"]))'
      ),
      after: L(
        "- Too few or too many arguments is a `TypeError`. The message says how many are missing.",
        "- The **right number in the wrong order** is not an error. Python can't know you swapped them.",
        "",
        "An argument can be any expression: a value, a variable, `result[\"site\"]`, even another call."
      )
    },
    tryIt: {
      prompt: L(
        '- Call it with one argument: `print(report_line("shop.example.test"))`. Read the last line of the error.',
        '- Call it with three arguments. Read the error again.',
        '- Swap the two arguments in the first call. Is there an error?'
      )
    },
    bug: {
      story: L(
        "Claude wrote a report function with three parameters, then called it twice. Run it: no error, but both lines are scrambled.",
        "",
        "It should print:",
        "```",
        "shop.example.test: 200 in 0.4s",
        "blog.example.test: 404 in 1.3s",
        "```",
        "",
        "> The function is fine. Look at the calls."
      ),
      code: L(
        'def report_line(site, status, seconds):',
        '    return f"{site}: {status} in {seconds}s"',
        '',
        '',
        'print(report_line(200, "shop.example.test", 0.4))',
        'print(report_line("blog.example.test", 1.3, 404))'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints both report lines", check: R`return logs == ["shop.example.test: 200 in 0.4s", "blog.example.test: 404 in 1.3s"] or f"Printed: {logs}"` },
        { name: "The function still takes site, status, seconds in that order", check: R`
          r = capture(report_line, "api.example.test", 301, 2)
          return r.value == "api.example.test: 301 in 2s" or "Fix the two calls, and leave the function as it was"` }
      ],
      hints: [
        "Compare each call with the `def` line: `site, status, seconds`. Which value lands in which parameter?",
        "First call: `report_line(\"shop.example.test\", 200, 0.4)`. Second call: `report_line(\"blog.example.test\", 404, 1.3)`."
      ],
      fix: L(
        'def report_line(site, status, seconds):',
        '    return f"{site}: {status} in {seconds}s"',
        '',
        '',
        'print(report_line("shop.example.test", 200, 0.4))',
        'print(report_line("blog.example.test", 404, 1.3))'
      ),
      explain: "Python matched the arguments by position and had no way to know they were swapped. This bug gets more likely with every parameter you add, and it is worst when two parameters have the same type, like two numbers. Lesson 3.4 shows the cure."
    },
    write: {
      task: L(
        "Write a function named `summary` with two parameters, `up_count` and `total`, in that order.",
        "",
        "It returns text like `2 of 3 up`.",
        "",
        "The starter already has two lines that call it. Leave those as they are."
      ),
      starter: L(
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'print(summary(2, 3))',
        'print(summary(0, 5))',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "`summary(2, 3)` returns \"2 of 3 up\"", check: R`
          r = capture(summary, 2, 3)
          return r.value == "2 of 3 up" or f"summary(2, 3) returned {r.value!r}"` },
        { name: "`summary(1, 4)` returns \"1 of 4 up\"", check: R`
          r = capture(summary, 1, 4)
          return r.value == "1 of 4 up" or f"summary(1, 4) returned {r.value!r}"` },
        { name: "The function prints nothing itself", check: R`return capture(summary, 2, 3).logs == [] or "summary should return the text, not print it"` },
        { name: "Prints both lines", check: R`return logs == ["2 of 3 up", "0 of 5 up"] or f"Printed: {logs}"` }
      ],
      hints: [
        "`def summary(up_count, total):` The order of the names matters: the calls pass the up count first.",
        'The body is one line: `return f"{up_count} of {total} up"`'
      ],
      solution: L(
        'def summary(up_count, total):',
        '    return f"{up_count} of {total} up"',
        '',
        '',
        '# Leave these lines as they are',
        'print(summary(2, 3))',
        'print(summary(0, 5))'
      ),
      wrong: [
        { label: "parameters in the wrong order", code: L('def summary(total, up_count):', '    return f"{up_count} of {total} up"', '', 'print(summary(2, 3))', 'print(summary(0, 5))') },
        { label: "prints instead of returning", code: L('def summary(up_count, total):', '    print(f"{up_count} of {total} up")', '', 'print(summary(2, 3))', 'print(summary(0, 5))') },
        { label: "ignores its parameters", code: L('def summary(up_count, total):', '    return "2 of 3 up"', '', 'print(summary(2, 3))', 'print(summary(0, 5))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('def line(site, status):', '    return f"{site} -> {status}"', '', '', 'print(line(200, "shop"))'),
        options: ["shop -> 200", "200 -> shop", "site -> status", "An error"],
        answer: 1,
        explain: "Arguments are matched by position. `200` went into `site` and `\"shop\"` into `status`. No error, wrong output."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('def line(site, status):', '    return f"{site} -> {status}"', '', '', 'print("start")', 'print(line("shop"))'),
        options: ["start\nshop -> None", "start, then a TypeError", "start\nshop -> ", "Just a TypeError. Nothing prints."],
        answer: 1,
        verify: { logs: ["start"], errorName: "TypeError" },
        explain: "`line` needs two arguments and got one. The message says `missing 1 required positional argument: 'status'`."
      },
      {
        q: "In `def report_line(site, status):` and `report_line(\"shop.example.test\", 200)`, which are the **arguments**?",
        options: ["`\"shop.example.test\"` and `200`", "`site` and `status`", "`report_line`", "`def` and `return`"],
        answer: 0,
        explain: "Parameters are the names in the `def` line. Arguments are the values in the call."
      },
      {
        q: "A call has the right number of arguments, but two are swapped. What does Python do?",
        options: ["Runs it with the swapped values. No error.", "Raises a `TypeError`", "Puts them in the right order for you", "Raises a `NameError`"],
        answer: 0,
        explain: "Python matches by position only. Swapped arguments are a silent bug, so read calls against the `def` line."
      }
    ],
    keyIdeas: [
      "Parameters are names in the `def` line. Arguments are the values in the call.",
      "Arguments are matched by position. A wrong count is a `TypeError`.",
      "Swapped arguments are not an error. Check each call against the `def` line."
    ]
  });

  /* ===================================================================== 3.3 */
  add({
    id: "3.3",
    title: "Default values",
    building: "The slow-site check uses a limit of 2 seconds, unless a call says otherwise.",
    idea: {
      text: L(
        "A parameter can have a [[default value]]: `limit=2` in the `def` line. Then the argument is optional.",
        "",
        "Leave it out and the function uses the default. Pass one and yours wins."
      ),
      example: L(
        'def is_slow(seconds, limit=2):',
        '    return seconds > limit',
        '',
        '',
        'print(is_slow(3.1))       # limit is 2',
        'print(is_slow(3.1, 5))    # limit is 5',
        'print(is_slow(1.5))',
        'print(is_slow(1.5, 1))'
      ),
      after: L(
        "Two rules:",
        "- Parameters with a default come **after** the ones without. `def is_slow(limit=2, seconds):` is a `SyntaxError`.",
        "- The default is made **once**, when Python reads the `def` line. Every call shares it.",
        "",
        "The second rule is harmless for numbers and text. It bites with a list or dict: a [[mutable default]] is one shared list that keeps growing. The safe pattern is `=None`, then make the list inside the function."
      )
    },
    tryIt: {
      prompt: L(
        "- Change the default to `limit=1`. Which lines change?",
        "- Swap the parameters: `def is_slow(limit=2, seconds):`. Read the error.",
        "- Add a second default: `def is_slow(seconds=0, limit=2):`, then call `is_slow()` with no arguments."
      )
    },
    bug: {
      story: L(
        "Claude wrote a helper that adds a site to a list of failures. With no list given, it should start a fresh one. Run it: Monday's site shows up in Tuesday's list, and Tuesday's in Monday's.",
        "",
        "It should print:",
        "```",
        "Monday: ['shop.example.test']",
        "Tuesday: ['blog.example.test']",
        "```"
      ),
      code: L(
        'def add_failure(site, failures=[]):',
        '    failures.append(site)',
        '    return failures',
        '',
        '',
        'monday = add_failure("shop.example.test")',
        'tuesday = add_failure("blog.example.test")',
        '',
        'print("Monday:", monday)',
        'print("Tuesday:", tuesday)'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints separate lists for Monday and Tuesday", check: R`return logs == ["Monday: ['shop.example.test']", "Tuesday: ['blog.example.test']"] or f"Printed: {logs}"` },
        { name: "Two more calls in a row each get a fresh list", check: R`
          first = add_failure("a.example.test")
          second = add_failure("b.example.test")
          return (first == ["a.example.test"] and second == ["b.example.test"]) or f"Two calls gave {first} and {second}"` },
        { name: "Still adds to a list you pass in", check: R`
          mine = ["x.example.test"]
          r = capture(add_failure, "y.example.test", mine)
          return r.value == ["x.example.test", "y.example.test"] or f"With a list passed in it returned {r.value!r}"` }
      ],
      hints: [
        "`failures=[]` makes **one** list, when Python reads the `def`. Every call without a list uses that same one.",
        "Change the default to `failures=None`. Then start the function with: `if failures is None:` and under it `failures = []`."
      ],
      fix: L(
        'def add_failure(site, failures=None):',
        '    if failures is None:',
        '        failures = []',
        '    failures.append(site)',
        '    return failures',
        '',
        '',
        'monday = add_failure("shop.example.test")',
        'tuesday = add_failure("blog.example.test")',
        '',
        'print("Monday:", monday)',
        'print("Tuesday:", tuesday)'
      ),
      explain: "This is the mutable default bug, and AI writes it often. `monday` and `tuesday` were two names for the one default list (lesson 2.6). The rule to remember: **never use `[]` or `{}` as a default.** Use `None` and make the list inside."
    },
    write: {
      task: L(
        "Write a function named `describe` with two parameters:",
        "- `site`, required",
        "- `status`, with a default of `200`",
        "",
        "It returns text like `shop.example.test returned 200`.",
        "",
        "The starter already has two lines that call it. Leave those as they are."
      ),
      starter: L(
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'print(describe("shop.example.test"))',
        'print(describe("blog.example.test", 404))',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "With no status it uses 200", check: R`
          r = capture(describe, "api.example.test")
          return r.value == "api.example.test returned 200" or (r.error["name"] + ": " + r.error["message"] if r.error else f"describe('api.example.test') returned {r.value!r}")` },
        { name: "With a status it uses yours", check: R`
          r = capture(describe, "api.example.test", 503)
          return r.value == "api.example.test returned 503" or f"describe('api.example.test', 503) returned {r.value!r}"` },
        { name: "Prints both lines", check: R`return logs == ["shop.example.test returned 200", "blog.example.test returned 404"] or f"Printed: {logs}"` }
      ],
      hints: [
        "The default goes in the `def` line: `def describe(site, status=200):`",
        'The body: `return f"{site} returned {status}"`'
      ],
      solution: L(
        'def describe(site, status=200):',
        '    return f"{site} returned {status}"',
        '',
        '',
        '# Leave these lines as they are',
        'print(describe("shop.example.test"))',
        'print(describe("blog.example.test", 404))'
      ),
      wrong: [
        { label: "no default", code: L('def describe(site, status):', '    return f"{site} returned {status}"', '', 'print(describe("shop.example.test"))', 'print(describe("blog.example.test", 404))') },
        { label: "wrong default value", code: L('def describe(site, status=404):', '    return f"{site} returned {status}"', '', 'print(describe("shop.example.test"))', 'print(describe("blog.example.test", 404))') },
        { label: "ignores the status it was given", code: L('def describe(site, status=200):', '    return f"{site} returned 200"', '', 'print(describe("shop.example.test"))', 'print(describe("blog.example.test", 404))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('def wait_time(attempt, base=2):', '    return attempt * base', '', '', 'print(wait_time(3), wait_time(3, 10))'),
        options: ["6 30", "6 6", "3 30", "An error"],
        answer: 0,
        explain: "The first call uses the default `base=2`. The second passes `10`, which replaces it."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('def collect(item, box=[]):', '    box.append(item)', '    return box', '', '', 'collect("a")', 'print(collect("b"))'),
        options: ["['b']", "['a', 'b']", "['a']", "An error"],
        answer: 1,
        explain: "The default list is made once and shared by every call. The first call already put `a` in it."
      },
      {
        q: "Which `def` line is valid?",
        options: ["`def check(site, timeout=5):`", "`def check(timeout=5, site):`", "`def check(site, timeout==5):`", "`def check(site timeout=5):`"],
        answer: 0,
        explain: "Parameters with a default come after the ones without, a default uses one `=`, and commas separate parameters."
      },
      {
        q: "A parameter should be an empty list when the caller gives nothing. What is the safe default?",
        options: ["`=None`, then make the list inside the function", "`=[]`", "`=list`", "No default: make the caller always pass a list"],
        answer: 0,
        explain: "`=[]` is one shared list. `=None` plus `if x is None: x = []` gives each call its own."
      }
    ],
    keyIdeas: [
      "`def f(x, limit=2):` makes `limit` optional. Defaults go after required parameters.",
      "A default is made once and shared by every call.",
      "Never use `[]` or `{}` as a default. Use `None` and make the list inside."
    ]
  });

  /* ===================================================================== 3.4 */
  add({
    id: "3.4",
    title: "Keyword arguments",
    building: "Calls to the checker that explain themselves, so a swapped value can't hide.",
    idea: {
      text: L(
        "In a call, you can name the parameter you mean: `retries=0`. That's a [[keyword argument]].",
        "",
        "Named arguments can go in any order, and you can skip over defaults you don't want to change.",
        "",
        "Positional arguments come first, keyword arguments after."
      ),
      example: L(
        'def check_message(site, timeout=5, retries=2):',
        '    return f"Check {site}: wait {timeout}s, retry {retries} times"',
        '',
        '',
        'print(check_message("shop.example.test"))',
        'print(check_message("shop.example.test", 10, 0))',
        'print(check_message("shop.example.test", retries=0))',
        'print(check_message("shop.example.test", retries=1, timeout=30))'
      ),
      after: L(
        "Compare lines 2 and 4 of the output. `(…, 10, 0)` makes you look up what 10 and 0 mean. `retries=1, timeout=30` tells you.",
        "",
        "A name the function doesn't have is a `TypeError`: `unexpected keyword argument`. Unlike a swapped position, a misspelled name can't slip through.",
        "",
        "You will also see `*args` and `**kwargs` in a `def` line. They collect any extra positional and keyword arguments. For now, read them as *and whatever else is passed*."
      )
    },
    tryIt: {
      prompt: L(
        '- Add a call that changes only the timeout: `check_message("blog.example.test", timeout=1)`',
        '- Misspell a name: `check_message("blog.example.test", retrys=1)`. Read the error.',
        '- Put a keyword first: `check_message(timeout=1, "blog.example.test")`. Read the error.'
      )
    },
    bug: {
      story: L(
        "Claude wrote two calls. The comments say what each one is meant to do. It has **two** bugs: one loud, one quiet.",
        "",
        "It should print:",
        "```",
        "Check blog.example.test: wait 5s, retry 0 times",
        "Check docs.example.test: wait 30s, retry 2 times",
        "```"
      ),
      code: L(
        'def check_message(site, timeout=5, retries=2):',
        '    return f"Check {site}: wait {timeout}s, retry {retries} times"',
        '',
        '',
        '# No retries for the blog',
        'print(check_message("blog.example.test", 0))',
        '',
        '# A long wait for the docs site',
        'print(check_message("docs.example.test", timeuot=30))'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints both lines", check: R`return logs == ["Check blog.example.test: wait 5s, retry 0 times", "Check docs.example.test: wait 30s, retry 2 times"] or f"Printed: {logs}"` },
        { name: "The function keeps its defaults (5 and 2)", check: R`
          r = capture(check_message, "api.example.test")
          return r.value == "Check api.example.test: wait 5s, retry 2 times" or "Fix the calls, and leave the def line as it was"` }
      ],
      hints: [
        "The loud one: `unexpected keyword argument 'timeuot'`. Check the spelling against the `def` line.",
        "The quiet one: `check_message(\"blog.example.test\", 0)` puts `0` in the **second** parameter, which is `timeout`. Say which one you mean: `retries=0`."
      ],
      fix: L(
        'def check_message(site, timeout=5, retries=2):',
        '    return f"Check {site}: wait {timeout}s, retry {retries} times"',
        '',
        '',
        '# No retries for the blog',
        'print(check_message("blog.example.test", retries=0))',
        '',
        '# A long wait for the docs site',
        'print(check_message("docs.example.test", timeout=30))'
      ),
      explain: "The misspelled keyword failed loudly, which is the good kind of bug. The bare `0` ran without complaint and set the wrong thing: a wait of 0 seconds. When a function has several optional settings, ask AI to call it with keyword arguments. Then the code says what each value is for, and Python checks the names."
    },
    write: {
      task: L(
        "The starter has `check_message`. Don't change it. Add two `print` lines that call it with **keyword arguments**:",
        "1. For `\"api.example.test\"`: 5 retries. Leave the timeout at its default.",
        "2. For `\"shop.example.test\"`: a timeout of 1 and 0 retries.",
        "",
        "It should print:",
        "```",
        "Check api.example.test: wait 5s, retry 5 times",
        "Check shop.example.test: wait 1s, retry 0 times",
        "```"
      ),
      starter: L(
        'def check_message(site, timeout=5, retries=2):',
        '    return f"Check {site}: wait {timeout}s, retry {retries} times"',
        '',
        '',
        '# Your two print lines here',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints both lines", check: R`return logs == ["Check api.example.test: wait 5s, retry 5 times", "Check shop.example.test: wait 1s, retry 0 times"] or f"Printed: {logs}"` },
        { name: "Uses keyword arguments: retries, then timeout and retries", check: R`
          import ast
          names = [k.arg for node in ast.walk(ast.parse(src)) if isinstance(node, ast.Call) and getattr(node.func, "id", "") == "check_message" for k in node.keywords]
          return sorted(names) == ["retries", "retries", "timeout"] or f"Keyword arguments found: {names}. Expected retries=... in call 1, timeout=... and retries=... in call 2"` },
        { name: "The function keeps its defaults (5 and 2)", check: R`
          r = capture(check_message, "docs.example.test")
          return r.value == "Check docs.example.test: wait 5s, retry 2 times" or "Leave the def line as it was"` }
      ],
      hints: [
        'Call 1 names only what changes: `check_message("api.example.test", retries=5)`',
        'Call 2: `check_message("shop.example.test", timeout=1, retries=0)`. Wrap each call in `print( )`.'
      ],
      solution: L(
        'def check_message(site, timeout=5, retries=2):',
        '    return f"Check {site}: wait {timeout}s, retry {retries} times"',
        '',
        '',
        'print(check_message("api.example.test", retries=5))',
        'print(check_message("shop.example.test", timeout=1, retries=0))'
      ),
      wrong: [
        { label: "bare 5 lands in timeout", code: L('def check_message(site, timeout=5, retries=2):', '    return f"Check {site}: wait {timeout}s, retry {retries} times"', '', 'print(check_message("api.example.test", 5))', 'print(check_message("shop.example.test", timeout=1, retries=0))') },
        { label: "right output, but all positional", code: L('def check_message(site, timeout=5, retries=2):', '    return f"Check {site}: wait {timeout}s, retry {retries} times"', '', 'print(check_message("api.example.test", 5, 5))', 'print(check_message("shop.example.test", 1, 0))') },
        { label: "changed the defaults instead", code: L('def check_message(site, timeout=5, retries=5):', '    return f"Check {site}: wait {timeout}s, retry {retries} times"', '', 'print(check_message("api.example.test"))', 'print(check_message("shop.example.test", timeout=1, retries=0))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('def area(width, height=1):', '    return width * height', '', '', 'print(area(height=3, width=2))'),
        options: ["6", "3", "2", "An error"],
        answer: 0,
        explain: "With names, order doesn't matter. `width` is 2 and `height` is 3."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('def area(width, height=1):', '    return width * height', '', '', 'print("start")', 'print(area(2, hieght=3))'),
        options: ["start\n6", "start, then a TypeError", "start\n2", "Just a TypeError. Nothing prints."],
        answer: 1,
        verify: { logs: ["start"], errorName: "TypeError" },
        explain: "`hieght` is not a parameter of `area`. Python raises `unexpected keyword argument` instead of guessing."
      },
      {
        q: "`def check(site, timeout=5, retries=2):` Which call changes **only** `retries`?",
        options: ["`check(\"shop.example.test\", retries=0)`", "`check(\"shop.example.test\", 0)`", "`check(retries=0)`", "`check(\"shop.example.test\", 5, 2)`"],
        answer: 0,
        explain: "A bare `0` would land in `timeout`, the second parameter. Naming `retries` skips over `timeout` and leaves its default."
      },
      {
        q: "Why are keyword arguments easier to review?",
        options: ["The call says what each value is for, and Python rejects a wrong name", "They make the code run faster", "They turn optional parameters into required ones", "They stop the function from returning `None`"],
        answer: 0,
        explain: "`timeout=30` can't be mistaken for retries. A misspelled name is a `TypeError`, not a silent bug."
      }
    ],
    keyIdeas: [
      "`name=value` in a call is a keyword argument. Order stops mattering.",
      "A wrong name is a loud `TypeError`. A swapped position is a silent bug.",
      "For functions with several optional settings, prefer keyword arguments."
    ]
  });

  /* ===================================================================== 3.5 */
  add({
    id: "3.5",
    title: "Scope",
    building: "A count of checks done that a function updates without surprises.",
    idea: {
      text: L(
        "[[scope]] means: where a name can be seen.",
        "",
        "- A name made **inside** a function is a [[local variable]]. It exists only while that call runs.",
        "- A name made at the left edge of the file is a [[global variable]]. Functions can **read** it.",
        "",
        "The clean way to work: values go **in** through parameters and come **out** through `return`."
      ),
      example: L(
        'checks_done = 0',
        '',
        '',
        'def record_check(count):',
        '    new_count = count + 1    # local: lives only inside this call',
        '    return new_count',
        '',
        '',
        'checks_done = record_check(checks_done)',
        'checks_done = record_check(checks_done)',
        '',
        'print(checks_done)'
      ),
      after: L(
        "Two traps:",
        "- **Assigning** to a global's name inside a function does not change the global. It makes a new local with the same name. That's called [[shadowing]].",
        "- Read a name and assign to it in the same function, like `checks_done = checks_done + 1`, and Python raises an `UnboundLocalError`: the name is local now, and it has no value yet.",
        "",
        "A `global checks_done` line inside the function gets around both. Treat it as a warning sign: any function could then change that value, and you can't tell which from the call."
      )
    },
    tryIt: {
      prompt: L(
        "- Add `print(new_count)` at the very end. Read the error: the local is gone.",
        "- Add `print(count)` at the end too. Parameters are local as well.",
        "- Inside the function, add `print(checks_done)` as its first line. Reading a global works."
      )
    },
    bug: {
      story: L(
        "Claude wrote a function to count checks. Run it: an `UnboundLocalError`.",
        "",
        "It should print `Checks done: 2`.",
        "",
        "Fix it the clean way: the count goes in as a parameter and comes back with `return`. Don't use `global`."
      ),
      code: L(
        'checks_done = 0',
        '',
        '',
        'def record_check():',
        '    checks_done = checks_done + 1',
        '',
        '',
        'record_check()',
        'record_check()',
        '',
        'print("Checks done:", checks_done)'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: Checks done: 2", check: R`return logs == ["Checks done: 2"] or f"Printed: {logs}"` },
        { name: "No `global` line", check: R`return not re.search(r'^\s*global\b', src, re.M) or "Pass the count in and return the new one, instead of using global"` },
        { name: "It really counts (start at 5, end at 7)", check: R`
          r = run_with(checks_done=5)
          return r.logs == ["Checks done: 7"] or f"Starting from 5 it printed: {r.logs}"` }
      ],
      hints: [
        "The function assigns to `checks_done`, so Python treats that name as local, and it has no value there yet. Give the function a parameter instead.",
        "`def record_check(count):` with `return count + 1`. Then each call stores the result: `checks_done = record_check(checks_done)`."
      ],
      fix: L(
        'checks_done = 0',
        '',
        '',
        'def record_check(count):',
        '    return count + 1',
        '',
        '',
        'checks_done = record_check(checks_done)',
        'checks_done = record_check(checks_done)',
        '',
        'print("Checks done:", checks_done)'
      ),
      explain: "A function that reaches out and changes outside data is said to have a side effect. They are hard to review, because the call `record_check()` shows no sign of what it touches. With the fix, each call says it all: this value goes in, that value comes out."
    },
    write: {
      task: L(
        "The starter has a setting, `TIMEOUT`. Write a function named `total_wait` that takes `attempts`.",
        "- Inside it, make a local variable named `total`: `attempts` times `TIMEOUT`.",
        "- Return `total`.",
        "",
        "Reading `TIMEOUT` inside the function is fine. Don't change it.",
        "",
        "The starter already has three lines that use your function. Leave those as they are."
      ),
      starter: L(
        'TIMEOUT = 5',
        '',
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'print(total_wait(3))',
        'print(total_wait(10))',
        'print(TIMEOUT)',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "`total_wait(3)` returns 15", check: R`
          r = capture(total_wait, 3)
          return r.value == 15 or f"total_wait(3) returned {r.value!r}"` },
        { name: "Prints 15, 50, then 5", check: R`return logs == ["15", "50", "5"] or f"Printed: {logs}"` },
        { name: "`total` stays local", check: R`return "total" not in ns or "total should exist only inside the function"` },
        { name: "Reads TIMEOUT (works when the setting is 2)", check: R`
          r = run_with(TIMEOUT=2)
          return r.logs == ["6", "20", "2"] or f"With TIMEOUT = 2 it printed: {r.logs}"` }
      ],
      hints: [
        "`def total_wait(attempts):` then, indented, `total = attempts * TIMEOUT`.",
        "End the function with `return total`. Don't write `TIMEOUT = ...` anywhere inside it."
      ],
      solution: L(
        'TIMEOUT = 5',
        '',
        '',
        'def total_wait(attempts):',
        '    total = attempts * TIMEOUT',
        '    return total',
        '',
        '',
        '# Leave these lines as they are',
        'print(total_wait(3))',
        'print(total_wait(10))',
        'print(TIMEOUT)'
      ),
      after: "Reading a setting written in capitals is the accepted use of a global. Changing one from inside a function is the part to avoid.",
      wrong: [
        { label: "typed 5 instead of reading TIMEOUT", code: L('TIMEOUT = 5', 'def total_wait(attempts):', '    total = attempts * 5', '    return total', 'print(total_wait(3))', 'print(total_wait(10))', 'print(TIMEOUT)') },
        { label: "prints instead of returning", code: L('TIMEOUT = 5', 'def total_wait(attempts):', '    total = attempts * TIMEOUT', '    print(total)', 'print(total_wait(3))', 'print(total_wait(10))', 'print(TIMEOUT)') },
        { label: "changes TIMEOUT with global", code: L('TIMEOUT = 5', 'def total_wait(attempts):', '    global TIMEOUT', '    TIMEOUT = attempts * TIMEOUT', '    return TIMEOUT', 'print(total_wait(3))', 'print(total_wait(10))', 'print(TIMEOUT)') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('state = "up"', '', '', 'def mark_down():', '    state = "down"', '', '', 'mark_down()', 'print(state)'),
        options: ["up", "down", "None", "An error"],
        answer: 0,
        explain: "The assignment inside the function made a new local `state`. The global one was never touched. That's shadowing."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('def measure():', '    seconds = 0.4', '    return seconds', '', '', 'measure()', 'print("measured")', 'print(seconds)'),
        options: ["measured\n0.4", "measured, then a NameError", "0.4\nmeasured", "measured\nNone"],
        answer: 1,
        verify: { logs: ["measured"], errorName: "NameError" },
        explain: "`seconds` was local to `measure`. It is gone when the call ends, and the returned value was not stored anywhere."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('LIMIT = 2', '', '', 'def is_slow(seconds):', '    return seconds > LIMIT', '', '', 'print(is_slow(3))'),
        options: ["True", "False", "2", "An error"],
        answer: 0,
        explain: "A function can read a global. `3 > 2` is `True`."
      },
      {
        q: "A function needs to update a counter that lives outside it. What is the cleanest way?",
        options: ["Take the counter as a parameter and return the new value", "Add a `global` line inside the function", "Assign to the counter's name inside the function", "Print the new value inside the function"],
        answer: 0,
        explain: "In through a parameter, out through `return`. Then every call shows what goes in and what comes out."
      }
    ],
    keyIdeas: [
      "Names made inside a function are local: gone when the call ends. Parameters are local too.",
      "A function can read a global. Assigning to that name inside makes a new local instead.",
      "Values in through parameters, out through `return`. Treat `global` as a warning sign."
    ]
  });

  /* ===================================================================== 3.6 */
  add({
    id: "3.6",
    title: "Type hints",
    building: "The checker's functions say what they expect and what they give back, so you and the AI read them the same way.",
    idea: {
      text: L(
        "A [[type hint]] is a note in the `def` line: what type each parameter should be, and what type comes back.",
        "",
        "- After a parameter: `status: int`",
        "- After the `)`: `-> str` is the return type",
        "",
        "The text in triple quotes on the first line of the body is a [[docstring]]: one sentence on what the function does.",
        "",
        "**Python does not check hints when the code runs.** They are for readers, editors, and separate tools called [[type checker]]s."
      ),
      example: L(
        'def label_for(status: int) -> str:',
        '    """Turn a status code into a word."""',
        '    if status >= 400:',
        '        return "down"',
        '    return "up"',
        '',
        '',
        'def slow_sites(results: list[dict], limit: float = 2) -> list[str]:',
        '    """Return the names of the sites slower than the limit."""',
        '    return [r["site"] for r in results if r["seconds"] > limit]',
        '',
        '',
        'def doubled(seconds: float) -> float:',
        '    return seconds * 2',
        '',
        '',
        'print(label_for(200))',
        'print(slow_sites([{"site": "blog.example.test", "seconds": 3.1}]))',
        'print(doubled(1.5))',
        'print(doubled("1.5"))   # the hint says float. Python runs it anyway.'
      ),
      after: L(
        "Hints you will meet:",
        "- `list[str]`: a list of strings. `dict[str, int]`: a dict with text keys and whole-number values.",
        "- `str | None`: text, or `None`. Read it as *might be missing*.",
        "- `limit: float = 2`: a hint and a default together.",
        "",
        "The last line of the example printed `1.51.5`. The hint was wrong for that call and nothing stopped it. A hint is a promise, not a guard."
      )
    },
    tryIt: {
      prompt: L(
        "- Change `-> str` on `label_for` to `-> int` and run. Does anything change?",
        "- Add `print(label_for.__doc__)`. That's where the docstring is kept.",
        '- Add `print(label_for("200"))`. This time the wrong type does cause an error. Why here and not in `doubled`?'
      )
    },
    bug: {
      story: L(
        "Claude wrote `label_for` with a return hint of `str`. The report then makes each label uppercase. Run it: an `AttributeError` about `NoneType`.",
        "",
        "It should print `DOWN`, `BROKEN`, `UP`.",
        "",
        "> The hint says every call gives back a `str`. Follow each path through the function. Is that true?"
      ),
      code: L(
        'def label_for(status: int) -> str:',
        '    if status >= 500:',
        '        return "down"',
        '    if status >= 400:',
        '        return "broken"',
        '',
        '',
        'print(label_for(503).upper())',
        'print(label_for(404).upper())',
        'print(label_for(200).upper())'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints DOWN, BROKEN, UP", check: R`return logs == ["DOWN", "BROKEN", "UP"] or f"Printed: {logs}"` },
        { name: "Every status gives back text, as the hint promises", check: R`
          bad = [code for code in [200, 301, 404, 503] if not isinstance(capture(label_for, code).value, str)]
          return not bad or f"label_for returned something that is not text for: {bad}"` },
        { name: "`label_for(301)` returns \"up\"", check: R`
          r = capture(label_for, 301)
          return r.value == "up" or f"label_for(301) returned {r.value!r}"` }
      ],
      hints: [
        "For `200`, neither `if` is true. The function reaches its end with no `return`, so it gives back `None`.",
        "Add a last line to the function, indented 4 spaces: `return \"up\"`."
      ],
      fix: L(
        'def label_for(status: int) -> str:',
        '    if status >= 500:',
        '        return "down"',
        '    if status >= 400:',
        '        return "broken"',
        '    return "up"',
        '',
        '',
        'print(label_for(503).upper())',
        'print(label_for(404).upper())',
        'print(label_for(200).upper())'
      ),
      explain: "The hint promised `str`, one path returned `None`, and Python never compared the two. A type checker would have flagged it before the code ran. When you review a function with a return hint, walk every path and check each one ends in a `return` of that type. If `None` is a real answer, the hint should say so: `-> str | None`."
    },
    write: {
      task: L(
        "Write a function named `average_time` with type hints.",
        "- Parameter: `times`, a list of floats.",
        "- Returns a float: the average. `sum(times)` adds up a list. `len(times)` counts it.",
        "- For an empty list, return `0.0`. Dividing by zero is an error.",
        "",
        "The starter already has two lines that call it. Leave those as they are."
      ),
      starter: L(
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'print(average_time([1.0, 2.0, 4.5]))',
        'print(average_time([]))',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "`average_time([1.0, 2.0, 3.0])` returns 2.0", check: R`
          r = capture(average_time, [1.0, 2.0, 3.0])
          return r.value == 2.0 or f"It returned {r.value!r}"` },
        { name: "An empty list returns 0.0, with no error", check: R`
          r = capture(average_time, [])
          return (r.error is None and r.value == 0) or (r.error["name"] + ": " + r.error["message"] if r.error else f"It returned {r.value!r}")` },
        { name: "Has a hint for `times` and a return hint", check: R`
          hints = getattr(ns.get("average_time"), "__annotations__", {})
          return ("times" in hints and "return" in hints) or f"Hints found: {sorted(hints)}. Expected times and return"` },
        { name: "Prints 2.5, then 0.0", check: R`return logs == ["2.5", "0.0"] or f"Printed: {logs}"` }
      ],
      hints: [
        "The `def` line: `def average_time(times: list[float]) -> float:`",
        "First handle the empty list: `if len(times) == 0:` then `return 0.0`. After that: `return sum(times) / len(times)`."
      ],
      solution: L(
        'def average_time(times: list[float]) -> float:',
        '    """Return the average of the times, or 0.0 for an empty list."""',
        '    if len(times) == 0:',
        '        return 0.0',
        '    return sum(times) / len(times)',
        '',
        '',
        '# Leave these lines as they are',
        'print(average_time([1.0, 2.0, 4.5]))',
        'print(average_time([]))'
      ),
      after: "The empty-list branch is called a guard: it handles the awkward case first and returns early, so the main line below can stay simple.",
      wrong: [
        { label: "no check for an empty list", code: L('def average_time(times: list[float]) -> float:', '    return sum(times) / len(times)', '', 'print(average_time([1.0, 2.0, 4.5]))', 'print(average_time([]))') },
        { label: "no type hints", code: L('def average_time(times):', '    if len(times) == 0:', '        return 0.0', '    return sum(times) / len(times)', '', 'print(average_time([1.0, 2.0, 4.5]))', 'print(average_time([]))') },
        { label: "prints instead of returning", code: L('def average_time(times: list[float]) -> float:', '    if len(times) == 0:', '        print(0.0)', '    else:', '        print(sum(times) / len(times))', '', 'print(average_time([1.0, 2.0, 4.5]))', 'print(average_time([]))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('def double(n: int) -> int:', '    return n * 2', '', '', 'print(double("ab"))'),
        options: ["abab", "A TypeError, because of the hint", "ab2", "None"],
        answer: 0,
        explain: "Python ignores hints when it runs. Text times 2 repeats the text, so you get `abab`."
      },
      {
        q: "In `def label_for(status: int) -> str:` what does `-> str` say?",
        options: ["The function is meant to return text", "The parameter `status` is turned into text", "The function prints text", "The function only accepts text"],
        answer: 0,
        explain: "The arrow is the return hint. It is a promise to the reader, not something Python enforces."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('def find_status(site: str) -> int | None:', '    if site == "shop.example.test":', '        return 200', '', '', 'print(find_status("blog.example.test"))'),
        options: ["200", "None", "0", "An error"],
        answer: 1,
        explain: "For any other site the function ends with no `return`, so it gives back `None`. The hint `int | None` says that can happen."
      },
      {
        q: "A parameter is hinted `timeout: float | None = None`. How do you read that?",
        options: ["A number, or `None`. If you pass nothing, it is `None`.", "It must always be `None`", "It is a float that Python converts for you", "It is required"],
        answer: 0,
        explain: "`float | None` is the hint: might be missing. `= None` is the default."
      }
    ],
    keyIdeas: [
      "`def f(status: int) -> str:` says what goes in and what comes out. `X | None` means it might be missing.",
      "Python does not check hints when the code runs. A type checker does, as a separate step.",
      "Review tip: walk every path of a function and check it returns what the hint promises."
    ]
  });
})();
