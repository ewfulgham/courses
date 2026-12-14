/* Unit 5: Errors and tests
   Authoring notes: see the top of unit1.js. In short:
   - Code samples use L(...), one string per line of Python. Lines that mix both kinds of
     quotes are written with backticks.
   - Checks are Python in R`...`. Return True to pass, or a string that says what's wrong.
   - A check can swap one of the learner's functions for a broken one (ns["name"] = ...)
     and then call their test function, to prove the test can fail. Put the real one back.
   - Don't name lesson variables logs, out, entries, errors, src, ns or re.
   - No comparisons with other programming languages anywhere in this course.
*/
(function () {
  const L = JSC.lines;
  const R = String.raw;
  const add = JSC.course.addLesson;

  const NO_ERRORS = { name: "No errors", check: R`return not errors or "There's still an error: " + errors[0]["name"] + ": " + errors[0]["message"]` };

  /* ===================================================================== 5.1 */
  add({
    id: "5.1",
    title: "try and except",
    building: "One bad value in the data no longer stops the whole check run.",
    idea: {
      text: L(
        "An error is an [[exception]]. Left alone, it stops the script with a traceback.",
        "",
        "`try` and `except` let the code deal with it and carry on:",
        "- Python runs the `try` block.",
        "- If a line raises the named error, the **rest of the `try` block is skipped** and the `except` block runs.",
        "- No error: the `except` block is skipped.",
        "",
        "The `except` block is called an [[exception handler]]."
      ),
      example: L(
        'raw_values = ["200", "404", "timeout", "503"]',
        '',
        'for raw in raw_values:',
        '    try:',
        '        status = int(raw)',
        '        print("Status:", status)',
        '    except ValueError as error:',
        '        print("Skipped:", error)',
        '',
        'print("Done")'
      ),
      after: L(
        "- `except ValueError` catches that type of error only. Any other error still stops the script.",
        "- `as error` gives the exception a name. Printing it shows the message from the last line of the traceback.",
        "- **Where** the `try` sits decides what gets skipped. Here it is inside the loop, so one bad value skips one turn.",
        "",
        "You will also see `finally:` after the handlers. That block runs at the end either way, error or not."
      )
    },
    tryIt: {
      prompt: L(
        "- Delete the `try:` and `except` lines, and fix the indentation. Which values get printed before the script stops?",
        "- Put them back. Change `ValueError` to `KeyError`. Is the error still caught?",
        "- Change it back. Add `print(\"after\")` as the last line of the `try` block. When does it print?"
      )
    },
    bug: {
      story: L(
        "Claude wrote code to turn raw values into numbers and skip the bad ones. Run it: `404` and `503` are missing from the list, and there is no error.",
        "",
        "It should print:",
        "```",
        "Skipped a bad value",
        "[200, 404, 503]",
        "```"
      ),
      code: L(
        'raw_values = ["200", "timeout", "404", "503"]',
        'statuses = []',
        '',
        'try:',
        '    for raw in raw_values:',
        '        statuses.append(int(raw))',
        'except ValueError:',
        '    print("Skipped a bad value")',
        '',
        'print(statuses)'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the skip line, then [200, 404, 503]", check: R`return logs == ["Skipped a bad value", "[200, 404, 503]"] or f"Printed: {logs}"` },
        { name: "Works with two bad values", check: R`
          r = run_with(raw_values=["soon", "301", "n/a", "500"])
          return r.logs == ["Skipped a bad value", "Skipped a bad value", "[301, 500]"] or f"With two bad values it printed: {r.logs}"` }
      ],
      hints: [
        "The whole loop is inside the `try`. An error skips the rest of the `try` block, and here that is the rest of the loop.",
        "Swap them: `for raw in raw_values:` first, and inside it the `try:` with the `append` line, then `except ValueError:` with the `print`."
      ],
      fix: L(
        'raw_values = ["200", "timeout", "404", "503"]',
        'statuses = []',
        '',
        'for raw in raw_values:',
        '    try:',
        '        statuses.append(int(raw))',
        '    except ValueError:',
        '        print("Skipped a bad value")',
        '',
        'print(statuses)'
      ),
      explain: "The error was caught, so nothing looked wrong. But the handler ran **after the loop was abandoned**. Two good values were lost without a word. When you review a `try`, ask what else is inside it, and what gets skipped when one line fails. Keep the `try` around the smallest piece that can fail."
    },
    write: {
      task: L(
        "Write a function named `to_seconds` that takes `text`.",
        "- It returns the text as a float: `float(text)`.",
        "- If the text is not a number, `float` raises a `ValueError`. Then return `None`.",
        "",
        "The starter already has two lines that call it. Leave those as they are."
      ),
      starter: L(
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'print(to_seconds("0.4"))',
        'print(to_seconds("fast"))',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "`to_seconds(\"1.5\")` returns 1.5", check: R`
          r = capture(to_seconds, "1.5")
          return (r.error is None and r.value == 1.5 and isinstance(r.value, float)) or f"It returned {r.value!r}"` },
        { name: "`to_seconds(\"n/a\")` returns None, with no error", check: R`
          r = capture(to_seconds, "n/a")
          if r.error:
              return r.error["name"] + ": " + r.error["message"]
          return r.value is None or f"It returned {r.value!r}"` },
        { name: "The function prints nothing itself", check: R`return (capture(to_seconds, "n/a").logs == [] and capture(to_seconds, "2").logs == []) or "to_seconds should return, not print"` },
        { name: "Prints 0.4, then None", check: R`return logs == ["0.4", "None"] or f"Printed: {logs}"` }
      ],
      hints: [
        "Inside the function: `try:` and under it `return float(text)`.",
        "Then, lined up with `try`: `except ValueError:` and under it `return None`."
      ],
      solution: L(
        'def to_seconds(text):',
        '    try:',
        '        return float(text)',
        '    except ValueError:',
        '        return None',
        '',
        '',
        '# Leave these lines as they are',
        'print(to_seconds("0.4"))',
        'print(to_seconds("fast"))'
      ),
      wrong: [
        { label: "no try", code: L('def to_seconds(text):', '    return float(text)', '', 'print(to_seconds("0.4"))', 'print(to_seconds("fast"))') },
        { label: "returns 0 for a bad value", code: L('def to_seconds(text):', '    try:', '        return float(text)', '    except ValueError:', '        return 0', '', 'print(to_seconds("0.4"))', 'print(to_seconds("fast"))') },
        { label: "prints in the handler", code: L('def to_seconds(text):', '    try:', '        return float(text)', '    except ValueError:', '        print(None)', '', 'print(to_seconds("0.4"))', 'print(to_seconds("fast"))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('try:', '    print("a")', '    number = int("x")', '    print("b")', 'except ValueError:', '    print("c")', '', 'print("d")'),
        options: ["a\nb\nc\nd", "a\nc\nd", "a\nc", "c\nd"],
        answer: 1,
        explain: "`int(\"x\")` raises. The rest of the `try` block, `print(\"b\")`, is skipped. The handler prints `c`, and the script carries on to `d`."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('try:', '    number = int("200")', '    print("ok")', 'except ValueError:', '    print("bad")', '', 'print(number + 1)'),
        options: ["ok\n201", "ok\nbad\n201", "bad", "201"],
        answer: 0,
        explain: "Nothing raised, so the `except` block is skipped."
      },
      {
        q: "In `except ValueError as error:` what is `error`?",
        options: ["The exception itself. Printing it shows its message.", "The line number of the error", "Always the text `\"ValueError\"`", "`True` if there was an error"],
        answer: 0,
        explain: "`as error` names the exception so the handler can report it. Any name works: `as e` and `as exc` are common."
      },
      {
        q: "A `try` block has four lines. Line 2 raises an error that the `except` catches. What happens to lines 3 and 4?",
        options: ["They are skipped", "They run after the handler", "They run before the handler", "Line 3 runs, line 4 is skipped"],
        answer: 0,
        explain: "Python jumps from the failing line straight to the handler. It never comes back into the `try` block."
      }
    ],
    keyIdeas: [
      "`try:` runs code. `except SomeError:` runs only if that error happens.",
      "An error skips the rest of the `try` block. Keep the `try` small.",
      "`except ValueError as error:` names the exception so you can report it."
    ]
  });

  /* ===================================================================== 5.2 */
  add({
    id: "5.2",
    title: "Catch the right error",
    building: "The checker handles the two problems it expects in its data, and nothing else.",
    idea: {
      text: L(
        "Catch the errors you **expect**, by name. Each one can have its own handler.",
        "",
        "An error you did not expect is a bug. It should stop the script with a traceback, so you find out."
      ),
      example: L(
        'results = [',
        '    {"site": "shop.example.test", "seconds": "0.4"},',
        '    {"site": "blog.example.test", "seconds": "slow"},',
        '    {"site": "docs.example.test"},',
        ']',
        '',
        'for result in results:',
        '    try:',
        '        seconds = float(result["seconds"])',
        '        print(result["site"], seconds)',
        '    except KeyError:',
        '        print(result["site"], "has no time")',
        '    except ValueError:',
        '        print(result["site"], "has a bad time:", result["seconds"])'
      ),
      after: L(
        "- One handler for two types: `except (KeyError, ValueError):`",
        "- `except Exception:` catches almost every error. `except:` with no name is a [[bare except]] and catches everything.",
        "",
        "Both of those also catch your **typos**: a misspelled name is a `NameError`, and it disappears into the handler.",
        "",
        "The worst form is `except Exception:` with only `pass` under it. `pass` means *do nothing*. The error is gone and nobody was told. That is a [[silent failure]], and AI writes it often to make an error message go away."
      )
    },
    tryIt: {
      prompt: L(
        "- In the `try` block, misspell `result` as `reslt`. You get a `NameError`: good, the bug is visible.",
        "- Now change `except KeyError:` to `except Exception:` and run again. Where did the `NameError` go?",
        "- Fix both. Join the handlers into one: `except (KeyError, ValueError):`."
      )
    },
    bug: {
      story: L(
        "Claude wrote code to add up the response times and skip bad values. Run it: the total is `0.0`. No error anywhere.",
        "",
        "It should print:",
        "```",
        "Skipped blog.example.test",
        "Total: 2.0",
        "```",
        "",
        "Do it in two steps:",
        "1. Make the handler catch only `ValueError`, and print the `Skipped ...` line in place of `pass`.",
        "2. Run. Now the real bug shows itself. Fix it."
      ),
      code: L(
        'results = [',
        '    {"site": "shop.example.test", "seconds": "0.4"},',
        '    {"site": "blog.example.test", "seconds": "slow"},',
        '    {"site": "docs.example.test", "seconds": "1.6"},',
        ']',
        'total = 0.0',
        '',
        'for result in results:',
        '    try:',
        '        total = total + float(reslt["seconds"])',
        '    except Exception:',
        '        pass',
        '',
        'print("Total:", total)'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the skipped site, then Total: 2.0", check: R`return logs == ["Skipped blog.example.test", "Total: 2.0"] or f"Printed: {logs}"` },
        { name: "Catches ValueError by name", check: R`return bool(re.search(r'except\s+ValueError\b', src)) or "The handler should be: except ValueError:"` },
        { name: "No catch-all handler", check: R`return not re.search(r'except\s*:|except\s+\(?\s*(Base)?Exception\b', src) or "Remove the except Exception (or bare except)"` }
      ],
      hints: [
        "Step 1: change `except Exception:` to `except ValueError:` and replace `pass` with `print(\"Skipped\", result[\"site\"])`. Then run and read the new error.",
        "Step 2: `NameError: name 'reslt' is not defined`. It is a typo in the `try` block. It should be `result`."
      ],
      fix: L(
        'results = [',
        '    {"site": "shop.example.test", "seconds": "0.4"},',
        '    {"site": "blog.example.test", "seconds": "slow"},',
        '    {"site": "docs.example.test", "seconds": "1.6"},',
        ']',
        'total = 0.0',
        '',
        'for result in results:',
        '    try:',
        '        total = total + float(result["seconds"])',
        '    except ValueError:',
        '        print("Skipped", result["site"])',
        '',
        'print("Total:", total)'
      ),
      explain: "The typo raised a `NameError` on every turn of the loop. `except Exception: pass` caught each one and said nothing, so the script ran to the end and printed a wrong total. When you see `except Exception` or a bare `except` in AI code, ask: which error is expected here? Catch that one by name, and make the handler say something."
    },
    write: {
      task: L(
        "Write a function named `read_status` that takes `row`, a dict.",
        "- It returns the status as a whole number: `int(row[\"status\"])`.",
        "- If the row has no `\"status\"` key (`KeyError`), it returns the text `\"missing\"`.",
        "- If the value is not a number (`ValueError`), it returns the text `\"bad\"`.",
        "- Any other error must **not** be caught.",
        "",
        "The starter already has three lines that call it. Leave those as they are."
      ),
      starter: L(
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'print(read_status({"status": "200"}))',
        'print(read_status({"site": "shop.example.test"}))',
        'print(read_status({"status": "OK"}))',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints 200, missing, bad", check: R`return logs == ["200", "missing", "bad"] or f"Printed: {logs}"` },
        { name: "A good row gives a whole number", check: R`
          r = capture(read_status, {"status": "503"})
          return (r.value == 503 and isinstance(r.value, int)) or f"It returned {r.value!r}"` },
        { name: "No key gives \"missing\", a bad value gives \"bad\"", check: R`
          a = capture(read_status, {})
          b = capture(read_status, {"status": "down"})
          return (a.value == "missing" and b.value == "bad") or f"No key returned {a.value!r}. A bad value returned {b.value!r}"` },
        { name: "A different error is not hidden", check: R`
          r = capture(read_status, None)
          return (r.error is not None and r.error["name"] == "TypeError") or "read_status(None) should fail with a TypeError. Catch only KeyError and ValueError"` }
      ],
      hints: [
        "`try:` with `return int(row[\"status\"])` under it.",
        "Then two handlers, each lined up with `try`: `except KeyError:` returning `\"missing\"`, and `except ValueError:` returning `\"bad\"`."
      ],
      solution: L(
        'def read_status(row):',
        '    try:',
        '        return int(row["status"])',
        '    except KeyError:',
        '        return "missing"',
        '    except ValueError:',
        '        return "bad"',
        '',
        '',
        '# Leave these lines as they are',
        'print(read_status({"status": "200"}))',
        'print(read_status({"site": "shop.example.test"}))',
        'print(read_status({"status": "OK"}))'
      ),
      wrong: [
        { label: "catches everything", code: L('def read_status(row):', '    try:', '        return int(row["status"])', '    except KeyError:', '        return "missing"', '    except Exception:', '        return "bad"', '', 'print(read_status({"status": "200"}))', 'print(read_status({"site": "shop.example.test"}))', 'print(read_status({"status": "OK"}))') },
        { label: "one handler for both", code: L('def read_status(row):', '    try:', '        return int(row["status"])', '    except (KeyError, ValueError):', '        return "missing"', '', 'print(read_status({"status": "200"}))', 'print(read_status({"site": "shop.example.test"}))', 'print(read_status({"status": "OK"}))') },
        { label: "only handles the missing key", code: L('def read_status(row):', '    try:', '        return int(row["status"])', '    except KeyError:', '        return "missing"', '', 'print(read_status({"status": "200"}))', 'print(read_status({"site": "shop.example.test"}))', 'print(read_status({"status": "OK"}))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('row = {"site": "shop.example.test"}', '', 'print("start")', 'try:', '    print(row["status"])', 'except ValueError:', '    print("caught")'),
        options: ["start\ncaught", "start, then a KeyError", "start\nNone", "start"],
        answer: 1,
        verify: { logs: ["start"], errorName: "KeyError" },
        explain: "A missing key is a `KeyError`. The handler only catches `ValueError`, so the error is not caught and the script stops."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('count = 0', '', 'try:', '    count = cuont + 1', 'except Exception:', '    pass', '', 'print(count)'),
        options: ["0", "1", "A NameError", "None"],
        answer: 0,
        explain: "`cuont` is a typo and raises a `NameError`. `except Exception: pass` swallows it, so `count` never changes and nothing warns you."
      },
      {
        q: "Why is `except Exception:` with `pass` risky?",
        options: ["It hides every error, including bugs and typos, and tells nobody", "It makes the script slower", "It only works inside functions", "It turns every error into a `ValueError`"],
        answer: 0,
        explain: "The script keeps running with wrong or missing data. A crash with a traceback is easier to deal with than a silent wrong answer."
      },
      {
        q: "How do you handle `KeyError` and `ValueError` with the same handler?",
        options: ["`except (KeyError, ValueError):`", "`except KeyError, ValueError:`", "`except KeyError or ValueError:`", "`except [KeyError and ValueError]:`"],
        answer: 0,
        explain: "The types go in parentheses, separated by a comma."
      }
    ],
    keyIdeas: [
      "Catch errors by name. One handler per kind, or `except (A, B):` for both.",
      "`except Exception:` and bare `except:` also hide typos and bugs.",
      "A handler should say something. `pass` in a handler is a red flag."
    ]
  });

  /* ===================================================================== 5.3 */
  add({
    id: "5.3",
    title: "raise",
    building: "The checker's functions refuse bad input out loud, so a wrong value can't pass for a real result.",
    idea: {
      text: L(
        "`raise` starts an error yourself. To [[raise]] is how a function says: *I can't do my job with this input.*",
        "",
        "`raise ValueError(\"message\")` ends the function right there, like `return`. But in place of a value, the caller gets an exception.",
        "",
        "The caller then chooses: catch it, or let it stop the script."
      ),
      example: L(
        'def check_timeout(seconds):',
        '    if seconds <= 0:',
        '        raise ValueError(f"timeout must be above 0, got {seconds}")',
        '    return seconds',
        '',
        '',
        'print(check_timeout(5))',
        '',
        'try:',
        '    check_timeout(-2)',
        'except ValueError as error:',
        '    print("Refused:", error)'
      ),
      after: L(
        "Pick the type that fits:",
        "- `ValueError`: right type, value not acceptable.",
        "- `TypeError`: wrong type of thing.",
        "- `KeyError`, `FileNotFoundError`: something is missing.",
        "",
        "Write the message for the person who will read the traceback. Say what was wrong, and include the value.",
        "",
        "The other choice is to return a stand-in like `0`, `None` or `\"\"` when something is wrong. That is risky: the caller can take it for a real answer and carry on."
      )
    },
    tryIt: {
      prompt: L(
        "- Add `check_timeout(0)` as the last line, outside any `try`. Read the traceback: your own message is on the last line.",
        "- Remove it. Change `ValueError` to `TypeError` in the `raise` line only. Is the error still caught?",
        "- Change it back. Add `print(\"checked\")` between the `if` block and `return seconds`. When does it print?"
      )
    },
    bug: {
      story: L(
        "Claude wrote `average`, and a loop that reports each site. The loop is ready for a `ValueError`. Run it: the blog has no times at all, yet the report says its average is `0`. That reads as the fastest site.",
        "",
        "It should print:",
        "```",
        "shop.example.test average: 0.5",
        "blog.example.test skipped: no times to average",
        "```"
      ),
      code: L(
        'def average(times):',
        '    if len(times) == 0:',
        '        return 0',
        '    return sum(times) / len(times)',
        '',
        '',
        'checks = [',
        '    {"site": "shop.example.test", "times": [0.4, 0.6]},',
        '    {"site": "blog.example.test", "times": []},',
        ']',
        '',
        'for item in checks:',
        '    try:',
        '        print(item["site"], "average:", average(item["times"]))',
        '    except ValueError as error:',
        '        print(item["site"], "skipped:", error)'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the average, then the skipped line", check: R`return logs == ["shop.example.test average: 0.5", "blog.example.test skipped: no times to average"] or f"Printed: {logs}"` },
        { name: "`average([])` raises a ValueError", check: R`
          r = capture(average, [])
          return (r.error is not None and r.error["name"] == "ValueError") or f"average([]) returned {r.value!r}. It should raise a ValueError"` },
        { name: "`average([1.0, 3.0])` still returns 2.0", check: R`
          r = capture(average, [1.0, 3.0])
          return r.value == 2.0 or f"average([1.0, 3.0]) returned {r.value!r}"` }
      ],
      hints: [
        "The function hides the problem by returning `0`. The loop can't tell that `0` from a real average.",
        "Replace `return 0` with `raise ValueError(\"no times to average\")`."
      ],
      fix: L(
        'def average(times):',
        '    if len(times) == 0:',
        '        raise ValueError("no times to average")',
        '    return sum(times) / len(times)',
        '',
        '',
        'checks = [',
        '    {"site": "shop.example.test", "times": [0.4, 0.6]},',
        '    {"site": "blog.example.test", "times": []},',
        ']',
        '',
        'for item in checks:',
        '    try:',
        '        print(item["site"], "average:", average(item["times"]))',
        '    except ValueError as error:',
        '        print(item["site"], "skipped:", error)'
      ),
      explain: "`return 0` kept the script running and put a false number in the report. A function that can't give a real answer should raise. Then the caller has to decide what to do, and can't carry on by accident. When AI code returns `0`, `None`, `\"\"` or `[]` from an error branch, ask whether the caller can tell that from a real result."
    },
    write: {
      task: L(
        "Write a function named `check_status` that takes `status`.",
        "- If `status` is below 100 or above 599, it raises a `ValueError` with the message `not a status code: ` followed by the number.",
        "- Otherwise it returns `status`.",
        "",
        "The starter already has lines that call it. Leave those as they are."
      ),
      starter: L(
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'print(check_status(200))',
        'try:',
        '    check_status(999)',
        'except ValueError as error:',
        '    print("Refused:", error)',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints 200, then the refusal", check: R`return logs == ["200", "Refused: not a status code: 999"] or f"Printed: {logs}"` },
        { name: "100 and 599 are accepted", check: R`
          a = capture(check_status, 100)
          b = capture(check_status, 599)
          return (a.value == 100 and b.value == 599) or "100 and 599 are both real status codes and should be returned"` },
        { name: "99 and 600 raise a ValueError", check: R`
          bad = [n for n in [99, 600, 0] if (capture(check_status, n).error or {}).get("name") != "ValueError"]
          return not bad or f"No ValueError for: {bad}"` },
        { name: "The message includes the number", check: R`
          r = capture(check_status, 42)
          return (r.error is not None and r.error["message"] == "not a status code: 42") or f"The message was: {(r.error or {}).get('message')!r}"` }
      ],
      hints: [
        "The condition: `if status < 100 or status > 599:`",
        "Under it: `raise ValueError(f\"not a status code: {status}\")`. After the `if` block: `return status`."
      ],
      solution: L(
        'def check_status(status):',
        '    if status < 100 or status > 599:',
        '        raise ValueError(f"not a status code: {status}")',
        '    return status',
        '',
        '',
        '# Leave these lines as they are',
        'print(check_status(200))',
        'try:',
        '    check_status(999)',
        'except ValueError as error:',
        '    print("Refused:", error)'
      ),
      wrong: [
        { label: "returns None, doesn't raise", code: L('def check_status(status):', '    if status < 100 or status > 599:', '        return None', '    return status', '', 'print(check_status(200))', 'try:', '    check_status(999)', 'except ValueError as error:', '    print("Refused:", error)') },
        { label: "only checks the top end", code: L('def check_status(status):', '    if status > 599:', '        raise ValueError(f"not a status code: {status}")', '    return status', '', 'print(check_status(200))', 'try:', '    check_status(999)', 'except ValueError as error:', '    print("Refused:", error)') },
        { label: "message without the number", code: L('def check_status(status):', '    if status < 100 or status > 599:', '        raise ValueError("not a status code")', '    return status', '', 'print(check_status(200))', 'try:', '    check_status(999)', 'except ValueError as error:', '    print("Refused:", error)') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('def check(n):', '    if n < 0:', '        raise ValueError("negative")', '    return n', '', '', 'print("start")', 'print(check(-1))'),
        options: ["start\nNone", "start, then a ValueError", "start\n-1", "start\nnegative"],
        answer: 1,
        verify: { logs: ["start"], errorName: "ValueError" },
        explain: "Nothing catches the error, so the script stops with a traceback that ends in `ValueError: negative`."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('def check(n):', '    if n < 0:', '        raise ValueError("negative")', '    print("fine")', '    return n', '', '', 'try:', '    check(-1)', '    print("after")', 'except ValueError as error:', '    print("caught", error)'),
        options: ["fine\nafter", "caught negative", "fine\ncaught negative", "after\ncaught negative"],
        answer: 1,
        explain: "`raise` ends the function before `print(\"fine\")`. The error then skips `print(\"after\")` in the `try` block and lands in the handler."
      },
      {
        q: "A function gets input it can't work with. Why raise an error and not return `0`?",
        options: ["The caller can't mistake an error for a real result", "Raising is faster", "Functions are not allowed to return `0`", "`0` would stop the script"],
        answer: 0,
        explain: "`0` looks like an answer. An exception has to be dealt with, or it stops the script where someone will see it."
      },
      {
        q: "A timeout of `-5` reaches your function. It is a number, but not an acceptable one. Which error fits?",
        options: ["`ValueError`", "`TypeError`", "`KeyError`", "`NameError`"],
        answer: 0,
        explain: "Right type, wrong value: `ValueError`. `TypeError` would fit if it were text or a list."
      }
    ],
    keyIdeas: [
      "`raise ValueError(\"message\")` ends the function with an error the caller must deal with.",
      "Put what was wrong, and the value, in the message.",
      "Raising beats returning a stand-in like `0` or `None` that can pass for a real result."
    ]
  });

  /* ===================================================================== 5.4 */
  add({
    id: "5.4",
    title: "assert",
    building: "Quick checks that prove the checker's functions give the right answers.",
    idea: {
      text: L(
        "`assert` states something that must be true. That statement is an [[assertion]].",
        "",
        "- True: nothing happens. No output.",
        "- False: an `AssertionError` stops the script.",
        "",
        "After a comma you can add a message for the failure."
      ),
      example: L(
        'def label_for(status):',
        '    if status >= 400:',
        '        return "down"',
        '    return "up"',
        '',
        '',
        'assert label_for(200) == "up"',
        'assert label_for(404) == "down"',
        'assert label_for(400) == "down", "400 should count as down"',
        '',
        'print("All checks passed")'
      ),
      after: L(
        "An `assert` is only as good as its condition:",
        "- `assert label_for(200) == \"up\"` checks the answer.",
        "- `assert label_for(200)` only checks that the answer is truthy. Any text that is not empty passes.",
        "",
        "Check the edges, where a mistake is most likely. Here that is `400`: the first status that counts as down. A value like that is an [[edge case]].",
        "",
        "`assert` is for checking your own code. For bad input from outside (a file, a user, an API), use `raise`. Python can be started in a mode that skips every `assert`."
      )
    },
    tryIt: {
      prompt: L(
        "- In the function, change `>=` to `>`. Which `assert` fails, and what does the last line of the traceback say?",
        "- Keep the bug. Change that failing line to `assert label_for(400)`. Why does it pass now?",
        "- Put everything back. Add `assert label_for(399) == \"up\"` to check the other side of the edge."
      )
    },
    bug: {
      story: L(
        "Claude wrote `label_for` and three checks. Run it: `All checks passed`. But `label_for(400)` gives `\"up\"`, and a 400 is an error.",
        "",
        "Do it in two steps:",
        "1. Make each `assert` compare with the right word: `\"up\"` for 200, `\"down\"` for 400 and 503.",
        "2. Run. One check now fails. Fix the function.",
        "",
        "It should still end with `All checks passed`."
      ),
      code: L(
        'def label_for(status):',
        '    if status > 400:',
        '        return "down"',
        '    return "up"',
        '',
        '',
        'assert label_for(200)',
        'assert label_for(400)',
        'assert label_for(503)',
        '',
        'print("All checks passed")'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: All checks passed", check: R`return logs == ["All checks passed"] or f"Printed: {logs}"` },
        { name: "`label_for(400)` returns \"down\"", check: R`
          r = capture(label_for, 400)
          return r.value == "down" or f"label_for(400) returned {r.value!r}"` },
        { name: "`label_for(399)` still returns \"up\"", check: R`
          r = capture(label_for, 399)
          return r.value == "up" or f"label_for(399) returned {r.value!r}"` },
        { name: "The checks can fail: they catch a function that always says \"up\"", check: R`
          r = run_edited(lambda code: code.replace('return "down"', 'return "up"'))
          return (r.error is not None and r.error["name"] == "AssertionError") or "With a broken label_for, the asserts still pass. Compare each one with == and the right word"` }
      ],
      hints: [
        "`assert label_for(400)` passes for any text that is not empty. Write what you expect: `assert label_for(400) == \"down\"`.",
        "With real comparisons the 400 check fails. In the function, change `>` to `>=`."
      ],
      fix: L(
        'def label_for(status):',
        '    if status >= 400:',
        '        return "down"',
        '    return "up"',
        '',
        '',
        'assert label_for(200) == "up"',
        'assert label_for(400) == "down"',
        'assert label_for(503) == "down"',
        '',
        'print("All checks passed")'
      ),
      explain: "The checks ran and passed, and proved nothing. They would pass for a function that returned `\"banana\"`. When AI says *I added tests and they pass*, read the conditions. Ask of each one: what wrong answer would make this fail? If there is none, the check is decoration."
    },
    write: {
      task: L(
        "The starter has `is_slow`. Don't change it. Under it, write three `assert` lines:",
        "1. 3 seconds is slow.",
        "2. 1 second is not slow.",
        "3. Exactly 2 seconds is **not** slow. This is the edge.",
        "",
        "Then print `is_slow works`."
      ),
      starter: L(
        'def is_slow(seconds, limit=2):',
        '    return seconds > limit',
        '',
        '',
        '# Your three assert lines, then the print',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: is_slow works", check: R`return logs == ["is_slow works"] or f"Printed: {logs}"` },
        { name: "Has at least three asserts that call is_slow", check: R`
          import ast
          try:
              tree = ast.parse(src)
          except SyntaxError:
              return "The code has a syntax error"
          count = 0
          for node in ast.walk(tree):
              if isinstance(node, ast.Assert) and not isinstance(node.test, ast.Tuple):
                  if any(isinstance(n, ast.Call) and getattr(n.func, "id", "") == "is_slow" for n in ast.walk(node.test)):
                      count += 1
          return count >= 3 or f"Found {count} assert lines that call is_slow"` },
        { name: "They catch a function that gets the edge wrong (>= for >)", check: R`
          r = run_edited(lambda code: code.replace("return seconds > limit", "return seconds >= limit"))
          return (r.error is not None and r.error["name"] == "AssertionError") or "With >= in is_slow, your asserts still pass. Check exactly 2 seconds"` },
        { name: "They catch a function that is backwards (< for >)", check: R`
          r = run_edited(lambda code: code.replace("return seconds > limit", "return seconds < limit"))
          return (r.error is not None and r.error["name"] == "AssertionError") or "With < in is_slow, your asserts still pass"` }
      ],
      hints: [
        "The first one: `assert is_slow(3) == True`. The short form `assert is_slow(3)` is fine here, because the function returns a real `True` or `False`.",
        "The other two: `assert is_slow(1) == False` and `assert is_slow(2) == False`. Last line: `print(\"is_slow works\")`."
      ],
      solution: L(
        'def is_slow(seconds, limit=2):',
        '    return seconds > limit',
        '',
        '',
        'assert is_slow(3) == True',
        'assert is_slow(1) == False',
        'assert is_slow(2) == False',
        '',
        'print("is_slow works")'
      ),
      after: "You just did by hand what the tests in this course do to your code: run it, compare with the expected answer, and try a broken version to make sure the check can fail.",
      wrong: [
        { label: "no check of the edge", code: L('def is_slow(seconds, limit=2):', '    return seconds > limit', '', 'assert is_slow(3) == True', 'assert is_slow(1) == False', 'assert is_slow(10) == True', 'print("is_slow works")') },
        { label: "prints, no asserts", code: L('def is_slow(seconds, limit=2):', '    return seconds > limit', '', 'print(is_slow(3))', 'print(is_slow(1))', 'print(is_slow(2))', 'print("is_slow works")') },
        { label: "asserts with nothing to compare", code: L('def is_slow(seconds, limit=2):', '    return seconds > limit', '', 'assert is_slow(3) is not None', 'assert is_slow(1) is not None', 'assert is_slow(2) is not None', 'print("is_slow works")') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('print("start")', 'assert 2 + 2 == 5, "math is broken"', 'print("end")'),
        options: ["start\nend", "start, then an AssertionError", "start\nmath is broken\nend", "Just an AssertionError. Nothing prints."],
        answer: 1,
        verify: { logs: ["start"], errorName: "AssertionError" },
        explain: "The condition is false, so the script stops. The traceback ends with `AssertionError: math is broken`."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('assert len("shop") == 4', 'print("ok")'),
        options: ["ok", "True\nok", "4\nok", "Nothing"],
        answer: 0,
        explain: "A passing `assert` is silent. Only the `print` shows."
      },
      {
        q: "`label_for` returns `\"up\"` or `\"down\"`. What does `assert label_for(503)` check?",
        options: ["Only that the answer is truthy. Both words pass.", "That the answer is `\"down\"`", "That the answer is `\"up\"`", "That the function has no bugs"],
        answer: 0,
        explain: "Any text that is not empty is truthy. To check the answer, compare: `assert label_for(503) == \"down\"`."
      },
      {
        q: "A user's config file has a timeout of `-5`. How should the code reject it?",
        options: ["With `raise ValueError(...)`", "With `assert timeout > 0`", "With `print(\"bad timeout\")` and carry on", "With `pass`"],
        answer: 0,
        explain: "`assert` is for checking your own code, and can be switched off. Bad input from outside needs a real error with `raise`."
      }
    ],
    keyIdeas: [
      "`assert condition, \"message\"`: silent when true, `AssertionError` when false.",
      "Compare with the expected answer. `assert f(x)` alone only checks truthiness.",
      "Check the edges. Use `raise`, not `assert`, for bad input from outside."
    ]
  });

  /* ===================================================================== 5.5 */
  add({
    id: "5.5",
    title: "Writing a small test",
    building: "Named tests for the checker, one for each thing a function must get right.",
    idea: {
      text: L(
        "A [[unit test]] is a small function that checks **one** behavior of your code. Its name starts with `test_` and says what it checks.",
        "",
        "Inside: set up the input, call the code, `assert` the result.",
        "",
        "A good set covers three kinds of case: a normal one, an edge, and an error."
      ),
      example: L(
        'def average(times):',
        '    if len(times) == 0:',
        '        raise ValueError("no times to average")',
        '    return sum(times) / len(times)',
        '',
        '',
        'def test_average_of_two_times():',
        '    assert average([1.0, 3.0]) == 2.0',
        '',
        '',
        'def test_average_of_one_time():',
        '    assert average([0.5]) == 0.5',
        '',
        '',
        'def test_empty_list_is_refused():',
        '    try:',
        '        average([])',
        '    except ValueError:',
        '        return',
        '    assert False, "expected a ValueError"',
        '',
        '',
        'test_average_of_two_times()',
        'test_average_of_one_time()',
        'test_empty_list_is_refused()',
        'print("3 tests passed")'
      ),
      after: L(
        "In real projects a tool named [[pytest]] finds every `test_` function and runs it for you, then lists what passed and failed. It is not part of this course's setup, so here you call the tests yourself.",
        "",
        "The third test checks that an error **is** raised: if `average([])` raises, the test returns and passes. If it doesn't, the last line fails. With pytest you will see the same check written as `with pytest.raises(ValueError):`.",
        "",
        "**A test must be able to fail.** Before you trust one, break the function on purpose and run it. If the test still passes, it tests nothing."
      )
    },
    tryIt: {
      prompt: L(
        "- Break the function: change `/ len(times)` to `/ 2`. Which test fails? The name in the traceback tells you what broke.",
        "- Put it back. Replace the `raise` line with `return 0`. Which test catches that?",
        "- Put it back. Delete the three lines that call the tests. The script still prints `3 tests passed`. Did any test run?"
      )
    },
    bug: {
      story: L(
        "Claude wrote `summary` and a test for it. Run it: `Tests passed`, and right under it the function prints `3 of 2 up`. That is backwards.",
        "",
        "Do it in two steps:",
        "1. Fix the test, so it compares with the text you expect: `\"2 of 3 up\"`.",
        "2. Run. The test fails now. Fix the function.",
        "",
        "It should print:",
        "```",
        "Tests passed",
        "2 of 3 up",
        "```"
      ),
      code: L(
        'def summary(up_count, total):',
        '    return f"{total} of {up_count} up"',
        '',
        '',
        'def test_summary():',
        '    expected = summary(2, 3)',
        '    assert summary(2, 3) == expected',
        '',
        '',
        'test_summary()',
        'print("Tests passed")',
        'print(summary(2, 3))'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: Tests passed, then 2 of 3 up", check: R`return logs == ["Tests passed", "2 of 3 up"] or f"Printed: {logs}"` },
        { name: "`summary(1, 4)` returns \"1 of 4 up\"", check: R`
          r = capture(summary, 1, 4)
          return r.value == "1 of 4 up" or f"summary(1, 4) returned {r.value!r}"` },
        { name: "The test can fail: it catches a wrong summary", check: R`
          real = ns["summary"]
          ns["summary"] = lambda up_count, total: "wrong"
          try:
              r = capture(ns["test_summary"])
          finally:
              ns["summary"] = real
          return (r.error is not None and r.error["name"] == "AssertionError") or "With a broken summary, test_summary still passes. Compare with the text you expect"` }
      ],
      hints: [
        "The test asks the function for the expected answer, then compares the function with itself. That can never fail. Write the expected text by hand: `expected = \"2 of 3 up\"`.",
        "Now the test fails. In `summary`, swap the two names in the f-string: `f\"{up_count} of {total} up\"`."
      ],
      fix: L(
        'def summary(up_count, total):',
        '    return f"{up_count} of {total} up"',
        '',
        '',
        'def test_summary():',
        '    expected = "2 of 3 up"',
        '    assert summary(2, 3) == expected',
        '',
        '',
        'test_summary()',
        'print("Tests passed")',
        'print(summary(2, 3))'
      ),
      explain: "The expected value came from the code under test, so the test agreed with whatever the code did. The expected value has to come from **you**: from the requirement, worked out by hand. This is the main thing to check in AI-written tests. Also watch for expected values that look copied from the code's own output."
    },
    write: {
      task: L(
        "The starter has `label_for`. Don't change it. Write two tests:",
        "- `test_ok_is_up`: asserts that 200 gives `\"up\"`.",
        "- `test_server_error_is_down`: asserts that 500 gives `\"down\"`. This is the edge.",
        "",
        "Then call both tests, and print `2 tests passed`."
      ),
      starter: L(
        'def label_for(status):',
        '    if status >= 500:',
        '        return "down"',
        '    return "up"',
        '',
        '',
        '# Write your two tests here',
        '',
        '',
        '# Call both tests, then print',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: 2 tests passed", check: R`return logs == ["2 tests passed"] or f"Printed: {logs}"` },
        { name: "Both test functions exist", check: R`
          missing = [name for name in ["test_ok_is_up", "test_server_error_is_down"] if not callable(ns.get(name))]
          return not missing or f"Missing: {missing}"` },
        { name: "Both tests are called", check: R`
          missing = [name for name in ["test_ok_is_up", "test_server_error_is_down"] if not re.search(r'^' + name + r'\(\)', src, re.M)]
          return not missing or f"Not called at the left edge: {missing}"` },
        { name: "test_ok_is_up fails when everything is \"down\"", check: R`
          if not callable(ns.get("test_ok_is_up")):
              return "There is no test_ok_is_up"
          real = ns["label_for"]
          ns["label_for"] = lambda status: "down"
          try:
              r = capture(ns["test_ok_is_up"])
          finally:
              ns["label_for"] = real
          return (r.error is not None and r.error["name"] == "AssertionError") or "It still passes with a label_for that always says down"` },
        { name: "test_server_error_is_down fails when 500 counts as up", check: R`
          if not callable(ns.get("test_server_error_is_down")):
              return "There is no test_server_error_is_down"
          real = ns["label_for"]
          ns["label_for"] = lambda status: "down" if status > 500 else "up"
          try:
              r = capture(ns["test_server_error_is_down"])
          finally:
              ns["label_for"] = real
          return (r.error is not None and r.error["name"] == "AssertionError") or "It still passes when label_for(500) is up. Test exactly 500"` }
      ],
      hints: [
        "A test is a function with one `assert`: `def test_ok_is_up():` and under it `assert label_for(200) == \"up\"`.",
        "The second: `def test_server_error_is_down():` with `assert label_for(500) == \"down\"`. Then, at the left edge: `test_ok_is_up()`, `test_server_error_is_down()` and the `print`."
      ],
      solution: L(
        'def label_for(status):',
        '    if status >= 500:',
        '        return "down"',
        '    return "up"',
        '',
        '',
        'def test_ok_is_up():',
        '    assert label_for(200) == "up"',
        '',
        '',
        'def test_server_error_is_down():',
        '    assert label_for(500) == "down"',
        '',
        '',
        'test_ok_is_up()',
        'test_server_error_is_down()',
        'print("2 tests passed")'
      ),
      wrong: [
        { label: "tests are never called", code: L('def label_for(status):', '    if status >= 500:', '        return "down"', '    return "up"', '', 'def test_ok_is_up():', '    assert label_for(200) == "up"', '', 'def test_server_error_is_down():', '    assert label_for(500) == "down"', '', 'print("2 tests passed")') },
        { label: "tests print, no assert", code: L('def label_for(status):', '    if status >= 500:', '        return "down"', '    return "up"', '', 'def test_ok_is_up():', '    label_for(200) == "up"', '', 'def test_server_error_is_down():', '    label_for(500) == "down"', '', 'test_ok_is_up()', 'test_server_error_is_down()', 'print("2 tests passed")') },
        { label: "tests 503, not the edge", code: L('def label_for(status):', '    if status >= 500:', '        return "down"', '    return "up"', '', 'def test_ok_is_up():', '    assert label_for(200) == "up"', '', 'def test_server_error_is_down():', '    assert label_for(503) == "down"', '', 'test_ok_is_up()', 'test_server_error_is_down()', 'print("2 tests passed")') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('def add_one(n):', '    return n + 2', '', '', 'def test_add_one():', '    assert add_one(1) == 2, "add_one(1) should be 2"', '', '', 'print("start")', 'test_add_one()', 'print("passed")'),
        options: ["start\npassed", "start, then an AssertionError", "start\nadd_one(1) should be 2\npassed", "passed"],
        answer: 1,
        verify: { logs: ["start"], errorName: "AssertionError" },
        explain: "`add_one(1)` gives 3, not 2. The assert fails, and the traceback names `test_add_one`, so you know what broke."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('def test_text_is_refused():', '    try:', '        int("abc")', '    except ValueError:', '        return', '    assert False, "expected a ValueError"', '', '', 'test_text_is_refused()', 'print("passed")'),
        options: ["passed", "An AssertionError", "A ValueError", "expected a ValueError\npassed"],
        answer: 0,
        explain: "`int(\"abc\")` raises the expected `ValueError`. The handler returns, so the test ends without reaching `assert False`."
      },
      {
        q: "Which test can never fail?",
        options: ["`assert total([1, 2]) == total([1, 2])`", "`assert total([1, 2]) == 3`", "`assert total([]) == 0`", "`assert total([5]) == 5`"],
        answer: 0,
        explain: "It compares the function with itself. Whatever `total` returns, both sides match. The expected value must be written by hand."
      },
      {
        q: "You ask AI to write tests for a function. Which three kinds of case should you ask for?",
        options: ["A normal case, an edge case, and an error case", "Three normal cases", "Only cases that pass right now", "One test that checks everything at once"],
        answer: 0,
        explain: "Normal input shows it works. The edge is where mistakes hide. The error case shows bad input is refused."
      }
    ],
    keyIdeas: [
      "A test is a `test_` function: set up, call, `assert`. One behavior per test.",
      "The expected value comes from you, never from the code under test.",
      "A test must be able to fail. Break the code once and watch it fail."
    ]
  });
})();
