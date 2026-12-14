/* Unit 2: Data
   Authoring notes: see the top of unit1.js. In short:
   - Code samples use L(...), one string per line of Python. Lines that mix both kinds of
     quotes are written with backticks.
   - Checks are Python in R`...`. Return True to pass, or a string that says what's wrong.
   - Don't name lesson variables logs, out, entries, errors, src, ns or re.
*/
(function () {
  const L = JSC.lines;
  const R = String.raw;
  const add = JSC.course.addLesson;

  const NO_ERRORS = { name: "No errors", check: R`return not errors or "There's still an error: " + errors[0]["name"] + ": " + errors[0]["message"]` };

  const THREE_RESULTS = [
    'results = [',
    '    {"site": "shop.example.test", "status": 200},',
    '    {"site": "blog.example.test", "status": 404},',
    '    {"site": "docs.example.test", "status": 500},',
    ']'
  ];

  /* ===================================================================== 2.1 */
  add({
    id: "2.1",
    title: "Lists",
    building: "The checker stops checking one site. It gets a list of sites.",
    idea: {
      text: L(
        "A [[list]] holds values in order, inside `[ ]`, with commas between.",
        "",
        "Each value has a position, called its [[index]]. Counting starts at **0**. `sites[0]` is the first item. `sites[-1]` is the last.",
        "",
        "A list is [[mutable]]: you can change it after you make it. `.append(x)` adds `x` to the end of **that same list**."
      ),
      example: L(
        'sites = ["shop.example.test", "blog.example.test", "docs.example.test"]',
        '',
        'print(len(sites))',
        'print(sites[0])',
        'print(sites[-1])',
        '',
        'sites.append("api.example.test")',
        'print(sites)',
        'print("blog.example.test" in sites)',
        'print(sites[:2])'
      ),
      after: L(
        "- `len(sites)` counts the items.",
        "- `x in sites` asks *is it in there?* and gives a `bool`.",
        "- `sites[:2]` is a [[slice]]: a new list with the first 2 items.",
        "- Ask for a position that doesn't exist and you get an [[IndexError]]."
      )
    },
    tryIt: {
      prompt: L(
        "- Add `print(sites[10])` at the end. Read the last line of the traceback.",
        '- Remove a site: `sites.remove("blog.example.test")`, then print the list.',
        "- Add `sites.sort()` and print the list again."
      )
    },
    bug: {
      story: L(
        "Claude wrote a short summary of the site list. It has **two** bugs. One is loud, one is quiet.",
        "",
        "It should print:",
        "```",
        "First: shop.example.test",
        "Last: docs.example.test",
        "Total: 3",
        "```"
      ),
      code: L(
        'sites = ["shop.example.test", "blog.example.test", "docs.example.test"]',
        '',
        'print("First:", sites[1])',
        'print("Last:", sites[len(sites)])',
        'print("Total:", len(sites))'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the 3 summary lines", check: R`return logs == ["First: shop.example.test", "Last: docs.example.test", "Total: 3"] or f"Printed: {logs}"` },
        { name: "Works for a list of 2 sites", check: R`
          r = run_with(sites=["a.example.test", "b.example.test"])
          return r.logs == ["First: a.example.test", "Last: b.example.test", "Total: 2"] or f"For 2 sites it printed: {r.logs}"` }
      ],
      hints: [
        "The `IndexError` is on line 4. A list of 3 items has positions 0, 1 and 2. What is `len(sites)`?",
        "The last item is `sites[-1]`. Then look at line 3: the first item is at position `0`, not `1`."
      ],
      fix: L(
        'sites = ["shop.example.test", "blog.example.test", "docs.example.test"]',
        '',
        'print("First:", sites[0])',
        'print("Last:", sites[-1])',
        'print("Total:", len(sites))'
      ),
      explain: "Both bugs come from counting from 1. This is called an off-by-one error. `sites[len(sites)]` is always one step past the end. `sites[1]` raised no error at all: it just printed the second site. Check index numbers by hand when AI writes them."
    },
    write: {
      task: L(
        "The starter has a list of 2 sites. Write code that:",
        '1. Adds `"docs.example.test"` to the end of `sites`.',
        "2. Prints how many sites there are: `Sites: 3`",
        "3. Prints the last site: `Newest: docs.example.test`",
        '4. Prints whether `"api.example.test"` is in the list: `False`',
        "",
        "Get the count and the last site **from the list**. Don't type them."
      ),
      starter: 'sites = ["shop.example.test", "blog.example.test"]\n\n# Your code here\n',
      tests: [
        NO_ERRORS,
        { name: "`sites` has 3 items, ending with docs.example.test", check: R`
          v = ns.get("sites")
          return v == ["shop.example.test", "blog.example.test", "docs.example.test"] or f"sites is {v!r}"` },
        { name: "Prints the 3 lines", check: R`return logs == ["Sites: 3", "Newest: docs.example.test", "False"] or f"Printed: {logs}"` },
        { name: "Works when the list starts with 1 site", check: R`
          r = run_with(sites=["api.example.test"])
          return r.logs == ["Sites: 2", "Newest: docs.example.test", "True"] or f"Starting from ['api.example.test'] it printed: {r.logs}"` }
      ],
      hints: [
        '`sites.append("docs.example.test")` on a line by itself. No `=` in front.',
        '`print(f"Sites: {len(sites)}")`, `print(f"Newest: {sites[-1]}")`, `print("api.example.test" in sites)`'
      ],
      solution: L(
        'sites = ["shop.example.test", "blog.example.test"]',
        '',
        'sites.append("docs.example.test")',
        '',
        'print(f"Sites: {len(sites)}")',
        'print(f"Newest: {sites[-1]}")',
        'print("api.example.test" in sites)'
      ),
      after: "Notice `.append()` had no `=` in front. In 1.3, a string method without `=` was a bug. Lists are the opposite: `.append()` changes the list itself and gives nothing back.",
      wrong: [
        { label: "typed the count", code: L('sites = ["shop.example.test", "blog.example.test"]', 'sites.append("docs.example.test")', 'print("Sites: 3")', 'print(f"Newest: {sites[-1]}")', 'print("api.example.test" in sites)') },
        { label: "stored the result of append", code: L('sites = ["shop.example.test", "blog.example.test"]', 'sites = sites.append("docs.example.test")', 'print(f"Sites: {len(sites)}")', 'print(f"Newest: {sites[-1]}")', 'print("api.example.test" in sites)') },
        { label: "forgot to append", code: L('sites = ["shop.example.test", "blog.example.test"]', 'print(f"Sites: {len(sites)}")', 'print(f"Newest: {sites[-1]}")', 'print("api.example.test" in sites)') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('codes = [200, 404, 500]', 'print(codes[1])'),
        options: ["200", "404", "500", "An error"],
        answer: 1,
        explain: "Counting starts at 0, so index `1` is the second item."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('codes = [200, 404]', 'print(codes[0])', 'print(codes[2])'),
        options: ["200\n404", "200, then an IndexError", "Just an IndexError. Nothing prints.", "200\nNone"],
        answer: 1,
        verify: { logs: ["200"], errorName: "IndexError" },
        explain: "A list of 2 items has positions 0 and 1. Position 2 doesn't exist, and Python raises an `IndexError` instead of giving you an empty value."
      },
      {
        q: "Which line adds a value to the end of the list `codes`?",
        options: ["`codes.append(500)`", "`codes.add(500)`", "`codes[-1] = 500`", "`codes + 500`"],
        answer: 0,
        explain: "`.append()` adds one item to the end and changes the list in place. `codes[-1] = 500` would replace the last item instead of adding one."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('codes = [200, 404]', 'codes.append(500)', 'print(len(codes), codes[-1])'),
        options: ["2 404", "3 500", "3 404", "2 500"],
        answer: 1,
        explain: "After `.append(500)` the list has 3 items, and `codes[-1]` is the last one."
      }
    ],
    keyIdeas: [
      "A list is ordered values in `[ ]`. Index from 0: `sites[0]` first, `sites[-1]` last.",
      "`.append(x)` changes the list itself. `len(sites)` counts, `x in sites` searches.",
      "A position that doesn't exist is an `IndexError`. Watch for off-by-one mistakes."
    ]
  });

  /* ===================================================================== 2.2 */
  add({
    id: "2.2",
    title: "Dicts",
    building: "One check result with labels: which site, what status, how long.",
    idea: {
      text: L(
        "A [[dict]] (dictionary) holds labeled values, inside `{ }`. Each entry is a [[key]], a colon, and a value.",
        "",
        "Read a value with its key in square brackets: `result[\"status\"]`. Assign to a key to change it, or to add a new one."
      ),
      example: L(
        'result = {"site": "shop.example.test", "status": 200, "seconds": 0.42}',
        '',
        'print(result["site"])',
        'print(result["status"])',
        '',
        'result["status"] = 503      # change a value',
        'result["checked"] = True    # add a new key',
        '',
        'print(result)',
        'print(result.get("error"))',
        'print(result.get("error", "none"))',
        'print("seconds" in result)'
      ),
      after: L(
        "- A key that isn't there raises a [[KeyError]].",
        "- `.get(key)` is the safe way: a missing key gives `None` (more in 2.7) and no error.",
        "- `.get(key, default)` gives your default instead.",
        "- `key in result` checks the **keys**, not the values.",
        "- Keys are written with quotes, and there is no dot access: `result.status` is an error."
      )
    },
    tryIt: {
      prompt: L(
        '- Add `print(result["error"])` at the end. Read the last line of the traceback.',
        "- Add `print(result.status)`. Which error type is this one?",
        "- Add `print(len(result))`. What does `len()` count in a dict?"
      )
    },
    bug: {
      story: L(
        "Claude wrote a report for one result. Run it: it crashes on a key. It has **two** bugs.",
        "",
        "Not every result has a `note`. When there is none, print `none`. It should print:",
        "```",
        "Site: blog.example.test",
        "Status: 404",
        "Note: none",
        "```"
      ),
      code: L(
        'result = {"site": "blog.example.test", "status": 404, "seconds": 1.3}',
        '',
        `print(f"Site: {result['site']}")`,
        `print(f"Status: {result['status_code']}")`,
        `print(f"Note: {result['note']}")`
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the 3 report lines", check: R`return logs == ["Site: blog.example.test", "Status: 404", "Note: none"] or f"Printed: {logs}"` },
        { name: "Shows the note when there is one", check: R`
          r = run_with(result={"site": "blog.example.test", "status": 404, "seconds": 1.3, "note": "retry later"})
          return (bool(r.logs) and r.logs[-1] == "Note: retry later") or f"With a note it printed: {r.logs}"` }
      ],
      hints: [
        "The `KeyError` names the key Python couldn't find: `'status_code'`. Look at line 1. What is that key really called?",
        "Second bug: `note` is optional, so square brackets will crash when it's missing. Use `result.get('note', 'none')`."
      ],
      fix: L(
        'result = {"site": "blog.example.test", "status": 404, "seconds": 1.3}',
        '',
        `print(f"Site: {result['site']}")`,
        `print(f"Status: {result['status']}")`,
        `print(f"Note: {result.get('note', 'none')}")`
      ),
      explain: "AI often guesses key names: `status_code`, `statusCode`, `code`. The data decides, not the guess. When you see a `KeyError`, print the dict and read its real keys. Use `[\"key\"]` for keys that must be there, and `.get()` for keys that might not be."
    },
    write: {
      task: L(
        "The starter has one result. Write code that:",
        '1. Adds a key `"seconds"` with the value `0.8`.',
        '2. Changes `"status"` to `301`.',
        "3. Prints the site, status and seconds from the dict: `docs.example.test 301 0.8`",
        '4. Prints the `"error"` value, or `no error` when the key is missing.',
        "",
        "Change the dict you have. Don't make a new one."
      ),
      starter: 'result = {"site": "docs.example.test", "status": 200}\n\n# Your code here\n',
      tests: [
        NO_ERRORS,
        { name: "`result` has the new key and the new status", check: R`
          v = ns.get("result")
          return v == {"site": "docs.example.test", "status": 301, "seconds": 0.8} or f"result is {v!r}"` },
        { name: "Prints both lines", check: R`return logs == ["docs.example.test 301 0.8", "no error"] or f"Printed: {logs}"` },
        { name: "Works for a result that has an error", check: R`
          r = run_with(result={"site": "api.example.test", "status": 200, "error": "timeout"})
          return r.logs == ["api.example.test 301 0.8", "timeout"] or f"For api.example.test with error 'timeout' it printed: {r.logs}"` }
      ],
      hints: [
        'Adding and changing look the same: `result["seconds"] = 0.8` and `result["status"] = 301`.',
        'Line 3: `print(result["site"], result["status"], result["seconds"])`. Line 4: `print(result.get("error", "no error"))`.'
      ],
      solution: L(
        'result = {"site": "docs.example.test", "status": 200}',
        '',
        'result["seconds"] = 0.8',
        'result["status"] = 301',
        '',
        'print(result["site"], result["status"], result["seconds"])',
        'print(result.get("error", "no error"))'
      ),
      wrong: [
        { label: "made a new dict", code: L('result = {"site": "docs.example.test", "status": 200}', 'result = {"site": "docs.example.test", "status": 301, "seconds": 0.8}', 'print(result["site"], result["status"], result["seconds"])', 'print(result.get("error", "no error"))') },
        { label: "square brackets on a missing key", code: L('result = {"site": "docs.example.test", "status": 200}', 'result["seconds"] = 0.8', 'result["status"] = 301', 'print(result["site"], result["status"], result["seconds"])', 'print(result["error"])') },
        { label: "forgot to change the status", code: L('result = {"site": "docs.example.test", "status": 200}', 'result["seconds"] = 0.8', 'print(result["site"], result["status"], result["seconds"])', 'print(result.get("error", "no error"))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('check = {"status": 200}', 'check["status"] = 500', 'print(check["status"])'),
        options: ["200", "500", "200 500", "An error"],
        answer: 1,
        explain: "Assigning to a key that exists replaces its value."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('check = {"status": 200}', 'print(check["status"])', 'print(check["code"])'),
        options: ["200\nNone", "200, then a KeyError", "Just a KeyError. Nothing prints.", "200\n200"],
        answer: 1,
        verify: { logs: ["200"], errorName: "KeyError" },
        explain: "There is no key `\"code\"`. Square brackets on a missing key raise a `KeyError`."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('check = {"status": 200}', 'print(check.get("code", 0))'),
        options: ["200", "0", "None", "An error"],
        answer: 1,
        explain: "`.get()` with a second value returns that default when the key is missing."
      },
      {
        q: "The key `\"note\"` is in some results and not in others. Which line is safe for all of them?",
        options: ["`result.get(\"note\")`", "`result[\"note\"]`", "`result.note`", "`result(\"note\")`"],
        answer: 0,
        explain: "`.get()` never raises a `KeyError`. Square brackets do, and dot access doesn't work on dicts at all."
      }
    ],
    keyIdeas: [
      "A dict is key and value pairs in `{ }`. Read and write with `result[\"key\"]`. No dot access.",
      "A missing key with `[ ]` is a `KeyError`. `.get(key, default)` is the safe way.",
      "When AI guesses a key name, print the dict and check the real keys."
    ]
  });

  /* ===================================================================== 2.3 */
  add({
    id: "2.3",
    title: "Lists of dicts",
    building: "All the check results in one place. This is the shape almost every API and JSON file uses.",
    idea: {
      text: L(
        "Put dicts inside a list and you have a table: each dict is a row, each key is a column. Data inside data is called [[nested data]].",
        "",
        "Read it **left to right**, one step at a time: `results[1]` is the second dict. `results[1][\"site\"]` is that dict's site."
      ),
      example: L(
        ...THREE_RESULTS,
        '',
        'print(len(results))',
        'print(results[0])',
        'print(results[1]["site"])',
        'print(results[-1]["status"])',
        '',
        'results.append({"site": "api.example.test", "status": 200})',
        'print(results[3]["site"])'
      ),
      after: L(
        "The comma after the last dict is allowed. Python style keeps it, so adding a row later changes one line only.",
        "",
        "Mix up the order and Python tells you: `results[\"site\"]` asks a **list** for a key, and lists only take numbers. That's a `TypeError`."
      )
    },
    tryIt: {
      prompt: L(
        '- Add `print(results["site"])`. Read the last line of the traceback.',
        '- Change the status of the first result: `results[0]["status"] = 301`, then print `results[0]`.',
        "- Print the site of the last result with a negative index."
      )
    },
    bug: {
      story: L(
        "Claude wrote two lines to read from the results. Run it: a `TypeError` on the first one.",
        "",
        "It should print:",
        "```",
        "First site: shop.example.test",
        "Last status: 500",
        "```"
      ),
      code: L(
        ...THREE_RESULTS,
        '',
        'print("First site:", results["site"][0])',
        'print("Last status:", results[-1]["status"])'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints both lines", check: R`return logs == ["First site: shop.example.test", "Last status: 500"] or f"Printed: {logs}"` },
        { name: "Works for other results", check: R`
          r = run_with(results=[{"site": "a.example.test", "status": 301}, {"site": "b.example.test", "status": 200}])
          return r.logs == ["First site: a.example.test", "Last status: 200"] or f"For other results it printed: {r.logs}"` }
      ],
      hints: [
        "Read `results[\"site\"][0]` left to right. `results` is a **list**. Can you ask a list for `\"site\"`?",
        "First pick the row, then the column: `results[0][\"site\"]`."
      ],
      fix: L(
        ...THREE_RESULTS,
        '',
        'print("First site:", results[0]["site"])',
        'print("Last status:", results[-1]["status"])'
      ),
      explain: "`list indices must be integers` means: *you gave a list a key.* The reverse mistake, giving a dict a number, is a `KeyError`. Both mean the code and the data disagree about the shape. Print the data and read it left to right."
    },
    write: {
      task: L(
        "The starter has 2 results. Write code that:",
        '1. Adds a third result to the list: site `"docs.example.test"`, status `503`.',
        "2. Prints how many results there are: `Checked: 3`",
        "3. Prints the **last** result like this: `docs.example.test -> 503`",
        "4. Prints the **first** result the same way: `shop.example.test -> 200`",
        "",
        "Read the values from `results`. Don't type them into the print."
      ),
      starter: L(
        'results = [',
        '    {"site": "shop.example.test", "status": 200},',
        '    {"site": "blog.example.test", "status": 404},',
        ']',
        '',
        '# Your code here',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "The list has 3 results, the last is docs.example.test with 503", check: R`
          v = ns.get("results")
          return (isinstance(v, list) and len(v) == 3 and v[-1] == {"site": "docs.example.test", "status": 503}) or "The last item should be a dict with site and status"` },
        { name: "Prints the 3 lines", check: R`return logs == ["Checked: 3", "docs.example.test -> 503", "shop.example.test -> 200"] or f"Printed: {logs}"` },
        { name: "Works when the list starts with 1 result", check: R`
          r = run_with(results=[{"site": "api.example.test", "status": 404}])
          return r.logs == ["Checked: 2", "docs.example.test -> 503", "api.example.test -> 404"] or f"Starting from 1 result it printed: {r.logs}"` }
      ],
      hints: [
        'Append a whole dict: `results.append({"site": "docs.example.test", "status": 503})`',
        "Store a row in a variable to keep the print short: `last = results[-1]`, then `print(f\"{last['site']} -> {last['status']}\")`. Same for `results[0]`."
      ],
      solution: L(
        'results = [',
        '    {"site": "shop.example.test", "status": 200},',
        '    {"site": "blog.example.test", "status": 404},',
        ']',
        '',
        'results.append({"site": "docs.example.test", "status": 503})',
        '',
        'print(f"Checked: {len(results)}")',
        '',
        'last = results[-1]',
        `print(f"{last['site']} -> {last['status']}")`,
        '',
        'first = results[0]',
        `print(f"{first['site']} -> {first['status']}")`
      ),
      after: "Inside an f-string that uses double quotes, write keys with single quotes: `{last['site']}`. Mixing the two kinds keeps it readable in every Python version.",
      wrong: [
        { label: "appended a list, not a dict", code: L('results = [', '    {"site": "shop.example.test", "status": 200},', '    {"site": "blog.example.test", "status": 404},', ']', 'results.append(["docs.example.test", 503])', 'print(f"Checked: {len(results)}")', 'last = results[-1]', `print(f"{last['site']} -> {last['status']}")`, 'first = results[0]', `print(f"{first['site']} -> {first['status']}")`) },
        { label: "typed the values into the prints", code: L('results = [', '    {"site": "shop.example.test", "status": 200},', '    {"site": "blog.example.test", "status": 404},', ']', 'results.append({"site": "docs.example.test", "status": 503})', 'print("Checked: 3")', 'print("docs.example.test -> 503")', 'print("shop.example.test -> 200")') },
        { label: "index 1 for the first result", code: L('results = [', '    {"site": "shop.example.test", "status": 200},', '    {"site": "blog.example.test", "status": 404},', ']', 'results.append({"site": "docs.example.test", "status": 503})', 'print(f"Checked: {len(results)}")', 'last = results[-1]', `print(f"{last['site']} -> {last['status']}")`, 'first = results[1]', `print(f"{first['site']} -> {first['status']}")`) }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('rows = [{"n": 1}, {"n": 2}]', 'print(rows[1]["n"])'),
        options: ["1", "2", "{'n': 2}", "An error"],
        answer: 1,
        explain: "`rows[1]` is the second dict. `[\"n\"]` reads its value."
      },
      {
        q: "`results` is a list of dicts. Which line reads the status of the first result?",
        options: ["`results[0][\"status\"]`", "`results[\"status\"][0]`", "`results.status[0]`", "`results[0].status`"],
        answer: 0,
        explain: "Left to right: first the row from the list, then the key from the dict."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('rows = [{"n": 1}]', 'print(rows["n"])'),
        options: ["1", "[1]", "A TypeError", "A KeyError"],
        answer: 2,
        verify: { logs: [], errorName: "TypeError" },
        explain: "`rows` is a list. A list takes a number, not a key: `list indices must be integers`."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('rows = [{"a": 1, "b": 2}, {"a": 3, "b": 4}, {"a": 5, "b": 6}]', 'print(len(rows), len(rows[0]))'),
        options: ["3 2", "6 2", "3 6", "2 3"],
        answer: 0,
        explain: "The list has 3 dicts. The first dict has 2 keys."
      }
    ],
    keyIdeas: [
      "A list of dicts is a table: each dict a row, each key a column. JSON looks like this.",
      "Read left to right: `results[0][\"site\"]` is row first, then key.",
      "`list indices must be integers` means you gave a list a key. Print the data and check its shape."
    ]
  });

  /* ===================================================================== 2.4 */
  add({
    id: "2.4",
    title: "Loops",
    building: "The checker walks through every result and counts the failures.",
    idea: {
      text: L(
        "A [[for loop]] runs a block once for each item in a list. The name after `for` is the [[loop variable]]: it holds the current item.",
        "",
        "To count or total something, make a variable **before** the loop and change it **inside**. Use the answer **after** the loop."
      ),
      example: L(
        ...THREE_RESULTS,
        '',
        'failures = 0',
        '',
        'for result in results:',
        '    if result["status"] >= 400:',
        '        failures += 1',
        `        print(f"FAIL {result['site']}")`,
        '',
        'print(f"{failures} of {len(results)} failed")'
      ),
      after: L(
        "Other loops you will meet in AI code:",
        "- `for i in range(3):` runs with `i` as 0, 1, 2.",
        "- `for i, site in enumerate(sites):` gives the position and the item.",
        "- `for key, value in result.items():` walks through a dict.",
        "- `while condition:` repeats as long as the condition is true. If it never turns false, that's an infinite loop. The **Stop** button is for that.",
        "",
        "`break` leaves a loop early."
      )
    },
    tryIt: {
      prompt: L(
        "- Change the `404` to `200`. What does the last line say now?",
        "- Indent the last `print` by 4 spaces. How often does it run now?",
        "- At the very end, add `while True:` and under it, indented, `pass`. Press **Run**, then **Stop**."
      )
    },
    bug: {
      story: L(
        "Claude wrote a failure counter. Two of the three sites failed, but it prints `Failures: 1`.",
        "",
        "> Follow `failures` through each round of the loop. What is it at the start of round 3?"
      ),
      code: L(
        ...THREE_RESULTS,
        '',
        'for result in results:',
        '    failures = 0',
        '    if result["status"] >= 400:',
        '        failures += 1',
        '',
        'print("Failures:", failures)'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: Failures: 2", check: R`return logs == ["Failures: 2"] or f"Printed: {logs}"` },
        { name: "All sites up: Failures: 0", check: R`
          r = run_with(results=[{"site": "a.example.test", "status": 200}, {"site": "b.example.test", "status": 200}])
          return r.logs == ["Failures: 0"] or f"With no failures it printed: {r.logs}"` },
        { name: "Empty list: Failures: 0, no crash", check: R`
          r = run_with(results=[])
          return r.logs == ["Failures: 0"] or ("With an empty list: " + (r.error["name"] + ": " + r.error["message"] if r.error else f"printed {r.logs}"))` }
      ],
      hints: [
        "`failures = 0` is inside the loop, so it runs every round and wipes the count.",
        "Move `failures = 0` above the `for` line, at the left edge. It should run once, before the loop starts."
      ],
      fix: L(
        ...THREE_RESULTS,
        '',
        'failures = 0',
        '',
        'for result in results:',
        '    if result["status"] >= 400:',
        '        failures += 1',
        '',
        'print("Failures:", failures)'
      ),
      explain: "The counter was reset on every round, so only the last item counted. The fix is about **where** the line sits, not what it says. A second problem hid behind it: with an empty list the loop never runs, `failures` is never made, and the last line is a `NameError`. Always test a loop with an empty list."
    },
    write: {
      task: L(
        "The starter has 3 results. Write a loop that:",
        "1. Prints one line per result: `shop.example.test: 200`",
        "2. Counts the results with status `200` in a variable named `up_count`.",
        "",
        "After the loop, print one summary line: `Up: 1 of 3`"
      ),
      starter: L(...THREE_RESULTS, '', '# Your code here', ''),
      tests: [
        NO_ERRORS,
        { name: "Prints a line per result, then the summary", check: R`return logs == ["shop.example.test: 200", "blog.example.test: 404", "docs.example.test: 500", "Up: 1 of 3"] or f"Printed: {logs}"` },
        { name: "`up_count` is 1", check: R`return ns.get("up_count") == 1 or f"up_count is {ns.get('up_count')!r}"` },
        { name: "Works for other results", check: R`
          r = run_with(results=[{"site": "a.example.test", "status": 200}, {"site": "b.example.test", "status": 200}])
          return r.logs == ["a.example.test: 200", "b.example.test: 200", "Up: 2 of 2"] or f"For 2 healthy sites it printed: {r.logs}"` },
        { name: "Works for an empty list", check: R`
          r = run_with(results=[])
          return r.logs == ["Up: 0 of 0"] or ("With an empty list: " + (r.error["name"] + ": " + r.error["message"] if r.error else f"printed {r.logs}"))` }
      ],
      hints: [
        "Three parts: `up_count = 0` before the loop, the `for` loop, and the summary `print` after it at the left edge.",
        "Inside the loop: `print(f\"{result['site']}: {result['status']}\")`, then `if result[\"status\"] == 200:` with `up_count += 1` indented under it."
      ],
      solution: L(
        ...THREE_RESULTS,
        '',
        'up_count = 0',
        '',
        'for result in results:',
        `    print(f"{result['site']}: {result['status']}")`,
        '    if result["status"] == 200:',
        '        up_count += 1',
        '',
        'print(f"Up: {up_count} of {len(results)}")'
      ),
      wrong: [
        { label: "summary inside the loop", code: L(...THREE_RESULTS, 'up_count = 0', 'for result in results:', `    print(f"{result['site']}: {result['status']}")`, '    if result["status"] == 200:', '        up_count += 1', '    print(f"Up: {up_count} of {len(results)}")') },
        { label: "counter reset inside the loop", code: L(...THREE_RESULTS, 'for result in results:', '    up_count = 0', `    print(f"{result['site']}: {result['status']}")`, '    if result["status"] == 200:', '        up_count += 1', 'print(f"Up: {up_count} of {len(results)}")') },
        { label: "counts every result", code: L(...THREE_RESULTS, 'up_count = 0', 'for result in results:', `    print(f"{result['site']}: {result['status']}")`, '    up_count += 1', 'print(f"Up: {up_count} of {len(results)}")') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('total = 0', 'for n in [1, 2, 3]:', '    total += n', 'print(total)'),
        options: ["3", "6", "1\n3\n6", "0"],
        answer: 1,
        explain: "`total` grows each round: 1, 3, 6. The `print` is after the loop, so it runs once."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('for code in [200, 404]:', '    print(code)', 'print("done")'),
        options: ["200\n404\ndone", "200\ndone\n404\ndone", "200\n404", "done"],
        answer: 0,
        explain: "Only the indented line is in the loop. `done` is at the left edge, so it prints once, at the end."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('for i in range(3):', '    print(i)'),
        options: ["1\n2\n3", "0\n1\n2", "0\n1\n2\n3", "3"],
        answer: 1,
        explain: "`range(3)` gives 3 numbers, starting at 0: 0, 1, 2."
      },
      {
        q: "A counter is set to 0 **inside** a `for` loop. What happens?",
        options: ["It is wiped every round, so only the last item can count", "Nothing: Python moves it out of the loop for you", "A `SyntaxError`", "The loop runs only once"],
        answer: 0,
        explain: "Every line in the block runs every round. Set starting values before the loop."
      }
    ],
    keyIdeas: [
      "`for item in items:` runs the block once per item. The loop variable holds the current one.",
      "Start a counter before the loop, change it inside, read it after.",
      "Check which lines are inside the loop, and test with an empty list."
    ]
  });

  /* ===================================================================== 2.5 */
  add({
    id: "2.5",
    title: "Comprehensions",
    building: "One line that pulls the failing sites out of the results.",
    idea: {
      text: L(
        "A [[list comprehension]] builds a new list from an old one, in one line:",
        "",
        "```",
        "[ what to keep   for item in items   if condition ]",
        "```",
        "",
        "Read it from the middle: **for** each item, **if** the condition is true, keep the part at the **front**. The `if` is optional.",
        "",
        "AI writes these everywhere. You need to read them more than write them."
      ),
      example: L(
        ...THREE_RESULTS,
        '',
        'sites = [r["site"] for r in results]',
        'failed = [r["site"] for r in results if r["status"] >= 400]',
        '',
        'print(sites)',
        'print(failed)',
        'print(len(failed))'
      ),
      after: L(
        "The `failed` line is short for this loop:",
        "```",
        "failed = []",
        "for r in results:",
        "    if r[\"status\"] >= 400:",
        "        failed.append(r[\"site\"])",
        "```",
        "Same result. The original list is not changed.",
        "",
        "When a comprehension is too dense to read, ask AI to rewrite it as a plain loop. That's a fair request, not a beginner one."
      )
    },
    tryIt: {
      prompt: L(
        '- Change `>= 400` to `== 200`. Rename `failed` if you like.',
        '- Make a list of all the status codes: `codes = [r["status"] for r in results]`, and print it.',
        "- Print `results` at the end. Did the comprehensions change it?"
      )
    },
    bug: {
      story: L(
        "Claude wrote a comprehension to list the failed sites. Run it: you get `True` and `False` instead of site names, and the count is wrong.",
        "",
        "It should print `['blog.example.test', 'docs.example.test']` and `Failed: 2`.",
        "",
        "> Which part of the comprehension is at the front? That's what gets kept."
      ),
      code: L(
        ...THREE_RESULTS,
        '',
        'failed = [r["status"] >= 400 for r in results]',
        '',
        'print(failed)',
        'print("Failed:", len(failed))'
      ),
      tests: [
        NO_ERRORS,
        { name: "`failed` holds the two failing site names", check: R`
          v = ns.get("failed")
          return v == ["blog.example.test", "docs.example.test"] or f"failed is {v!r}"` },
        { name: "Prints the list and Failed: 2", check: R`return logs == ["['blog.example.test', 'docs.example.test']", "Failed: 2"] or f"Printed: {logs}"` },
        { name: "Works for other results", check: R`
          r = run_with(results=[{"site": "a.example.test", "status": 200}, {"site": "b.example.test", "status": 503}])
          return r.logs == ["['b.example.test']", "Failed: 1"] or f"For one failure it printed: {r.logs}"` }
      ],
      hints: [
        "The test `r[\"status\"] >= 400` sits at the front, so the list keeps the answer to the test: `True` or `False`. One per result.",
        "Move the test to the end, after `if`. Put what you want to keep at the front: `[r[\"site\"] for r in results if r[\"status\"] >= 400]`."
      ],
      fix: L(
        ...THREE_RESULTS,
        '',
        'failed = [r["site"] for r in results if r["status"] >= 400]',
        '',
        'print(failed)',
        'print("Failed:", len(failed))'
      ),
      explain: "A condition at the **front** is kept as a value, so nothing is filtered and the list is as long as the original. A condition after **if** filters. The giveaway was the count: 3 results in, 3 out. A filter that never shrinks the list isn't filtering."
    },
    write: {
      task: L(
        "The starter has 3 results with a response time. Use two list comprehensions:",
        "1. `times`: a list of all the `seconds` values.",
        "2. `slow`: a list of the **site names** where `seconds` is more than 2.",
        "",
        "Then print `slow`, and print the slowest time with `max(times)`.",
        "",
        "`max()` gives the biggest value in a list."
      ),
      starter: L(
        'results = [',
        '    {"site": "shop.example.test", "seconds": 0.4},',
        '    {"site": "blog.example.test", "seconds": 3.1},',
        '    {"site": "docs.example.test", "seconds": 2.6},',
        ']',
        '',
        '# Your code here',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "`times` is [0.4, 3.1, 2.6]", check: R`return ns.get("times") == [0.4, 3.1, 2.6] or f"times is {ns.get('times')!r}"` },
        { name: "`slow` is the two slow site names", check: R`return ns.get("slow") == ["blog.example.test", "docs.example.test"] or f"slow is {ns.get('slow')!r}"` },
        { name: "Prints the slow list, then 3.1", check: R`return logs == ["['blog.example.test', 'docs.example.test']", "3.1"] or f"Printed: {logs}"` },
        { name: "Uses two list comprehensions", check: R`
          import ast
          count = sum(isinstance(node, ast.ListComp) for node in ast.walk(ast.parse(src)))
          return count >= 2 or f"Found {count} list comprehension(s), expected 2"` },
        { name: "Works for other results (exactly 2 seconds is not slow)", check: R`
          r = run_with(results=[{"site": "a.example.test", "seconds": 2}, {"site": "b.example.test", "seconds": 5}])
          return r.logs == ["['b.example.test']", "5"] or f"For 2s and 5s it printed: {r.logs}"` }
      ],
      hints: [
        "`times` has no `if` part: `times = [r[\"seconds\"] for r in results]`",
        "`slow = [r[\"site\"] for r in results if r[\"seconds\"] > 2]`. Then `print(slow)` and `print(max(times))`."
      ],
      solution: L(
        'results = [',
        '    {"site": "shop.example.test", "seconds": 0.4},',
        '    {"site": "blog.example.test", "seconds": 3.1},',
        '    {"site": "docs.example.test", "seconds": 2.6},',
        ']',
        '',
        'times = [r["seconds"] for r in results]',
        'slow = [r["site"] for r in results if r["seconds"] > 2]',
        '',
        'print(slow)',
        'print(max(times))'
      ),
      wrong: [
        { label: "typed the lists", code: L('results = [', '    {"site": "shop.example.test", "seconds": 0.4},', '    {"site": "blog.example.test", "seconds": 3.1},', '    {"site": "docs.example.test", "seconds": 2.6},', ']', 'times = [0.4, 3.1, 2.6]', 'slow = ["blog.example.test", "docs.example.test"]', 'print(slow)', 'print(max(times))') },
        { label: ">= instead of >", code: L('results = [', '    {"site": "shop.example.test", "seconds": 0.4},', '    {"site": "blog.example.test", "seconds": 3.1},', '    {"site": "docs.example.test", "seconds": 2.6},', ']', 'times = [r["seconds"] for r in results]', 'slow = [r["site"] for r in results if r["seconds"] >= 2]', 'print(slow)', 'print(max(times))') },
        { label: "keeps whole dicts, not site names", code: L('results = [', '    {"site": "shop.example.test", "seconds": 0.4},', '    {"site": "blog.example.test", "seconds": 3.1},', '    {"site": "docs.example.test", "seconds": 2.6},', ']', 'times = [r["seconds"] for r in results]', 'slow = [r for r in results if r["seconds"] > 2]', 'print(slow)', 'print(max(times))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('nums = [1, 2, 3, 4]', 'print([n * 2 for n in nums if n > 2])'),
        options: ["[2, 4, 6, 8]", "[6, 8]", "[3, 4]", "[False, False, True, True]"],
        answer: 1,
        explain: "The `if` keeps 3 and 4. The front part doubles them."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('codes = [200, 404]', 'print([c >= 400 for c in codes])'),
        options: ["[404]", "[False, True]", "[200, 404]", "[True]"],
        answer: 1,
        explain: "There is no `if`. The comparison is the front part, so the list keeps its answer for every item."
      },
      {
        q: "In `[r[\"site\"] for r in results if r[\"status\"] == 200]`, which part decides **which** items are kept?",
        options: ["`if r[\"status\"] == 200`", "`r[\"site\"]`", "`for r in results`", "The square brackets"],
        answer: 0,
        explain: "The `if` at the end filters. The front part decides what each kept item looks like."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('nums = [1, 2]', 'doubled = [n * 2 for n in nums]', 'print(nums, doubled)'),
        options: ["[2, 4] [2, 4]", "[1, 2] [2, 4]", "[1, 2] [1, 2]", "[1, 2, 2, 4]"],
        answer: 1,
        explain: "A comprehension builds a **new** list. The original is untouched."
      }
    ],
    keyIdeas: [
      "`[front for item in items if condition]` builds a new list. Read it from the middle.",
      "The `if` at the end filters. The front decides what is kept. A test at the front gives `True`/`False`.",
      "It's a loop with `.append()` in one line. Too dense? Ask for the loop."
    ]
  });

  /* ===================================================================== 2.6 */
  add({
    id: "2.6",
    title: "Copy vs change",
    building: "The checker sorts the sites for a report, without scrambling the original list.",
    idea: {
      text: L(
        "A variable doesn't hold a list. It holds a [[reference]]: an arrow pointing at the list.",
        "",
        "`b = a` copies the **arrow**, not the list. Now two names point at one list. Change it through either name and both see it.",
        "",
        "To get a second, separate list, ask for one: `a.copy()`. This is called a [[shallow copy]]."
      ),
      example: L(
        'sites = ["shop.example.test", "blog.example.test"]',
        '',
        'same_list = sites           # a second name for the SAME list',
        'real_copy = sites.copy()    # a new, separate list',
        '',
        'same_list.append("docs.example.test")',
        '',
        'print(sites)',
        'print(real_copy)',
        'print(sorted(sites))',
        'print(sites)'
      ),
      after: L(
        "Two kinds of tools, and you have to know which is which:",
        "- **Change in place, give back nothing**: `.append()`, `.sort()`, `.remove()`, `.reverse()`.",
        "- **Leave it alone, give back a new one**: `sorted(x)`, `x.copy()`, slices, comprehensions.",
        "",
        "Dicts work the same way: `b = a` is one dict with two names. `a.copy()` is a new dict."
      )
    },
    tryIt: {
      prompt: L(
        '- Add `real_copy.append("api.example.test")` and print `sites` again. Did it change?',
        "- Add `print(same_list is sites)` and `print(real_copy is sites)`. `is` asks: *same object?*",
        "- Add `print(sites.sort())`. What does `.sort()` give back?"
      )
    },
    bug: {
      story: L(
        "Claude wrote code to find the first site in A to Z order, and keep the original order for later. Run it: a `TypeError` about `NoneType`.",
        "",
        "It should print:",
        "```",
        "First in A-Z order: blog.example.test",
        "First added: shop.example.test",
        "```"
      ),
      code: L(
        'sites = ["shop.example.test", "blog.example.test", "docs.example.test"]',
        '',
        'ordered = sites.sort()',
        '',
        'print("First in A-Z order:", ordered[0])',
        'print("First added:", sites[0])'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints both lines", check: R`return logs == ["First in A-Z order: blog.example.test", "First added: shop.example.test"] or f"Printed: {logs}"` },
        { name: "`sites` keeps its original order", check: R`return ns.get("sites") == ["shop.example.test", "blog.example.test", "docs.example.test"] or f"sites is now {ns.get('sites')!r}"` },
        { name: "Works for other sites", check: R`
          r = run_with(sites=["z.example.test", "a.example.test", "m.example.test"])
          return r.logs == ["First in A-Z order: a.example.test", "First added: z.example.test"] or f"For z, a, m it printed: {r.logs}"` }
      ],
      hints: [
        "`.sort()` changes `sites` in place and gives back `None`. So `ordered` is `None`, and `None[0]` is the `TypeError`.",
        "Use the tool that gives back a new list and leaves the original alone: `ordered = sorted(sites)`."
      ],
      fix: L(
        'sites = ["shop.example.test", "blog.example.test", "docs.example.test"]',
        '',
        'ordered = sorted(sites)',
        '',
        'print("First in A-Z order:", ordered[0])',
        'print("First added:", sites[0])'
      ),
      explain: "`x = something.sort()` is always a bug: `x` is `None`. And `.sort()` did a second thing quietly: it reordered `sites`, so `First added` would have been wrong too. `'NoneType' object is not subscriptable` means *you used `[ ]` on `None`*. Look for a method that changes in place and returns nothing."
    },
    write: {
      task: L(
        "The starter has the checker's default settings. One site needs a longer timeout. Write code that:",
        "1. Makes `shop_settings`: a **copy** of `defaults`.",
        '2. Changes `"timeout"` to `30` in `shop_settings` only.',
        "3. Prints `defaults`, then prints `shop_settings`.",
        "",
        "`defaults` must still say 5 at the end."
      ),
      starter: 'defaults = {"timeout": 5, "retries": 2}\n\n# Your code here\n',
      tests: [
        NO_ERRORS,
        { name: "`defaults` is unchanged", check: R`return ns.get("defaults") == {"timeout": 5, "retries": 2} or f"defaults is now {ns.get('defaults')!r}"` },
        { name: "`shop_settings` has timeout 30 and retries 2", check: R`return ns.get("shop_settings") == {"timeout": 30, "retries": 2} or f"shop_settings is {ns.get('shop_settings')!r}"` },
        { name: "They are two separate dicts", check: R`return ("shop_settings" in ns and ns["shop_settings"] is not ns.get("defaults")) or "shop_settings and defaults are the same dict with two names"` },
        { name: "Prints defaults, then shop_settings", check: R`return logs == ["{'timeout': 5, 'retries': 2}", "{'timeout': 30, 'retries': 2}"] or f"Printed: {logs}"` },
        { name: "Copies whatever is in defaults", check: R`
          r = run_with(defaults={"timeout": 1, "retries": 9, "verbose": True})
          return r.ns.get("shop_settings") == {"timeout": 30, "retries": 9, "verbose": True} or f"With other defaults, shop_settings is {r.ns.get('shop_settings')!r}"` }
      ],
      hints: [
        "`shop_settings = defaults` only makes a second name. Ask for a copy: `defaults.copy()`.",
        '`shop_settings = defaults.copy()`, then `shop_settings["timeout"] = 30`, then the two prints.'
      ],
      solution: L(
        'defaults = {"timeout": 5, "retries": 2}',
        '',
        'shop_settings = defaults.copy()',
        'shop_settings["timeout"] = 30',
        '',
        'print(defaults)',
        'print(shop_settings)'
      ),
      after: "Shared settings that one part of a program quietly changes for everyone is a classic bug. When AI code takes a dict or list and then changes it, ask: *whose data is this, and did they expect it to change?*",
      wrong: [
        { label: "second name, not a copy", code: L('defaults = {"timeout": 5, "retries": 2}', 'shop_settings = defaults', 'shop_settings["timeout"] = 30', 'print(defaults)', 'print(shop_settings)') },
        { label: "typed a new dict", code: L('defaults = {"timeout": 5, "retries": 2}', 'shop_settings = {"timeout": 30, "retries": 2}', 'print(defaults)', 'print(shop_settings)') },
        { label: "copied, then forgot the change", code: L('defaults = {"timeout": 5, "retries": 2}', 'shop_settings = defaults.copy()', 'print(defaults)', 'print(shop_settings)') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('a = [1, 2]', 'b = a', 'b.append(3)', 'print(a)'),
        options: ["[1, 2]", "[1, 2, 3]", "[3]", "An error"],
        answer: 1,
        explain: "`b = a` makes a second name for the same list. Appending through `b` changes the list `a` points at too."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('a = [1, 2]', 'b = a.copy()', 'b.append(3)', 'print(a)'),
        options: ["[1, 2]", "[1, 2, 3]", "[3]", "An error"],
        answer: 0,
        explain: "`.copy()` makes a separate list. Changing `b` leaves `a` alone."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('nums = [3, 1, 2]', 'answer = nums.sort()', 'print(answer)'),
        options: ["[1, 2, 3]", "[3, 1, 2]", "None", "An error"],
        answer: 2,
        explain: "`.sort()` sorts `nums` in place and returns `None`. Use `sorted(nums)` to get a new sorted list."
      },
      {
        q: "Which line gives you a sorted list and leaves `nums` in its original order?",
        options: ["`ordered = sorted(nums)`", "`ordered = nums.sort()`", "`ordered = nums`, then `ordered.sort()`", "`nums.sort()`"],
        answer: 0,
        explain: "`sorted()` returns a new list. The third option sorts the one shared list through its second name."
      }
    ],
    keyIdeas: [
      "`b = a` is a second name for the same list or dict. `a.copy()` makes a separate one.",
      "`.sort()` and `.append()` change in place and return `None`. `sorted()` returns a new list.",
      "`x = items.sort()` is always a bug: `x` is `None`. Plain `=` never copies a list or dict."
    ]
  });

  /* ===================================================================== 2.7 */
  add({
    id: "2.7",
    title: "None",
    building: "A site that timed out has no status at all. The checker handles 'no value' without crashing.",
    idea: {
      text: L(
        "[[None]] is Python's value for *nothing here*. It is not `0`, not `\"\"`, and not `False`. It is its own thing.",
        "",
        "Where it comes from: `.get()` on a missing key, a method like `.sort()` that returns nothing, and `null` in JSON.",
        "",
        "Test for it with `is None` or `is not None`."
      ),
      example: L(
        'results = [',
        '    {"site": "shop.example.test", "status": 200},',
        '    {"site": "blog.example.test", "status": None},   # timed out: no answer',
        '    {"site": "docs.example.test", "status": 500},',
        ']',
        '',
        'for result in results:',
        '    status = result["status"]',
        '    if status is None:',
        `        print(f"{result['site']}: no response")`,
        '    elif status >= 400:',
        `        print(f"{result['site']}: failed with {status}")`,
        '    else:',
        `        print(f"{result['site']}: ok")`
      ),
      after: L(
        "The `is None` branch comes **first**. If `None` reaches `status >= 400`, Python raises a `TypeError`: it can't compare nothing with a number.",
        "",
        "Write `is None`, not `== None`. Both usually work, but `is` is the Python way and can't be fooled.",
        "",
        "Most `NoneType` errors mean the same thing: *a value you expected is missing.* The fix is rarely on the line that crashed. Find where the `None` came from."
      )
    },
    tryIt: {
      prompt: L(
        "- Move the `is None` branch below the `>= 400` branch (change `if`/`elif` to match). Run and read the error.",
        "- Put it back. Change the `None` to `0`. Which branch runs for that site?",
        "- Add `print(type(None))` at the end."
      )
    },
    bug: {
      story: L(
        "Claude wrote a failure counter. One site timed out, so its status is `None`. Run it: a `TypeError`.",
        "",
        "A site with no response **counts as a failure**. It should print `Failures: 2`."
      ),
      code: L(
        'results = [',
        '    {"site": "shop.example.test", "status": 200},',
        '    {"site": "blog.example.test", "status": None},',
        '    {"site": "docs.example.test", "status": 500},',
        ']',
        '',
        'failures = 0',
        '',
        'for result in results:',
        '    if result["status"] >= 400:',
        '        failures += 1',
        '',
        'print("Failures:", failures)'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: Failures: 2", check: R`return logs == ["Failures: 2"] or f"Printed: {logs}"` },
        { name: "Two timeouts and one healthy site: Failures: 2", check: R`
          r = run_with(results=[{"site": "a.example.test", "status": None}, {"site": "b.example.test", "status": None}, {"site": "c.example.test", "status": 200}])
          return r.logs == ["Failures: 2"] or ("With two timeouts: " + (r.error["name"] + ": " + r.error["message"] if r.error else f"printed {r.logs}"))` },
        { name: "All healthy: Failures: 0", check: R`
          r = run_with(results=[{"site": "a.example.test", "status": 200}, {"site": "b.example.test", "status": 301}])
          return r.logs == ["Failures: 0"] or f"With no failures it printed: {r.logs}"` }
      ],
      hints: [
        "`None >= 400` can't be answered. Check for `None` before the comparison.",
        "`if result[\"status\"] is None or result[\"status\"] >= 400:`. The `is None` test must come first in that line."
      ],
      fix: L(
        'results = [',
        '    {"site": "shop.example.test", "status": 200},',
        '    {"site": "blog.example.test", "status": None},',
        '    {"site": "docs.example.test", "status": 500},',
        ']',
        '',
        'failures = 0',
        '',
        'for result in results:',
        '    status = result["status"]',
        '    if status is None or status >= 400:',
        '        failures += 1',
        '',
        'print("Failures:", failures)'
      ),
      explain: "The code was fine for the data Claude imagined. Real data has gaps. Order inside the line matters too: `or` stops at the first true part, so `status is None or status >= 400` never reaches the comparison for `None`. Swap the two halves and it crashes again. That stopping early is called short-circuit evaluation."
    },
    write: {
      task: L(
        "The starter has one result. Its `seconds` can be a number, or `None` when the site never answered. Write code that:",
        "- prints `docs.example.test: no timing` when `seconds` is `None`",
        "- otherwise prints the time with 2 decimals, like `docs.example.test: 1.50s`",
        "",
        "Careful: a time of `0` is a real time. It should print `0.00s`."
      ),
      starter: 'result = {"site": "docs.example.test", "seconds": None}\n\n# Your code here\n',
      tests: [
        NO_ERRORS,
        { name: "None: no timing", check: R`
          r = run_with(result={"site": "docs.example.test", "seconds": None})
          return r.logs == ["docs.example.test: no timing"] or f"For None it printed: {r.logs}"` },
        { name: "1.5 seconds: 1.50s", check: R`
          r = run_with(result={"site": "docs.example.test", "seconds": 1.5})
          return r.logs == ["docs.example.test: 1.50s"] or ("For 1.5: " + (r.error["name"] + ": " + r.error["message"] if r.error else f"printed {r.logs}"))` },
        { name: "0 seconds is a real time: 0.00s", check: R`
          r = run_with(result={"site": "docs.example.test", "seconds": 0})
          return r.logs == ["docs.example.test: 0.00s"] or f"For 0 it printed: {r.logs}"` },
        { name: "Uses the site name from the dict", check: R`
          r = run_with(result={"site": "api.example.test", "seconds": None})
          return r.logs == ["api.example.test: no timing"] or f"For api.example.test it printed: {r.logs}"` }
      ],
      hints: [
        "Two branches: `if result[\"seconds\"] is None:` and `else:`.",
        "Don't write `if not seconds:`. That is also true for `0`. In the `else`: `print(f\"{result['site']}: {result['seconds']:.2f}s\")`."
      ],
      solution: L(
        'result = {"site": "docs.example.test", "seconds": None}',
        '',
        'seconds = result["seconds"]',
        '',
        'if seconds is None:',
        `    print(f"{result['site']}: no timing")`,
        'else:',
        `    print(f"{result['site']}: {seconds:.2f}s")`
      ),
      after: "`if not seconds:` is the shortcut AI reaches for. It treats `None`, `0`, `\"\"` and an empty list all as *missing*. When `0` or empty text is a real value, only `is None` is correct.",
      wrong: [
        { label: "if not seconds (0 counts as missing)", code: L('result = {"site": "docs.example.test", "seconds": None}', 'seconds = result["seconds"]', 'if not seconds:', `    print(f"{result['site']}: no timing")`, 'else:', `    print(f"{result['site']}: {seconds:.2f}s")`) },
        { label: "no None check", code: L('result = {"site": "docs.example.test", "seconds": None}', 'seconds = result["seconds"]', `print(f"{result['site']}: {seconds:.2f}s")`) },
        { label: "compares with the text \"None\"", code: L('result = {"site": "docs.example.test", "seconds": None}', 'seconds = result["seconds"]', 'if seconds == "None":', `    print(f"{result['site']}: no timing")`, 'else:', `    print(f"{result['site']}: {seconds:.2f}s")`) }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('seconds = 0', '', 'if not seconds:', '    print("missing")', 'else:', '    print("have a time")'),
        options: ["missing", "have a time", "Nothing", "An error"],
        answer: 0,
        explain: "`0` is falsy, so `not seconds` is true. The code calls a real time of 0 *missing*. `if seconds is None:` would get it right."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('status = None', 'print(status is None, status == 0)'),
        options: ["True True", "True False", "False False", "An error"],
        answer: 1,
        explain: "`None` is `None`. It is not equal to `0`, `False` or empty text."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('status = None', 'print("checking")', 'print(status + 1)'),
        options: ["checking\n1", "checking, then a TypeError", "checking\nNone", "Just a TypeError. Nothing prints."],
        answer: 1,
        verify: { logs: ["checking"], errorName: "TypeError" },
        explain: "You can't do math with `None`. The message names `NoneType`: that's your clue that a value is missing."
      },
      {
        q: "A traceback ends with `'NoneType' object is not subscriptable`. What does it mean?",
        options: ["You used `[ ]` on a value that is `None`", "A list is empty", "A key is spelled wrong", "A number is too big"],
        answer: 0,
        explain: "Something you expected to be a list or dict is `None`. Go back and find where that `None` came from: a `.get()`, a `.sort()`, or missing data."
      }
    ],
    keyIdeas: [
      "`None` means *no value*. It comes from `.get()`, from methods that return nothing, and from JSON `null`.",
      "Test with `is None`, and test it **before** you compare or do math.",
      "`if not x:` is also true for `0` and `\"\"`. When those are real values, use `is None`."
    ]
  });
})();
