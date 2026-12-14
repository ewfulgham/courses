/* Unit 6: APIs
   Authoring notes: see the top of unit1.js. In short:
   - Code samples use L(...), one string per line of Python. Lines that mix both kinds of
     quotes are written with backticks.
   - Checks are Python in R`...`. Return True to pass, or a string that says what's wrong.
   - `import requests` gives the course's stand-in (fake_requests.py). It never touches the
     network: it answers from a fixed list of example.test addresses. A check can read
     requests._calls to see what was sent (method, url, params, headers, json, timeout).
   - The harness sets the environment variable CHECKER_TOKEN for every run.
   - Don't name lesson variables logs, out, entries, errors, src, ns or re.
   - No comparisons with other programming languages anywhere in this course.
*/
(function () {
  const L = JSC.lines;
  const R = String.raw;
  const add = JSC.course.addLesson;

  const NO_ERRORS = { name: "No errors", check: R`return not errors or "There's still an error: " + errors[0]["name"] + ": " + errors[0]["message"]` };

  /* ===================================================================== 6.1 */
  add({
    id: "6.1",
    title: "HTTP requests",
    building: "The checker asks a site for its page, and looks at what comes back.",
    idea: {
      text: L(
        "[[HTTP]] is how programs talk over the web. One side sends a [[request]]. The other sends back a [[response]].",
        "",
        "`requests.get(url)` sends a `GET` request: *give me what is at this address*. It returns a response object:",
        "- `response.status_code`: a number that says how it went. `200` means OK.",
        "- `response.ok`: `True` when the status is below 400.",
        "- `response.text`: the body, as a string."
      ),
      example: L(
        'import requests',
        '',
        'response = requests.get("https://shop.example.test/", timeout=5)',
        '',
        'print(response)',
        'print(response.status_code)',
        'print(response.ok)',
        'print(response.text)'
      ),
      after: L(
        "`requests` is not part of Python. It is a library other people wrote, and real projects install it (Unit 8).",
        "",
        "> **In this course, `requests` is a stand-in.** It answers from a fixed list and nothing leaves your computer. The code you write is the same as with the real one.",
        "",
        "Addresses it knows:",
        "- `https://shop.example.test/` answers 200",
        "- `https://blog.example.test/` answers 404",
        "- `https://docs.example.test/` answers 500",
        "- `https://api.example.test/...` is a small [[API]]: addresses made for programs, not people",
        "",
        "A 404 is **not** an error in Python. `requests.get` returns normally, and the bad news is in `status_code`."
      )
    },
    tryIt: {
      prompt: L(
        '- Change the address to `"https://blog.example.test/"`. Which lines change? Is there a traceback?',
        '- Try `"https://docs.example.test/"`.',
        "- Add `print(type(response.status_code))`. Remember the answer for the next step."
      )
    },
    bug: {
      story: L(
        "Claude wrote a loop that says which sites are up. Run it: both show as down, and the shop is fine.",
        "",
        "It should print:",
        "```",
        "https://shop.example.test/ is up",
        "https://blog.example.test/ is down",
        "```"
      ),
      code: L(
        'import requests',
        '',
        'urls = ["https://shop.example.test/", "https://blog.example.test/"]',
        '',
        'for url in urls:',
        '    response = requests.get(url, timeout=5)',
        '    if response.status_code == "200":',
        '        print(url, "is up")',
        '    else:',
        '        print(url, "is down")'
      ),
      tests: [
        NO_ERRORS,
        { name: "The shop is up, the blog is down", check: R`return logs == ["https://shop.example.test/ is up", "https://blog.example.test/ is down"] or f"Printed: {logs}"` },
        { name: "Works for other sites", check: R`
          r = run_with(urls=["https://docs.example.test/", "https://shop.example.test/"])
          return r.logs == ["https://docs.example.test/ is down", "https://shop.example.test/ is up"] or f"For docs and shop it printed: {r.logs}"` }
      ],
      hints: [
        "`status_code` is a whole number. What is it compared with?",
        "`200 == \"200\"` is `False`: a number never equals text. Remove the quotes: `== 200`."
      ],
      fix: L(
        'import requests',
        '',
        'urls = ["https://shop.example.test/", "https://blog.example.test/"]',
        '',
        'for url in urls:',
        '    response = requests.get(url, timeout=5)',
        '    if response.status_code == 200:',
        '        print(url, "is up")',
        '    else:',
        '        print(url, "is down")'
      ),
      explain: "No error, and every site looked down. `==` between a number and text is simply `False` (lesson 1.6). A monitor that always says *down* gets ignored, and one that always says *up* is worse. When a check gives the same answer for everything, test it against one site you know is up and one you know is down."
    },
    write: {
      task: L(
        "Write a function named `fetch_status` that takes `url`.",
        "- It sends a `GET` request to that address, with `timeout=5`.",
        "- It returns the status code.",
        "",
        "The starter already has two lines that call it. Leave those as they are."
      ),
      starter: L(
        'import requests',
        '',
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'print(fetch_status("https://shop.example.test/"))',
        'print(fetch_status("https://blog.example.test/"))',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints 200, then 404", check: R`return logs == ["200", "404"] or f"Printed: {logs}"` },
        { name: "Returns the status code as a number", check: R`
          r = capture(fetch_status, "https://docs.example.test/")
          return (r.value == 500 and isinstance(r.value, int)) or f"For the docs site it returned {r.value!r}"` },
        { name: "Sends the request with timeout=5", check: R`
          import requests
          requests._calls.clear()
          capture(fetch_status, "https://shop.example.test/")
          if not requests._calls:
              return "No request was sent"
          return requests._calls[-1]["timeout"] == 5 or "Pass timeout=5 to requests.get"` }
      ],
      hints: [
        "`def fetch_status(url):` then `response = requests.get(url, timeout=5)`.",
        "Last line of the function: `return response.status_code`."
      ],
      solution: L(
        'import requests',
        '',
        '',
        'def fetch_status(url):',
        '    response = requests.get(url, timeout=5)',
        '    return response.status_code',
        '',
        '',
        '# Leave these lines as they are',
        'print(fetch_status("https://shop.example.test/"))',
        'print(fetch_status("https://blog.example.test/"))'
      ),
      wrong: [
        { label: "returns the whole response", code: L('import requests', 'def fetch_status(url):', '    return requests.get(url, timeout=5)', 'print(fetch_status("https://shop.example.test/"))', 'print(fetch_status("https://blog.example.test/"))') },
        { label: "returns response.ok", code: L('import requests', 'def fetch_status(url):', '    return requests.get(url, timeout=5).ok', 'print(fetch_status("https://shop.example.test/"))', 'print(fetch_status("https://blog.example.test/"))') },
        { label: "no timeout", code: L('import requests', 'def fetch_status(url):', '    return requests.get(url).status_code', 'print(fetch_status("https://shop.example.test/"))', 'print(fetch_status("https://blog.example.test/"))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('import requests', '', 'response = requests.get("https://blog.example.test/", timeout=5)', 'print(response.status_code)'),
        options: ["404", "A traceback", "200", "None"],
        answer: 0,
        explain: "The blog answers 404. That is a normal response, not a Python error. The code has to look at `status_code`."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('import requests', '', 'response = requests.get("https://shop.example.test/", timeout=5)', 'print(type(response.status_code).__name__, type(response.text).__name__)'),
        options: ["int str", "str str", "int dict", "str int"],
        answer: 0,
        explain: "The status code is a whole number. The body in `.text` is always a string."
      },
      {
        q: "What is `requests`?",
        options: ["A library written by other people that a project installs", "A keyword of the language", "A file every project has to write itself", "A website"],
        answer: 0,
        explain: "It is third-party code. Real projects install it and list it as a dependency (Unit 8). Python also has its own, more awkward tools for HTTP."
      },
      {
        q: "What is a `GET` request for?",
        options: ["Reading: asking for what is at an address", "Deleting something on the server", "Sending a password", "Starting the server"],
        answer: 0,
        explain: "`GET` fetches. It should not change anything on the server. Sending data uses `POST` (lesson 6.4)."
      }
    ],
    keyIdeas: [
      "`requests.get(url, timeout=5)` sends a request and returns a response.",
      "`status_code` is a number, `ok` is a bool, `text` is the body as a string.",
      "A bad status is not a Python error. The code must check it."
    ]
  });

  /* ===================================================================== 6.2 */
  add({
    id: "6.2",
    title: "Status codes",
    building: "The checker tells a working site from a broken one, and a missing page from a crashed server.",
    idea: {
      text: L(
        "The [[status code]] is a three-digit number. The first digit is the family:",
        "- **2xx** it worked. `200` OK, `201` created.",
        "- **3xx** look somewhere else. `301` moved.",
        "- **4xx** the **request** was wrong. `400` bad request, `401` not signed in, `403` not allowed, `404` not found, `429` too many requests.",
        "- **5xx** the **server** failed. `500` server error, `503` unavailable.",
        "",
        "`response.raise_for_status()` turns a 4xx or 5xx into an exception: `requests.HTTPError`."
      ),
      example: L(
        'import requests',
        '',
        'urls = [',
        '    "https://shop.example.test/",',
        '    "https://blog.example.test/",',
        '    "https://docs.example.test/",',
        ']',
        '',
        'for url in urls:',
        '    response = requests.get(url, timeout=5)',
        '    print(response.status_code, response.reason, response.ok)',
        '',
        'response = requests.get("https://blog.example.test/", timeout=5)',
        'try:',
        '    response.raise_for_status()',
        'except requests.HTTPError as error:',
        '    print("Failed:", error)'
      ),
      after: L(
        "Why the family matters:",
        "- **4xx**: sending the same request again gives the same answer. Fix the request.",
        "- **5xx**: not your fault. Trying again later can work.",
        "",
        "Even with a bad status, the response has a body: an error page or an error message. Code that reads `response.text` without checking the status will treat that error page as real content.",
        "",
        "Two ways to check: `if response.ok:` to branch, or `response.raise_for_status()` to stop."
      )
    },
    tryIt: {
      prompt: L(
        '- In the last part, change the address to the shop. Does `raise_for_status()` do anything for a 200?',
        '- Change it to the docs site. Read the message: it says *Server Error*, not *Client Error*.',
        '- Add `print(response.text)` after the loop. That is the body of an error response.'
      )
    },
    bug: {
      story: L(
        "Claude wrote code to download two pages and report their size. Run it: it happily reports 21 characters from the docs site. That site answered 500. Those 21 characters are the error page.",
        "",
        "It should print:",
        "```",
        "Downloaded 13 characters from https://shop.example.test/",
        "Failed with status 500 for https://docs.example.test/",
        "```"
      ),
      code: L(
        'import requests',
        '',
        'urls = ["https://shop.example.test/", "https://docs.example.test/"]',
        '',
        'for url in urls:',
        '    response = requests.get(url, timeout=5)',
        '    print("Downloaded", len(response.text), "characters from", url)'
      ),
      tests: [
        NO_ERRORS,
        { name: "Reports the download, then the failure", check: R`return logs == ["Downloaded 13 characters from https://shop.example.test/", "Failed with status 500 for https://docs.example.test/"] or f"Printed: {logs}"` },
        { name: "Works for a 404 too", check: R`
          r = run_with(urls=["https://blog.example.test/"])
          return r.logs == ["Failed with status 404 for https://blog.example.test/"] or f"For the blog it printed: {r.logs}"` }
      ],
      hints: [
        "The code never looks at the status. Put the `print` under `if response.ok:`.",
        "Add an `else:` with `print(\"Failed with status\", response.status_code, \"for\", url)`."
      ],
      fix: L(
        'import requests',
        '',
        'urls = ["https://shop.example.test/", "https://docs.example.test/"]',
        '',
        'for url in urls:',
        '    response = requests.get(url, timeout=5)',
        '    if response.ok:',
        '        print("Downloaded", len(response.text), "characters from", url)',
        '    else:',
        '        print("Failed with status", response.status_code, "for", url)'
      ),
      explain: "Nothing crashed, so the error page went through as data. In real work that is how an error message ends up saved in a database or shown to a customer. After every request, look for the status check before the first use of the body. If there is none, ask for one."
    },
    write: {
      task: L(
        "Write a function named `describe` that takes `status`, a status code.",
        "",
        "It returns the family as text:",
        "- 200 to 299: `\"ok\"`",
        "- 300 to 399: `\"redirect\"`",
        "- 400 to 499: `\"client error\"`",
        "- 500 to 599: `\"server error\"`",
        "",
        "The starter already has lines that call it. Leave those as they are."
      ),
      starter: L(
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'for code in [200, 301, 404, 503]:',
        '    print(code, describe(code))',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the four lines", check: R`return logs == ["200 ok", "301 redirect", "404 client error", "503 server error"] or f"Printed: {logs}"` },
        { name: "Right at every edge", check: R`
          expected = {200: "ok", 299: "ok", 300: "redirect", 399: "redirect", 400: "client error", 499: "client error", 500: "server error", 599: "server error"}
          bad = [f"{code} gave {capture(describe, code).value!r}" for code in expected if capture(describe, code).value != expected[code]]
          return not bad or "Wrong: " + ", ".join(bad)` },
        { name: "The function prints nothing itself", check: R`return capture(describe, 200).logs == [] or "describe should return the text, not print it"` }
      ],
      hints: [
        "Work from the top down, so each line only needs one comparison: `if status >= 500:` returns `\"server error\"`.",
        "Then `if status >= 400:`, then `if status >= 300:`, and a last line `return \"ok\"`."
      ],
      solution: L(
        'def describe(status):',
        '    if status >= 500:',
        '        return "server error"',
        '    if status >= 400:',
        '        return "client error"',
        '    if status >= 300:',
        '        return "redirect"',
        '    return "ok"',
        '',
        '',
        '# Leave these lines as they are',
        'for code in [200, 301, 404, 503]:',
        '    print(code, describe(code))'
      ),
      wrong: [
        { label: "> where it needs >=", code: L('def describe(status):', '    if status > 500:', '        return "server error"', '    if status > 400:', '        return "client error"', '    if status > 300:', '        return "redirect"', '    return "ok"', 'for code in [200, 301, 404, 503]:', '    print(code, describe(code))') },
        { label: "checks in the wrong order", code: L('def describe(status):', '    if status >= 300:', '        return "redirect"', '    if status >= 400:', '        return "client error"', '    if status >= 500:', '        return "server error"', '    return "ok"', 'for code in [200, 301, 404, 503]:', '    print(code, describe(code))') },
        { label: "prints instead of returning", code: L('def describe(status):', '    if status >= 500:', '        print("server error")', '    elif status >= 400:', '        print("client error")', '    elif status >= 300:', '        print("redirect")', '    else:', '        print("ok")', 'for code in [200, 301, 404, 503]:', '    print(code, describe(code))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('import requests', '', 'response = requests.get("https://blog.example.test/", timeout=5)', 'print(response.ok, response.status_code)'),
        options: ["False 404", "True 404", "False 200", "A traceback"],
        answer: 0,
        explain: "`ok` is `True` only below 400. A 404 gives `False`, and still no exception."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('import requests', '', 'print("start")', 'response = requests.get("https://docs.example.test/", timeout=5)', 'response.raise_for_status()', 'print("fine")'),
        options: ["start\nfine", "start, then an HTTPError", "start", "Just an HTTPError. Nothing prints."],
        answer: 1,
        verify: { logs: ["start"], errorName: "HTTPError" },
        explain: "The docs site answers 500. `raise_for_status()` turns that into an `HTTPError`, and nothing catches it."
      },
      {
        q: "An API answers `503`. What does that tell you?",
        options: ["The server has a problem. Trying again later can work.", "Your request was wrong. Fix it before trying again.", "The page does not exist", "You are not signed in"],
        answer: 0,
        explain: "5xx is the server's side. 4xx would mean the request itself needs fixing."
      },
      {
        q: "Which status means *you did not prove who you are*?",
        options: ["`401`", "`404`", "`500`", "`301`"],
        answer: 0,
        explain: "`401` means missing or bad credentials. `403` is close: the server knows who you are and still says no."
      }
    ],
    keyIdeas: [
      "2xx worked, 3xx moved, 4xx the request is wrong, 5xx the server failed.",
      "Check `response.ok`, or call `response.raise_for_status()`, before using the body.",
      "4xx: fix the request. 5xx: trying later can help."
    ]
  });

  /* ===================================================================== 6.3 */
  add({
    id: "6.3",
    title: "JSON responses",
    building: "The checker asks the API for its list of sites, and gets real lists and dicts back.",
    idea: {
      text: L(
        "Most APIs answer in JSON. `response.json()` parses the body for you, like `json.loads(response.text)`.",
        "",
        "An API has many addresses. Each one is an [[endpoint]]: `/sites`, `/sites/1`, `/results`.",
        "",
        "Options go in the [[query string]]: the part of the address after `?`. Pass them as a dict with `params=`."
      ),
      example: L(
        'import requests',
        '',
        'response = requests.get(',
        '    "https://api.example.test/sites",',
        '    params={"active": "true"},',
        '    timeout=5,',
        ')',
        '',
        'print(response.url)',
        'print(response.status_code)',
        '',
        'sites = response.json()',
        'print(type(sites))',
        '',
        'for entry in sites:',
        '    print(entry["id"], entry["site"])'
      ),
      after: L(
        "- `params=` builds `?active=true` and handles spaces and symbols. Don't glue values into the address by hand.",
        "- `.json()` gives a list or a dict. It depends on the endpoint. Print `type(...)` once.",
        "- If the body is not JSON, `.json()` raises an error.",
        "",
        "**An error response is usually JSON too, with a different shape.** `/sites/99` answers 404 with `{\"error\": \"site not found\"}`. Code that expects a `\"site\"` key gets a `KeyError`. Check the status first."
      )
    },
    tryIt: {
      prompt: L(
        "- Remove the `params=` line. How many sites come back?",
        '- Change the address to end in `/sites/2` (and keep `params` out). What type is the result now? Fix the loop error by printing `sites` instead.',
        '- Try `/sites/99`. Print `response.status_code` and `response.json()`.'
      )
    },
    bug: {
      story: L(
        "Claude wrote a loop that looks up three sites by id. Run it: a `KeyError: 'site'` on the second one.",
        "",
        "It should print:",
        "```",
        "1 shop.example.test",
        "99 not found",
        "3 docs.example.test",
        "```",
        "",
        "> Fix it by checking the status. Don't catch the `KeyError`."
      ),
      code: L(
        'import requests',
        '',
        'site_ids = [1, 99, 3]',
        '',
        'for site_id in site_ids:',
        '    response = requests.get(f"https://api.example.test/sites/{site_id}", timeout=5)',
        '    data = response.json()',
        '    print(site_id, data["site"])'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the three lines", check: R`return logs == ["1 shop.example.test", "99 not found", "3 docs.example.test"] or f"Printed: {logs}"` },
        { name: "Works for other ids", check: R`
          r = run_with(site_ids=[2, 50])
          return r.logs == ["2 blog.example.test", "50 not found"] or f"For ids 2 and 50 it printed: {r.logs}"` },
        { name: "Checks the status, and does not catch KeyError", check: R`
          if re.search(r'except\s+\(?[^:]*KeyError|except\s*:|except\s+Exception', src):
              return "Don't catch the KeyError. Look at the status before reading the data"
          return bool(re.search(r'status_code|\.ok\b', src)) or "Check response.status_code (or response.ok) before using the data"` }
      ],
      hints: [
        "For id 99 the API answers 404, and the body is `{\"error\": \"site not found\"}`. There is no `\"site\"` key in it.",
        "After the request: `if response.status_code == 404:` then `print(site_id, \"not found\")`. Put the two old lines under an `else:`."
      ],
      fix: L(
        'import requests',
        '',
        'site_ids = [1, 99, 3]',
        '',
        'for site_id in site_ids:',
        '    response = requests.get(f"https://api.example.test/sites/{site_id}", timeout=5)',
        '    if response.status_code == 404:',
        '        print(site_id, "not found")',
        '    else:',
        '        data = response.json()',
        '        print(site_id, data["site"])'
      ),
      explain: "The traceback pointed at `data[\"site\"]`, two lines after the real cause. The request had already failed with a 404, and the code read the error body as if it were a site. A `KeyError` or `TypeError` right after `.json()` usually means: the API answered with something else. Print `response.status_code` and `response.text` first."
    },
    write: {
      task: L(
        "Write a function named `active_sites`, with no parameters.",
        "- It sends a `GET` request to `https://api.example.test/sites` with `timeout=5`.",
        "- Each item in the answer is a dict with `\"site\"` and `\"active\"`.",
        "- It returns a list of the **names** of the active sites.",
        "",
        "You can filter in Python, or ask the API with `params={\"active\": \"true\"}`."
      ),
      starter: L(
        'import requests',
        '',
        '# Write your function here',
        '',
        '',
        '# Leave this line as it is',
        'print(active_sites())',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the two active names", check: R`return logs == ["['shop.example.test', 'docs.example.test']"] or f"Printed: {logs}"` },
        { name: "Returns a list of names", check: R`
          r = capture(active_sites)
          return r.value == ["shop.example.test", "docs.example.test"] or f"It returned {r.value!r}"` },
        { name: "Asks the API, with timeout=5", check: R`
          import requests
          requests._calls.clear()
          capture(active_sites)
          calls = [c for c in requests._calls if c["method"] == "GET" and str(c["url"]).startswith("https://api.example.test/sites")]
          if not calls:
              return "No GET request was sent to https://api.example.test/sites"
          return calls[-1]["timeout"] == 5 or "Pass timeout=5 to requests.get"` }
      ],
      hints: [
        "`response = requests.get(\"https://api.example.test/sites\", timeout=5)` then `sites = response.json()`.",
        "Then: `return [entry[\"site\"] for entry in sites if entry[\"active\"]]`"
      ],
      solution: L(
        'import requests',
        '',
        '',
        'def active_sites():',
        '    response = requests.get("https://api.example.test/sites", timeout=5)',
        '    sites = response.json()',
        '    return [entry["site"] for entry in sites if entry["active"]]',
        '',
        '',
        '# Leave this line as it is',
        'print(active_sites())'
      ),
      wrong: [
        { label: "returns every site", code: L('import requests', 'def active_sites():', '    response = requests.get("https://api.example.test/sites", timeout=5)', '    return [entry["site"] for entry in response.json()]', 'print(active_sites())') },
        { label: "returns the dicts", code: L('import requests', 'def active_sites():', '    response = requests.get("https://api.example.test/sites", timeout=5)', '    return [entry for entry in response.json() if entry["active"]]', 'print(active_sites())') },
        { label: "typed the answer, no request", code: L('import requests', 'def active_sites():', '    return ["shop.example.test", "docs.example.test"]', 'print(active_sites())') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "`/sites/2` answers with `{\"id\": 2, \"site\": \"blog.example.test\", \"active\": false}`. What will this print?",
        code: L('import requests', '', 'response = requests.get("https://api.example.test/sites/2", timeout=5)', 'data = response.json()', 'print(data["active"], type(data).__name__)'),
        options: ["False dict", "false dict", "False str", "false str"],
        answer: 0,
        explain: "`.json()` parses the body into a dict, and JSON's `false` becomes `False`."
      },
      {
        type: "predict",
        q: "`/health` answers 200 with the plain text `ok`. What will this print?",
        code: L('import requests', '', 'print("start")', 'response = requests.get("https://api.example.test/health", timeout=5)', 'print(response.json())'),
        options: ["start\nok", "start, then a JSONDecodeError", "start\nNone", "start\n{}"],
        answer: 1,
        verify: { logs: ["start"], errorName: "JSONDecodeError" },
        explain: "The body is not JSON, so `.json()` can't parse it. A 200 status does not promise a JSON body."
      },
      {
        q: "What does `params={\"active\": \"true\"}` do?",
        options: ["Adds `?active=true` to the address", "Sends a JSON body", "Sets a header", "Filters the list after it arrives"],
        answer: 0,
        explain: "`params` becomes the query string. The server reads it and decides what to send back."
      },
      {
        q: "Right after `data = response.json()` you get `KeyError: 'results'`. What do you check first?",
        options: ["`response.status_code` and `response.text`: the API may have sent an error", "Whether `requests` is installed", "The spelling of `json`", "The timeout"],
        answer: 0,
        explain: "An error response is still JSON, with other keys. The status code and the raw body show what really came back."
      }
    ],
    keyIdeas: [
      "`response.json()` parses the body into a dict or list.",
      "`params={...}` builds the query string. Don't glue it into the address.",
      "Error responses have a different shape. Check the status before reading keys."
    ]
  });

  /* ===================================================================== 6.4 */
  add({
    id: "6.4",
    title: "Auth headers",
    building: "The checker proves who it is, so the API lets it read and save results.",
    idea: {
      text: L(
        "A [[header]] is extra information sent with a request: a name and a value. Pass them as a dict with `headers=`.",
        "",
        "Most APIs want proof of who is calling. The usual way is a [[token]]: a long secret string, sent in the `Authorization` header as `Bearer <token>`.",
        "",
        "`requests.post(url, json=data)` sends data **to** the API. `json=` turns your dict into a JSON body."
      ),
      example: L(
        'import requests',
        '',
        '# A made-up token for this lesson. Lesson 6.5 moves it out of the code.',
        'TOKEN = "test-token-123"',
        'headers = {"Authorization": f"Bearer {TOKEN}"}',
        'url = "https://api.example.test/results"',
        '',
        'response = requests.get(url, timeout=5)',
        'print(response.status_code, response.json())',
        '',
        'response = requests.get(url, headers=headers, timeout=5)',
        'print(response.status_code)',
        'for result in response.json()["results"]:',
        '    print(result["site"], result["status"])',
        '',
        'new_result = {"site": "shop.example.test", "status": 200}',
        'response = requests.post(url, json=new_result, headers=headers, timeout=5)',
        'print(response.status_code, response.json())'
      ),
      after: L(
        "- `401`: no token, or a bad one. *Who are you?*",
        "- `403`: the token is known, but may not do this. *Not allowed.*",
        "- `201`: created. The usual answer to a `POST` that saved something.",
        "",
        "The header has an exact format: the word `Bearer`, one space, the token. A missing word or a typo in the header name gives a 401.",
        "",
        "**A token is a password.** Anyone who has it can act as you. It goes in a header, never in the address: addresses end up in logs and browser history."
      )
    },
    tryIt: {
      prompt: L(
        '- Change `TOKEN` to `"wrong"`. Which status comes back, and what does the body say?',
        '- Change it to `"read-only-token-456"`. The `GET` works. What does the `POST` answer?',
        '- Put the token back. Remove `json=new_result,` from the `POST`. Read the 400 answer.'
      )
    },
    bug: {
      story: L(
        "Claude wrote code to count the saved results. Run it: `401`, then a `KeyError`. The token is the right one.",
        "",
        "It should print:",
        "```",
        "200",
        "3 results",
        "```"
      ),
      code: L(
        'import requests',
        '',
        'TOKEN = "test-token-123"',
        'headers = {"Authorization": TOKEN}',
        '',
        'response = requests.get("https://api.example.test/results", headers=headers, timeout=5)',
        'print(response.status_code)',
        'print(len(response.json()["results"]), "results")'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints 200, then 3 results", check: R`return logs == ["200", "3 results"] or f"Printed: {logs}"` },
        { name: "Sends Authorization: Bearer and the token", check: R`
          import requests
          sent = [c["headers"] for c in requests._calls if c["headers"]]
          return (bool(sent) and sent[-1].get("Authorization") == "Bearer test-token-123") or "The Authorization header should be: Bearer test-token-123"` }
      ],
      hints: [
        "Add `print(response.json())` before the last line. The API says what it expected.",
        "The value needs the word `Bearer` and a space before the token: `{\"Authorization\": f\"Bearer {TOKEN}\"}`."
      ],
      fix: L(
        'import requests',
        '',
        'TOKEN = "test-token-123"',
        'headers = {"Authorization": f"Bearer {TOKEN}"}',
        '',
        'response = requests.get("https://api.example.test/results", headers=headers, timeout=5)',
        'print(response.status_code)',
        'print(len(response.json()["results"]), "results")'
      ),
      explain: "A 401 with a correct token almost always means the header is built wrong: `Bearer` missing, a typo in `Authorization`, or `headers=` left out of one call. The fastest check is to print the status and the body of the response. Note the second error too: the code went on to read `\"results\"` from an error body, the bug from lesson 6.3."
    },
    write: {
      task: L(
        "Write a function named `save_result` with three parameters: `site`, `status`, `token`.",
        "- It sends a `POST` to `https://api.example.test/results`.",
        "- The JSON body is a dict with the keys `\"site\"` and `\"status\"`.",
        "- The `Authorization` header is `Bearer ` and the token.",
        "- Use `timeout=5`.",
        "- It returns the status code of the response.",
        "",
        "The starter already has two lines that call it. Leave those as they are."
      ),
      starter: L(
        'import requests',
        '',
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'print(save_result("shop.example.test", 200, "test-token-123"))',
        'print(save_result("shop.example.test", 200, "not-a-real-token"))',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints 201, then 401", check: R`return logs == ["201", "401"] or f"Printed: {logs}"` },
        { name: "Sends a POST with the site and status as JSON", check: R`
          import requests
          requests._calls.clear()
          capture(save_result, "docs.example.test", 500, "test-token-123")
          if not requests._calls:
              return "No request was sent"
          call = requests._calls[-1]
          if call["method"] != "POST":
              return "Use requests.post"
          return call["json"] == {"site": "docs.example.test", "status": 500} or f"The JSON body was {call['json']!r}"` },
        { name: "Sends the Bearer header and timeout=5", check: R`
          import requests
          requests._calls.clear()
          capture(save_result, "docs.example.test", 500, "test-token-123")
          if not requests._calls:
              return "No request was sent"
          call = requests._calls[-1]
          if (call["headers"] or {}).get("Authorization") != "Bearer test-token-123":
              return "The Authorization header should be: Bearer and the token"
          return call["timeout"] == 5 or "Pass timeout=5"` },
        { name: "A read-only token gives 403", check: R`
          r = capture(save_result, "docs.example.test", 500, "read-only-token-456")
          return r.value == 403 or f"With the read-only token it returned {r.value!r}"` }
      ],
      hints: [
        "Build two dicts first: `headers = {\"Authorization\": f\"Bearer {token}\"}` and `body = {\"site\": site, \"status\": status}`.",
        "`response = requests.post(\"https://api.example.test/results\", json=body, headers=headers, timeout=5)` then `return response.status_code`."
      ],
      solution: L(
        'import requests',
        '',
        '',
        'def save_result(site, status, token):',
        '    headers = {"Authorization": f"Bearer {token}"}',
        '    body = {"site": site, "status": status}',
        '    response = requests.post(',
        '        "https://api.example.test/results", json=body, headers=headers, timeout=5',
        '    )',
        '    return response.status_code',
        '',
        '',
        '# Leave these lines as they are',
        'print(save_result("shop.example.test", 200, "test-token-123"))',
        'print(save_result("shop.example.test", 200, "not-a-real-token"))'
      ),
      wrong: [
        { label: "no Bearer in the header", code: L('import requests', 'def save_result(site, status, token):', '    response = requests.post("https://api.example.test/results", json={"site": site, "status": status}, headers={"Authorization": token}, timeout=5)', '    return response.status_code', 'print(save_result("shop.example.test", 200, "test-token-123"))', 'print(save_result("shop.example.test", 200, "not-a-real-token"))') },
        { label: "GET where it needs POST", code: L('import requests', 'def save_result(site, status, token):', '    response = requests.get("https://api.example.test/results", headers={"Authorization": f"Bearer {token}"}, timeout=5)', '    return response.status_code', 'print(save_result("shop.example.test", 200, "test-token-123"))', 'print(save_result("shop.example.test", 200, "not-a-real-token"))') },
        { label: "sends no body", code: L('import requests', 'def save_result(site, status, token):', '    response = requests.post("https://api.example.test/results", headers={"Authorization": f"Bearer {token}"}, timeout=5)', '    return response.status_code', 'print(save_result("shop.example.test", 200, "test-token-123"))', 'print(save_result("shop.example.test", 200, "not-a-real-token"))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "`/results` needs a token. What will this print?",
        code: L('import requests', '', 'response = requests.get("https://api.example.test/results", timeout=5)', 'print(response.status_code)'),
        options: ["401", "200", "404", "A traceback"],
        answer: 0,
        explain: "No `Authorization` header, so the API can't tell who is calling: 401. It is a normal response, not a Python error."
      },
      {
        type: "predict",
        q: "This token is valid, but it may only read. What will this print?",
        code: L('import requests', '', 'headers = {"Authorization": "Bearer read-only-token-456"}', 'response = requests.post(', '    "https://api.example.test/results",', '    json={"site": "shop.example.test", "status": 200},', '    headers=headers,', '    timeout=5,', ')', 'print(response.status_code)'),
        options: ["403", "401", "201", "400"],
        answer: 0,
        explain: "The API knows the token, so it is not a 401. The token is not allowed to save: 403."
      },
      {
        q: "Where does an API token belong in a request?",
        options: ["In the `Authorization` header", "In the address, after `?token=`", "In the file name", "In `timeout`"],
        answer: 0,
        explain: "Addresses get written to server logs and history. Headers are the place for credentials."
      },
      {
        q: "What does `json=new_result` do in `requests.post(url, json=new_result)`?",
        options: ["Sends the dict as a JSON body", "Parses the response as JSON", "Adds the dict to the query string", "Saves the dict to a file"],
        answer: 0,
        explain: "`json=` serializes your dict and sends it. Parsing the answer is a separate step: `response.json()`."
      }
    ],
    keyIdeas: [
      "`headers={\"Authorization\": f\"Bearer {token}\"}` proves who is calling.",
      "`401`: who are you? `403`: not allowed. `201`: created.",
      "`requests.post(url, json=data, ...)` sends data. A token is a password."
    ]
  });

  /* ===================================================================== 6.5 */
  add({
    id: "6.5",
    title: "Keeping secrets out of code",
    building: "The checker's token lives outside the code, so the code can be shared safely.",
    idea: {
      text: L(
        "A token typed into the code is a [[secret]] in the wrong place. Code gets committed, pushed, pasted into chats and shared with AI tools. The token goes along every time.",
        "",
        "The fix: keep it in an [[environment variable]]. That is a named value set **outside** the program, in the terminal or by the server that runs it.",
        "",
        "`os.environ` is a dict of them. The code holds only the **name**."
      ),
      example: L(
        'import os',
        'import requests',
        '',
        'token = os.environ["CHECKER_TOKEN"]',
        'headers = {"Authorization": f"Bearer {token}"}',
        '',
        'response = requests.get("https://api.example.test/results", headers=headers, timeout=5)',
        'print(response.status_code)',
        '',
        'print("Token ends in", token[-3:])',
        'print(os.environ.get("SOME_OTHER_SETTING"))'
      ),
      after: L(
        "> In this course `CHECKER_TOKEN` is already set for you, as if you had typed `export CHECKER_TOKEN=...` in the terminal before starting the script.",
        "",
        "- `os.environ[\"NAME\"]` raises a `KeyError` if it is not set. `os.environ.get(\"NAME\")` gives `None`.",
        "- Every value is text.",
        "- Projects often keep these in a file named `.env`, and list that file in `.gitignore` so git never saves it.",
        "",
        "Two more rules:",
        "- **Don't print secrets.** Output ends up in logs, and logs get shared. Show the last few characters at most.",
        "- **A secret that was pushed is burned.** Deleting the line does not help: git keeps the history. Replace the token with a new one."
      )
    },
    tryIt: {
      prompt: L(
        '- Change the name to `"CHECKER_TOKN"`. Read the error: a `KeyError` with the name you asked for.',
        '- Use `.get("CHECKER_TOKN")` and run again. Now the request is sent with `Bearer None`. Which status comes back?',
        "- Fix the name. Which of those two failures would you rather debug?"
      )
    },
    bug: {
      story: L(
        "This code works: it prints 200. It still has two problems you would send back in review.",
        "1. The token is typed into the code.",
        "2. A debug line prints the headers, token and all.",
        "",
        "Fix both. It should print only:",
        "```",
        "200",
        "```"
      ),
      code: L(
        'import requests',
        '',
        'TOKEN = "test-token-123"',
        'headers = {"Authorization": f"Bearer {TOKEN}"}',
        'print("Using headers:", headers)',
        '',
        'response = requests.get("https://api.example.test/results", headers=headers, timeout=5)',
        'print(response.status_code)'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints only 200", check: R`return logs == ["200"] or f"Printed: {logs}"` },
        { name: "The token is not in the code", check: R`return "test-token-123" not in src or "The token is still typed into the code"` },
        { name: "The token is read from the environment", check: R`return bool(re.search(r'os\.environ|getenv', src)) or 'Read it with os.environ["CHECKER_TOKEN"]'` },
        { name: "The token is not printed", check: R`return "test-token-123" not in out or "The output still shows the token"` }
      ],
      hints: [
        "Add `import os` at the top. Replace the `TOKEN = ...` line with `TOKEN = os.environ[\"CHECKER_TOKEN\"]`.",
        "Delete the `print(\"Using headers:\", headers)` line."
      ],
      fix: L(
        'import os',
        'import requests',
        '',
        'TOKEN = os.environ["CHECKER_TOKEN"]',
        'headers = {"Authorization": f"Bearer {TOKEN}"}',
        '',
        'response = requests.get("https://api.example.test/results", headers=headers, timeout=5)',
        'print(response.status_code)'
      ),
      explain: "AI writes both of these all the time: a key pasted in to *get it working*, and a debug print of the whole request. Neither breaks anything, so no test catches them. You have to catch them by reading. Before code leaves your computer, search it for anything that looks like a key or password, and for prints of headers."
    },
    write: {
      task: L(
        "Write a function named `get_token`, with no parameters.",
        "- It returns the value of the environment variable `CHECKER_TOKEN`.",
        "- If the variable is not set, it raises a `RuntimeError` with the message `CHECKER_TOKEN is not set`.",
        "",
        "`RuntimeError` is the general error for *the program can't carry on*.",
        "",
        "Leave the last line as it is. It prints the length, not the token."
      ),
      starter: L(
        'import os',
        '',
        '# Write your function here',
        '',
        '',
        '# Leave this line as it is',
        'print(len(get_token()), "characters")',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: 14 characters", check: R`return logs == ["14 characters"] or f"Printed: {logs}"` },
        { name: "Returns whatever the variable holds", check: R`
          import os
          saved = os.environ.get("CHECKER_TOKEN")
          os.environ["CHECKER_TOKEN"] = "another-value"
          try:
              r = capture(get_token)
          finally:
              os.environ["CHECKER_TOKEN"] = saved
          return r.value == "another-value" or "It should read CHECKER_TOKEN from os.environ every time"` },
        { name: "Raises RuntimeError with the message when it is not set", check: R`
          import os
          saved = os.environ.pop("CHECKER_TOKEN")
          try:
              r = capture(get_token)
          finally:
              os.environ["CHECKER_TOKEN"] = saved
          if r.error is None:
              return f"With the variable missing it returned {r.value!r}"
          if r.error["name"] != "RuntimeError":
              return "It raised a " + r.error["name"] + ". Raise a RuntimeError"
          return r.error["message"] == "CHECKER_TOKEN is not set" or f"The message was {r.error['message']!r}"` }
      ],
      hints: [
        "`token = os.environ.get(\"CHECKER_TOKEN\")` gives `None` when it is missing.",
        "Then `if token is None:` with `raise RuntimeError(\"CHECKER_TOKEN is not set\")` under it. Last line: `return token`."
      ],
      solution: L(
        'import os',
        '',
        '',
        'def get_token():',
        '    token = os.environ.get("CHECKER_TOKEN")',
        '    if token is None:',
        '        raise RuntimeError("CHECKER_TOKEN is not set")',
        '    return token',
        '',
        '',
        '# Leave this line as it is',
        'print(len(get_token()), "characters")'
      ),
      after: "The clear message is the point. `KeyError: 'CHECKER_TOKEN'` in the middle of a run is a puzzle. `CHECKER_TOKEN is not set` tells the next person what to do.",
      wrong: [
        { label: "token typed into the code", code: L('import os', 'def get_token():', '    return "test-token-123"', 'print(len(get_token()), "characters")') },
        { label: "KeyError when it is missing", code: L('import os', 'def get_token():', '    return os.environ["CHECKER_TOKEN"]', 'print(len(get_token()), "characters")') },
        { label: "returns None when it is missing", code: L('import os', 'def get_token():', '    return os.environ.get("CHECKER_TOKEN")', 'print(len(get_token()), "characters")') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "No variable with this name is set. What will this print?",
        code: L('import os', '', 'print(os.environ.get("NOT_SET_ANYWHERE"))'),
        options: ["None", "A KeyError", "An empty line", "NOT_SET_ANYWHERE"],
        answer: 0,
        explain: "`.get` gives `None` for a missing name, with no error."
      },
      {
        type: "predict",
        q: "No variable with this name is set. What will this print?",
        code: L('import os', '', 'print("start")', 'print(os.environ["NOT_SET_ANYWHERE"])'),
        options: ["start\nNone", "start, then a KeyError", "start", "Just a KeyError. Nothing prints."],
        answer: 1,
        verify: { logs: ["start"], errorName: "KeyError" },
        explain: "`os.environ` works like a dict. Square brackets with a missing name raise a `KeyError`."
      },
      {
        q: "You find out you pushed an API token to a shared repository. What has to happen?",
        options: ["Replace the token with a new one. The old one is burned.", "Delete the line and push again", "Rename the variable", "Nothing, if the repository is private"],
        answer: 0,
        explain: "Git keeps every old version, and others may already have a copy. Only a new token makes the leaked one useless."
      },
      {
        q: "Why is `print(headers)` a problem in code that calls an API with a token?",
        options: ["The token ends up in output and logs, where others can read it", "Printing a dict is an error", "It slows the request down", "It changes the headers"],
        answer: 0,
        explain: "Logs get stored, copied into tickets and pasted into chats. A secret in a log has left your control."
      }
    ],
    keyIdeas: [
      "Read secrets with `os.environ[\"NAME\"]`. The code holds the name, never the value.",
      "Don't print secrets, and keep `.env` files out of git.",
      "A secret that was pushed or pasted must be replaced."
    ]
  });

  /* ===================================================================== 6.6 */
  add({
    id: "6.6",
    title: "Timeouts and failures",
    building: "One dead or stuck site no longer takes the whole check run down with it.",
    idea: {
      text: L(
        "So far every request got an answer, even if it was a 404 or 500. Sometimes there is **no answer at all**. Then `requests` raises an exception:",
        "- `requests.ConnectionError`: the server could not be reached.",
        "- `requests.Timeout`: no answer within the [[timeout]].",
        "- `requests.RequestException`: the parent of both. Catching it catches either.",
        "",
        "`timeout=5` means: give up after 5 seconds. **Without it, the code waits with no limit.**"
      ),
      example: L(
        'import requests',
        '',
        'urls = [',
        '    "https://shop.example.test/",',
        '    "https://slow.example.test/",',
        '    "https://down.example.test/",',
        ']',
        '',
        'for url in urls:',
        '    try:',
        '        response = requests.get(url, timeout=2)',
        '        print(url, response.status_code)',
        '    except requests.Timeout:',
        '        print(url, "took too long")',
        '    except requests.ConnectionError:',
        '        print(url, "could not connect")'
      ),
      after: L(
        "A checker has to handle **both** kinds of failure:",
        "- An answer with a bad status: there is a `response`. Check `status_code`.",
        "- No answer: there is no `response`. Catch the exception.",
        "",
        "For a site checker, *could not connect* is a result, not a crash. Record it and move on to the next site.",
        "",
        "Trying again makes sense for a timeout or a 5xx. It makes no sense for a 4xx."
      )
    },
    tryIt: {
      prompt: L(
        "- Delete the `except requests.ConnectionError:` handler and its `print`. What happens at the third site?",
        "- Put it back. Replace both handlers with one: `except requests.RequestException as error:` and `print(url, \"failed:\", error)`.",
        "- Remove `timeout=2`. The slow site now answers, because the stand-in does not really wait. A real one would leave your script hanging."
      )
    },
    bug: {
      story: L(
        "Claude wrote the check loop. Run it: a traceback at the second site, and the blog is never checked. There is also no timeout.",
        "",
        "It should print:",
        "```",
        "https://shop.example.test/ up",
        "https://down.example.test/ unreachable",
        "https://blog.example.test/ down 404",
        "```",
        "",
        "Catch `requests.RequestException`, and add `timeout=5`."
      ),
      code: L(
        'import requests',
        '',
        'urls = [',
        '    "https://shop.example.test/",',
        '    "https://down.example.test/",',
        '    "https://blog.example.test/",',
        ']',
        '',
        'for url in urls:',
        '    response = requests.get(url)',
        '    if response.ok:',
        '        print(url, "up")',
        '    else:',
        '        print(url, "down", response.status_code)'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints a line for all three sites", check: R`return logs == ["https://shop.example.test/ up", "https://down.example.test/ unreachable", "https://blog.example.test/ down 404"] or f"Printed: {logs}"` },
        { name: "A site that takes too long is unreachable, and the next one is still checked", check: R`
          r = run_with(urls=["https://slow.example.test/", "https://shop.example.test/"])
          return r.logs == ["https://slow.example.test/ unreachable", "https://shop.example.test/ up"] or f"For the slow site and the shop it printed: {r.logs}. Use timeout=5"` },
        { name: "Every request has a timeout", check: R`
          import requests
          missing = [c["url"] for c in requests._calls if c["timeout"] is None]
          return (bool(requests._calls) and not missing) or "Add timeout=5 to requests.get"` },
        { name: "Catches the requests error, not everything", check: R`
          if re.search(r'except\s*:|except\s+\(?\s*(Base)?Exception\b', src):
              return "Catch requests.RequestException, not Exception or a bare except"
          return bool(re.search(r'except\s+\(?\s*requests\.', src)) or "Add: except requests.RequestException:"` }
      ],
      hints: [
        "Put `try:` inside the loop, with the request and the `if` / `else` under it. Add `timeout=5` to `requests.get`.",
        "Lined up with `try`: `except requests.RequestException:` and under it `print(url, \"unreachable\")`."
      ],
      fix: L(
        'import requests',
        '',
        'urls = [',
        '    "https://shop.example.test/",',
        '    "https://down.example.test/",',
        '    "https://blog.example.test/",',
        ']',
        '',
        'for url in urls:',
        '    try:',
        '        response = requests.get(url, timeout=5)',
        '        if response.ok:',
        '            print(url, "up")',
        '        else:',
        '            print(url, "down", response.status_code)',
        '    except requests.RequestException:',
        '        print(url, "unreachable")'
      ),
      explain: "The code handled a bad status and forgot that a request can fail with no response at all. For a tool whose whole job is to notice dead sites, that is the main case. The missing timeout is quieter: it only shows on the day a server accepts the connection and never answers, and then the script hangs for good. Look for `timeout=` on every request AI writes. It is left out more often than not."
    },
    write: {
      task: L(
        "Write a function named `check_site` that takes `url`. It always returns a dict with three keys:",
        "- `\"url\"`: the address",
        "- `\"status\"`: the status code, or `None` if there was no answer",
        "- `\"up\"`: `True` only when there was an answer and it was OK",
        "",
        "Use `timeout=5`, and catch `requests.RequestException` for the no-answer case.",
        "",
        "The starter already has two lines that call it. Leave those as they are."
      ),
      starter: L(
        'import requests',
        '',
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'print(check_site("https://shop.example.test/"))',
        'print(check_site("https://down.example.test/"))',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints both dicts", check: R`return logs == ["{'url': 'https://shop.example.test/', 'status': 200, 'up': True}", "{'url': 'https://down.example.test/', 'status': None, 'up': False}"] or f"Printed: {logs}"` },
        { name: "A 404 has its status, and is not up", check: R`
          r = capture(check_site, "https://blog.example.test/")
          return r.value == {"url": "https://blog.example.test/", "status": 404, "up": False} or f"For the blog it returned {r.value!r}"` },
        { name: "A site that takes too long: status None, not up, no error", check: R`
          r = capture(check_site, "https://slow.example.test/")
          if r.error:
              return r.error["name"] + ": " + r.error["message"]
          return r.value == {"url": "https://slow.example.test/", "status": None, "up": False} or f"For the slow site it returned {r.value!r}. Use timeout=5"` },
        { name: "Every request has a timeout", check: R`
          import requests
          requests._calls.clear()
          capture(check_site, "https://shop.example.test/")
          return (bool(requests._calls) and requests._calls[-1]["timeout"] is not None) or "Pass timeout=5 to requests.get"` }
      ],
      hints: [
        "Inside `try:` send the request, then `return {\"url\": url, \"status\": response.status_code, \"up\": response.ok}`.",
        "Then `except requests.RequestException:` with `return {\"url\": url, \"status\": None, \"up\": False}`."
      ],
      solution: L(
        'import requests',
        '',
        '',
        'def check_site(url):',
        '    try:',
        '        response = requests.get(url, timeout=5)',
        '        return {"url": url, "status": response.status_code, "up": response.ok}',
        '    except requests.RequestException:',
        '        return {"url": url, "status": None, "up": False}',
        '',
        '',
        '# Leave these lines as they are',
        'print(check_site("https://shop.example.test/"))',
        'print(check_site("https://down.example.test/"))'
      ),
      after: "This function is the heart of the site checker: whatever happens, it hands back one dict in one shape. The code that calls it needs no `try` and no special cases. Unit 7 stores these dicts in a database.",
      wrong: [
        { label: "no try", code: L('import requests', 'def check_site(url):', '    response = requests.get(url, timeout=5)', '    return {"url": url, "status": response.status_code, "up": response.ok}', 'print(check_site("https://shop.example.test/"))', 'print(check_site("https://down.example.test/"))') },
        { label: "any answer counts as up", code: L('import requests', 'def check_site(url):', '    try:', '        response = requests.get(url, timeout=5)', '        return {"url": url, "status": response.status_code, "up": True}', '    except requests.RequestException:', '        return {"url": url, "status": None, "up": False}', 'print(check_site("https://shop.example.test/"))', 'print(check_site("https://down.example.test/"))') },
        { label: "no timeout", code: L('import requests', 'def check_site(url):', '    try:', '        response = requests.get(url)', '        return {"url": url, "status": response.status_code, "up": response.ok}', '    except requests.RequestException:', '        return {"url": url, "status": None, "up": False}', 'print(check_site("https://shop.example.test/"))', 'print(check_site("https://down.example.test/"))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "This server can't be reached. What will this print?",
        code: L('import requests', '', 'print("start")', 'response = requests.get("https://down.example.test/", timeout=5)', 'print(response.status_code)'),
        options: ["start\n404", "start, then a ConnectionError", "start\nNone", "start\n500"],
        answer: 1,
        verify: { logs: ["start"], errorName: "ConnectionError" },
        explain: "There is no answer, so there is no response and no status code. `requests.get` raises."
      },
      {
        type: "predict",
        q: "This server needs 30 seconds to answer. What will this print?",
        code: L('import requests', '', 'try:', '    response = requests.get("https://slow.example.test/", timeout=1)', '    print(response.status_code)', 'except requests.Timeout:', '    print("too slow")'),
        options: ["too slow", "200", "200\ntoo slow", "A traceback"],
        answer: 0,
        explain: "After 1 second `requests` gives up and raises `Timeout`. The `print` in the `try` block is skipped."
      },
      {
        q: "What happens when a request has no `timeout=` and the server never answers?",
        options: ["The script waits with no limit", "It gives up after 5 seconds", "It returns a 404", "It returns `None`"],
        answer: 0,
        explain: "`requests` has no default time limit. One stuck server can hang a whole run."
      },
      {
        q: "Which of these makes `requests.get` raise an exception?",
        options: ["The server can't be reached", "The server answers 404", "The server answers 500", "The server answers 401"],
        answer: 0,
        explain: "Any answer, even a bad one, is a normal response. Only *no answer* raises, unless you call `raise_for_status()`."
      }
    ],
    keyIdeas: [
      "Always pass `timeout=`. Without it a request can wait forever.",
      "No answer raises: `requests.Timeout`, `requests.ConnectionError`. Parent: `requests.RequestException`.",
      "Handle both failures: a bad status (check it) and no answer (catch it)."
    ]
  });
})();
