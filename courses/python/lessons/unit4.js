/* Unit 4: Files and formats
   Authoring notes: see the top of unit1.js. In short:
   - Code samples use L(...), one string per line of Python. Lines that mix both kinds of
     quotes are written with backticks. Lines that contain a backslash (like \n) are
     written with R`...` so the backslash reaches Python untouched.
   - Checks are Python in R`...`. Return True to pass, or a string that says what's wrong.
   - Every run gets its own empty folder (see harness.py), and checks run inside it. So a
     lesson that reads a file first makes that file in a few "Setup" lines, and a check
     can read the files the learner's code wrote, or write its own.
   - Don't name lesson variables logs, out, entries, errors, src, ns or re.
   - No comparisons with other programming languages anywhere in this course.
*/
(function () {
  const L = JSC.lines;
  const R = String.raw;
  const add = JSC.course.addLesson;

  const NO_ERRORS = { name: "No errors", check: R`return not errors or "There's still an error: " + errors[0]["name"] + ": " + errors[0]["message"]` };

  /* ===================================================================== 4.1 */
  add({
    id: "4.1",
    title: "with and open",
    building: "The checker keeps its list of sites in a text file, and reads it back one line at a time.",
    idea: {
      text: L(
        "`open(name, mode)` gives you a file to read or write. The [[file mode]] says which:",
        "- `\"r\"` read. This is the default. The file must exist.",
        "- `\"w\"` write. Makes the file. **If it exists, it is emptied first.**",
        "- `\"a\"` append. Adds to the end.",
        "",
        "`with ... as f:` is a [[context manager]]. It closes the file when the indented block ends, even if an error happens inside."
      ),
      example: L(
        'with open("sites.txt", "w", encoding="utf-8") as f:',
        R`    f.write("shop.example.test\n")`,
        R`    f.write("blog.example.test\n")`,
        '',
        'with open("sites.txt", encoding="utf-8") as f:',
        '    for line in f:',
        '        print(line.strip())',
        '',
        'with open("sites.txt", encoding="utf-8") as f:',
        '    text = f.read()',
        '',
        'print(len(text), "characters")'
      ),
      after: L(
        "- `f.write()` adds no line break. You write `\\n` yourself.",
        "- Each line you read still ends with that `\\n`. `.strip()` removes it.",
        "- `f.read()` gives the whole file as one string. `for line in f:` gives one line at a time.",
        "- `encoding=\"utf-8\"` says how text is stored as bytes: its [[encoding]]. Always pass it, or accents and symbols can break on another computer.",
        "- A missing file in read mode is a `FileNotFoundError`.",
        "",
        "> In this course, files live in a temporary folder that is emptied after every Run."
      )
    },
    tryIt: {
      prompt: L(
        "- Remove `.strip()` from the `print` line. Where do the blank lines come from?",
        '- Change the second `open` to read `"missing.txt"`. Read the error.',
        '- After the last `with` block, at the left edge, add `f.read()`. Read the error: the file is closed.'
      )
    },
    bug: {
      story: L(
        "The log has yesterday's two results. Claude wrote code to add today's result. Run it: yesterday's lines are gone.",
        "",
        "It should print:",
        "```",
        "shop.example.test up",
        "blog.example.test down",
        "docs.example.test up",
        "```"
      ),
      code: L(
        "# Setup: yesterday's log. Leave these lines.",
        'with open("check_log.txt", "w", encoding="utf-8") as f:',
        R`    f.write("shop.example.test up\n")`,
        R`    f.write("blog.example.test down\n")`,
        '',
        "# Add today's result to the log",
        'with open("check_log.txt", "w", encoding="utf-8") as f:',
        R`    f.write("docs.example.test up\n")`,
        '',
        'with open("check_log.txt", encoding="utf-8") as f:',
        '    for line in f:',
        '        print(line.strip())'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints all three lines, oldest first", check: R`return logs == ["shop.example.test up", "blog.example.test down", "docs.example.test up"] or f"Printed: {logs}"` },
        { name: "The file holds all three lines", check: R`
          with open("check_log.txt", encoding="utf-8") as f:
              text = f.read()
          return text == "shop.example.test up\nblog.example.test down\ndocs.example.test up\n" or f"The file holds: {text!r}"` },
        { name: "The second open uses append mode", check: R`return len(re.findall(r'''open\(\s*["']check_log\.txt["']\s*,\s*["']a["']''', src)) == 1 or "Change the mode of the second open, and leave the setup lines as they were"` }
      ],
      hints: [
        "Compare the two `open` lines that write. Both use mode `\"w\"`, and `\"w\"` empties the file first.",
        "In the second one, change `\"w\"` to `\"a\"`."
      ],
      fix: L(
        "# Setup: yesterday's log. Leave these lines.",
        'with open("check_log.txt", "w", encoding="utf-8") as f:',
        R`    f.write("shop.example.test up\n")`,
        R`    f.write("blog.example.test down\n")`,
        '',
        "# Add today's result to the log",
        'with open("check_log.txt", "a", encoding="utf-8") as f:',
        R`    f.write("docs.example.test up\n")`,
        '',
        'with open("check_log.txt", encoding="utf-8") as f:',
        '    for line in f:',
        '        print(line.strip())'
      ),
      explain: "One letter decides whether a file grows or gets wiped, and no error tells you. When AI code opens a file with `\"w\"`, ask: is it right to lose what was there? For logs and history the answer is no, and the mode should be `\"a\"`."
    },
    write: {
      task: L(
        "Write a function named `read_sites` that takes `path`.",
        "- It opens that file and returns a **list** of the site names in it.",
        "- No `\\n` at the end of a name.",
        "- Skip blank lines.",
        "",
        "Leave the setup lines and the last line as they are."
      ),
      starter: L(
        '# Setup: the file this lesson reads. Leave these lines.',
        'with open("sites.txt", "w", encoding="utf-8") as f:',
        R`    f.write("shop.example.test\n\nblog.example.test\n")`,
        '',
        '# Write your function here',
        '',
        '',
        '# Leave this line as it is',
        'print(read_sites("sites.txt"))',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the two names as a list", check: R`return logs == ["['shop.example.test', 'blog.example.test']"] or f"Printed: {logs}"` },
        { name: "Works for another file, and skips its blank lines", check: R`
          with open("other.txt", "w", encoding="utf-8") as f:
              f.write("api.example.test\n\n\ndocs.example.test\n")
          r = capture(read_sites, "other.txt")
          if r.error:
              return r.error["name"] + ": " + r.error["message"]
          return r.value == ["api.example.test", "docs.example.test"] or f"For another file it returned {r.value!r}"` },
        { name: "The function prints nothing itself", check: R`return capture(read_sites, "sites.txt").logs == [] or "read_sites should return the list, not print it"` }
      ],
      hints: [
        "Start with an empty list. Open the file with `with open(path, encoding=\"utf-8\") as f:` and loop: `for line in f:`.",
        "Inside the loop: `name = line.strip()`, then `if name != \"\":` and under it `sites.append(name)`. After the `with` block, `return sites`."
      ],
      solution: L(
        '# Setup: the file this lesson reads. Leave these lines.',
        'with open("sites.txt", "w", encoding="utf-8") as f:',
        R`    f.write("shop.example.test\n\nblog.example.test\n")`,
        '',
        '',
        'def read_sites(path):',
        '    sites = []',
        '    with open(path, encoding="utf-8") as f:',
        '        for line in f:',
        '            name = line.strip()',
        '            if name != "":',
        '                sites.append(name)',
        '    return sites',
        '',
        '',
        '# Leave this line as it is',
        'print(read_sites("sites.txt"))'
      ),
      wrong: [
        { label: "keeps the line breaks", code: L('with open("sites.txt", "w", encoding="utf-8") as f:', R`    f.write("shop.example.test\n\nblog.example.test\n")`, 'def read_sites(path):', '    sites = []', '    with open(path, encoding="utf-8") as f:', '        for line in f:', '            sites.append(line)', '    return sites', 'print(read_sites("sites.txt"))') },
        { label: "keeps blank lines", code: L('with open("sites.txt", "w", encoding="utf-8") as f:', R`    f.write("shop.example.test\n\nblog.example.test\n")`, 'def read_sites(path):', '    sites = []', '    with open(path, encoding="utf-8") as f:', '        for line in f:', '            sites.append(line.strip())', '    return sites', 'print(read_sites("sites.txt"))') },
        { label: "ignores the path it was given", code: L('with open("sites.txt", "w", encoding="utf-8") as f:', R`    f.write("shop.example.test\n\nblog.example.test\n")`, 'def read_sites(path):', '    sites = []', '    with open("sites.txt", encoding="utf-8") as f:', '        for line in f:', '            name = line.strip()', '            if name != "":', '                sites.append(name)', '    return sites', 'print(read_sites("sites.txt"))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L(
          'with open("notes.txt", "w", encoding="utf-8") as f:',
          R`    f.write("first\n")`,
          '',
          'with open("notes.txt", "w", encoding="utf-8") as f:',
          R`    f.write("second\n")`,
          '',
          'with open("notes.txt", encoding="utf-8") as f:',
          '    print(f.read().strip())'
        ),
        options: ["second", "first\nsecond", "first", "An error"],
        answer: 0,
        explain: "Mode `\"w\"` empties the file before writing. The second `open` wiped `first`."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L(
          'with open("sites.txt", "w", encoding="utf-8") as f:',
          R`    f.write("shop\n")`,
          '',
          'with open("sites.txt", encoding="utf-8") as f:',
          '    for line in f:',
          '        print(line == "shop", line.strip() == "shop")'
        ),
        options: ["True True", "False True", "False False", "True False"],
        answer: 1,
        explain: "The line that was read is `\"shop\\n\"`, with the line break still on it. After `.strip()` it matches."
      },
      {
        q: "What does `with open(...) as f:` do for you?",
        options: ["Closes the file when the block ends, even after an error", "Makes the file read-only", "Reads the whole file into `f` as text", "Saves a backup copy first"],
        answer: 0,
        explain: "That is the job of a context manager. Without `with`, you have to call `f.close()` yourself and it is easy to miss."
      },
      {
        q: "A script should add one line to the end of an existing log file. Which mode?",
        options: ["`\"a\"`", "`\"w\"`", "`\"r\"`", "No mode"],
        answer: 0,
        explain: "`\"a\"` appends. `\"w\"` would empty the log first. `\"r\"` and no mode can only read."
      }
    ],
    keyIdeas: [
      "`with open(name, mode, encoding=\"utf-8\") as f:` opens a file and closes it for you.",
      "`\"w\"` empties the file first. `\"a\"` adds to the end. `\"r\"` is the default.",
      "Lines you read end with `\\n`: use `.strip()`. `write()` adds none: write `\\n` yourself."
    ]
  });

  /* ===================================================================== 4.2 */
  add({
    id: "4.2",
    title: "Paths",
    building: "The checker reads from a data folder and saves into a reports folder, with paths built safely.",
    idea: {
      text: L(
        "A [[path]] says where a file is. `Path` from the `pathlib` module holds one, and gives you tools to work with it.",
        "",
        "- `/` joins parts: `Path(\"data\") / \"sites.txt\"`",
        "- `.name`, `.stem`, `.suffix` and `.parent` pick the path apart.",
        "- `.exists()` asks if it is really there.",
        "- `.read_text()` and `.write_text()` open, read or write, and close in one step."
      ),
      example: L(
        'from pathlib import Path',
        '',
        'data_dir = Path("data")',
        'sites_file = data_dir / "sites.txt"',
        '',
        'print(sites_file)',
        'print(sites_file.name, sites_file.stem, sites_file.suffix)',
        'print(sites_file.parent)',
        'print(sites_file.exists())',
        '',
        'data_dir.mkdir(exist_ok=True)',
        R`sites_file.write_text("shop.example.test\n", encoding="utf-8")`,
        '',
        'print(sites_file.exists())',
        'print(sites_file.read_text(encoding="utf-8").strip())',
        'print(Path.cwd())'
      ),
      after: L(
        "`data/sites.txt` is a [[relative path]]: it starts from the [[working directory]], the folder the script was **started from**. `Path.cwd()` shows it. Here it is a temporary folder.",
        "",
        "An [[absolute path]] starts at the top of the disk, like `/home/me/checker/data/sites.txt`, and means the same place wherever you run from.",
        "",
        "- Writing a file does **not** make missing folders. `.mkdir(exist_ok=True)` makes one, and does nothing if it is already there. Add `parents=True` to make several levels.",
        "- A `Path` works anywhere a file name does: `open(sites_file, encoding=\"utf-8\")`."
      )
    },
    tryIt: {
      prompt: L(
        "- Delete the `data_dir.mkdir(exist_ok=True)` line. Read the error on the write.",
        '- Put it back. Add `print(Path("data") / "old" / "sites.txt")`. `/` can join many parts.',
        '- Add `print(Path("reports/2026/today.txt").parent.parent)`.'
      )
    },
    bug: {
      story: L(
        "Claude wrote code to save today's report into a `reports` folder. Run it: `FileNotFoundError`, on a line that is supposed to **make** the file.",
        "",
        "It should print:",
        "```",
        "Saved reports/today.txt",
        "shop.example.test: up",
        "```"
      ),
      code: L(
        'from pathlib import Path',
        '',
        'report_dir = Path("reports")',
        'report_file = report_dir / "today.txt"',
        '',
        R`report_file.write_text("shop.example.test: up\n", encoding="utf-8")`,
        '',
        'print("Saved", report_file)',
        'print(report_file.read_text(encoding="utf-8").strip())'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints both lines", check: R`return logs == ["Saved reports/today.txt", "shop.example.test: up"] or f"Printed: {logs}"` },
        { name: "The file is inside the reports folder", check: R`
          from pathlib import Path
          return Path("reports/today.txt").exists() or "There is no reports/today.txt. Keep the reports folder, and make it before writing"` }
      ],
      hints: [
        "The error names `reports/today.txt`. The file is not the problem. Does the `reports` folder exist yet?",
        "Before the `write_text` line, add: `report_dir.mkdir(exist_ok=True)`"
      ],
      fix: L(
        'from pathlib import Path',
        '',
        'report_dir = Path("reports")',
        'report_file = report_dir / "today.txt"',
        '',
        'report_dir.mkdir(exist_ok=True)',
        R`report_file.write_text("shop.example.test: up\n", encoding="utf-8")`,
        '',
        'print("Saved", report_file)',
        'print(report_file.read_text(encoding="utf-8").strip())'
      ),
      explain: "This one often works on the computer where the code was written, because the folder was already there, and fails on a fresh one. `FileNotFoundError` on a write nearly always means a missing folder. The other common cause of this error is a relative path with the script started from a different folder."
    },
    write: {
      task: L(
        "Write a function named `output_path` that takes `input_path`, a `Path`.",
        "",
        "It returns a new `Path`: same file name, but in the `reports` folder and ending in `.txt`.",
        "- `data/sites.json` becomes `reports/sites.txt`",
        "- `data/old/shops.csv` becomes `reports/shops.txt`",
        "",
        "It only builds the path. It does not make any file."
      ),
      starter: L(
        'from pathlib import Path',
        '',
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'print(output_path(Path("data/sites.json")))',
        'print(output_path(Path("data/old/shops.csv")))',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints reports/sites.txt, then reports/shops.txt", check: R`return logs == ["reports/sites.txt", "reports/shops.txt"] or f"Printed: {logs}"` },
        { name: "Returns a Path, not a string", check: R`
          from pathlib import Path
          r = capture(output_path, Path("data/sites.json"))
          return isinstance(r.value, Path) or f"It returned a {type(r.value).__name__}. Build it with Path(...) and /"` },
        { name: "Works for another file", check: R`
          from pathlib import Path
          r = capture(output_path, Path("in/api.results.csv"))
          return r.value == Path("reports/api.results.txt") or f"For in/api.results.csv it returned {r.value!r}"` }
      ],
      hints: [
        "`input_path.stem` is the file name without its ending: `sites` for `data/sites.json`.",
        'Join with `/`: `return Path("reports") / f"{input_path.stem}.txt"`'
      ],
      solution: L(
        'from pathlib import Path',
        '',
        '',
        'def output_path(input_path):',
        '    return Path("reports") / f"{input_path.stem}.txt"',
        '',
        '',
        '# Leave these lines as they are',
        'print(output_path(Path("data/sites.json")))',
        'print(output_path(Path("data/old/shops.csv")))'
      ),
      wrong: [
        { label: ".name keeps the old ending", code: L('from pathlib import Path', 'def output_path(input_path):', '    return Path("reports") / f"{input_path.name}.txt"', 'print(output_path(Path("data/sites.json")))', 'print(output_path(Path("data/old/shops.csv")))') },
        { label: "returns a string", code: L('from pathlib import Path', 'def output_path(input_path):', '    return "reports/" + input_path.stem + ".txt"', 'print(output_path(Path("data/sites.json")))', 'print(output_path(Path("data/old/shops.csv")))') },
        { label: "stays in the input folder", code: L('from pathlib import Path', 'def output_path(input_path):', '    return input_path.parent / f"{input_path.stem}.txt"', 'print(output_path(Path("data/sites.json")))', 'print(output_path(Path("data/old/shops.csv")))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('from pathlib import Path', '', 'p = Path("data") / "sites.json"', 'print(p.stem, p.suffix)'),
        options: ["sites .json", "sites.json data", "sites json", "data/sites .json"],
        answer: 0,
        explain: "`.stem` is the name without the ending. `.suffix` is the ending, with its dot."
      },
      {
        type: "predict",
        q: "This runs in an empty folder. What will it print?",
        code: L('from pathlib import Path', '', 'print("start")', 'Path("reports/today.txt").write_text("ok", encoding="utf-8")', 'print("saved")'),
        options: ["start\nsaved", "start, then a FileNotFoundError", "saved", "Just a FileNotFoundError. Nothing prints."],
        answer: 1,
        verify: { logs: ["start"], errorName: "FileNotFoundError" },
        explain: "Writing makes the file, not the folder. `reports` does not exist, so the write fails."
      },
      {
        q: "A script opens `data/sites.json`. Where does Python look for the `data` folder?",
        options: ["In the working directory: the folder the script was started from", "Always in the folder that holds the script file", "In your home folder", "In every folder on the disk"],
        answer: 0,
        explain: "A relative path starts from the working directory. Start the same script from another folder and it can fail with `FileNotFoundError`."
      },
      {
        q: "What does `folder.mkdir(exist_ok=True)` do when the folder is already there?",
        options: ["Nothing, and no error", "Raises a `FileExistsError`", "Empties the folder", "Makes a second folder with a new name"],
        answer: 0,
        explain: "`exist_ok=True` means: already there is fine. Without it, an existing folder is an error."
      }
    ],
    keyIdeas: [
      "`Path(\"data\") / \"sites.txt\"` builds a path. `.name`, `.stem`, `.suffix`, `.parent` take it apart.",
      "A relative path starts from the working directory: where the script was started.",
      "Writing a file does not make folders. Call `.mkdir(exist_ok=True)` first."
    ]
  });

  /* ===================================================================== 4.3 */
  add({
    id: "4.3",
    title: "Reading JSON",
    building: "The checker loads its list of sites, with their settings, from a JSON file.",
    idea: {
      text: L(
        "[[JSON]] is a text format for data. A JSON file is only text until you [[parse]] it: turn it into Python values.",
        "",
        "- `json.load(f)` parses an open **file**.",
        "- `json.loads(text)` parses a **string**. The `s` is for string.",
        "",
        "What you get back: `{ }` becomes a dict, `[ ]` becomes a list, `true` / `false` become `True` / `False`, and `null` becomes `None`."
      ),
      example: L(
        'import json',
        'from pathlib import Path',
        '',
        '# Setup: the file the checker reads',
        'Path("sites.json").write_text(',
        `    '[{"site": "shop.example.test", "timeout": 5, "active": true},'`,
        `    ' {"site": "blog.example.test", "timeout": null, "active": false}]',`,
        '    encoding="utf-8",',
        ')',
        '',
        'with open("sites.json", encoding="utf-8") as f:',
        '    sites = json.load(f)',
        '',
        'print(type(sites))',
        'print(sites[0])',
        'print(sites[1]["timeout"])',
        '',
        'for entry in sites:',
        '    if entry["active"]:',
        '        print("Check", entry["site"])'
      ),
      after: L(
        "After parsing, it is the list of dicts from Unit 2. Everything you know about lists and dicts applies.",
        "",
        "JSON is strict. Each of these is a `JSONDecodeError`:",
        "- single quotes: `{'site': 'shop'}`",
        "- a comma after the last item: `[1, 2,]`",
        "- a comment",
        "",
        "The error message gives the line and column where parsing stopped.",
        "",
        "The file decides the shape. Before you trust code that reads JSON, print `type(data)` and one item."
      )
    },
    tryIt: {
      prompt: L(
        "- In the setup text, change `true` to `True`. Read the error: that is not JSON.",
        "- Put it back. Add a comma right before the final `]`. Read the error.",
        `- Put it back. Add \`print(json.loads('{"up": true}'))\` at the end.`
      )
    },
    bug: {
      story: L(
        "Claude wrote code to list each site and its timeout. Run it: `TypeError: string indices must be integers`.",
        "",
        "It should print:",
        "```",
        "shop.example.test 5",
        "blog.example.test 10",
        "```"
      ),
      code: L(
        'import json',
        'from pathlib import Path',
        '',
        '# Setup: the file the checker reads. Leave these lines.',
        'Path("sites.json").write_text(',
        `    '[{"site": "shop.example.test", "timeout": 5},'`,
        `    ' {"site": "blog.example.test", "timeout": 10}]',`,
        '    encoding="utf-8",',
        ')',
        '',
        'with open("sites.json", encoding="utf-8") as f:',
        '    sites = f.read()',
        '',
        'for entry in sites:',
        '    print(entry["site"], entry["timeout"])'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints both sites with their timeouts", check: R`return logs == ["shop.example.test 5", "blog.example.test 10"] or f"Printed: {logs}"` },
        { name: "`sites` is a list of dicts, not text", check: R`
          value = ns.get("sites")
          return (isinstance(value, list) and len(value) == 2 and isinstance(value[0], dict)) or f"sites is a {type(value).__name__}. It should be a list of dicts"` }
      ],
      hints: [
        "Add `print(type(sites))` under the `with` block. `f.read()` gives text, so the loop walks over single characters.",
        "Parse it: replace `sites = f.read()` with `sites = json.load(f)`."
      ],
      fix: L(
        'import json',
        'from pathlib import Path',
        '',
        '# Setup: the file the checker reads. Leave these lines.',
        'Path("sites.json").write_text(',
        `    '[{"site": "shop.example.test", "timeout": 5},'`,
        `    ' {"site": "blog.example.test", "timeout": 10}]',`,
        '    encoding="utf-8",',
        ')',
        '',
        'with open("sites.json", encoding="utf-8") as f:',
        '    sites = json.load(f)',
        '',
        'for entry in sites:',
        '    print(entry["site"], entry["timeout"])'
      ),
      explain: "The file was read but never parsed, so `sites` was one long string. A loop over a string gives one character at a time, and `\"[\"[\"site\"]` makes no sense. When you see `string indices must be integers`, check whether text that looks like data was ever parsed. `json.loads(f.read())` would also fix it."
    },
    write: {
      task: L(
        "Write a function named `load_active` that takes `path`.",
        "- It reads the JSON file at that path. The file holds a list of dicts.",
        "- It returns a list of the **site names** whose `\"active\"` value is `True`.",
        "",
        "Leave the setup lines and the last line as they are."
      ),
      starter: L(
        'import json',
        'from pathlib import Path',
        '',
        '# Setup: the file the checker reads. Leave these lines.',
        'Path("sites.json").write_text(',
        `    '[{"site": "shop.example.test", "active": true},'`,
        `    ' {"site": "blog.example.test", "active": false},'`,
        `    ' {"site": "docs.example.test", "active": true}]',`,
        '    encoding="utf-8",',
        ')',
        '',
        '# Write your function here',
        '',
        '',
        '# Leave this line as it is',
        'print(load_active("sites.json"))',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the two active names", check: R`return logs == ["['shop.example.test', 'docs.example.test']"] or f"Printed: {logs}"` },
        { name: "Works for another file", check: R`
          import json
          with open("other.json", "w", encoding="utf-8") as f:
              json.dump([{"site": "a.example.test", "active": False}, {"site": "b.example.test", "active": True}], f)
          r = capture(load_active, "other.json")
          if r.error:
              return r.error["name"] + ": " + r.error["message"]
          return r.value == ["b.example.test"] or f"For another file it returned {r.value!r}"` },
        { name: "The function prints nothing itself", check: R`return capture(load_active, "sites.json").logs == [] or "load_active should return the list, not print it"` }
      ],
      hints: [
        "Open the file with `with open(path, encoding=\"utf-8\") as f:` and parse it: `sites = json.load(f)`.",
        "Then a comprehension does the rest: `return [entry[\"site\"] for entry in sites if entry[\"active\"]]`. A loop with `append` works too."
      ],
      solution: L(
        'import json',
        'from pathlib import Path',
        '',
        '# Setup: the file the checker reads. Leave these lines.',
        'Path("sites.json").write_text(',
        `    '[{"site": "shop.example.test", "active": true},'`,
        `    ' {"site": "blog.example.test", "active": false},'`,
        `    ' {"site": "docs.example.test", "active": true}]',`,
        '    encoding="utf-8",',
        ')',
        '',
        '',
        'def load_active(path):',
        '    with open(path, encoding="utf-8") as f:',
        '        sites = json.load(f)',
        '    return [entry["site"] for entry in sites if entry["active"]]',
        '',
        '',
        '# Leave this line as it is',
        'print(load_active("sites.json"))'
      ),
      wrong: [
        { label: "returns every site", code: L('import json', 'from pathlib import Path', `Path("sites.json").write_text('[{"site": "shop.example.test", "active": true}, {"site": "blog.example.test", "active": false}, {"site": "docs.example.test", "active": true}]', encoding="utf-8")`, 'def load_active(path):', '    with open(path, encoding="utf-8") as f:', '        sites = json.load(f)', '    return [entry["site"] for entry in sites]', 'print(load_active("sites.json"))') },
        { label: "returns the dicts, not the names", code: L('import json', 'from pathlib import Path', `Path("sites.json").write_text('[{"site": "shop.example.test", "active": true}, {"site": "blog.example.test", "active": false}, {"site": "docs.example.test", "active": true}]', encoding="utf-8")`, 'def load_active(path):', '    with open(path, encoding="utf-8") as f:', '        sites = json.load(f)', '    return [entry for entry in sites if entry["active"]]', 'print(load_active("sites.json"))') },
        { label: "compares with the text \"true\"", code: L('import json', 'from pathlib import Path', `Path("sites.json").write_text('[{"site": "shop.example.test", "active": true}, {"site": "blog.example.test", "active": false}, {"site": "docs.example.test", "active": true}]', encoding="utf-8")`, 'def load_active(path):', '    with open(path, encoding="utf-8") as f:', '        sites = json.load(f)', '    return [entry["site"] for entry in sites if entry["active"] == "true"]', 'print(load_active("sites.json"))') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('import json', '', `data = json.loads('{"up": true, "note": null}')`, 'print(data["up"], data["note"])'),
        options: ["True None", "true null", "up note", "An error"],
        answer: 0,
        explain: "Parsing turns JSON's `true` into `True` and `null` into `None`."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('import json', '', 'print("start")', `data = json.loads("{'site': 'shop'}")`, 'print(data)'),
        options: ["start\n{'site': 'shop'}", "start, then a JSONDecodeError", "{'site': 'shop'}", "start\nNone"],
        answer: 1,
        verify: { logs: ["start"], errorName: "JSONDecodeError" },
        explain: "JSON allows only double quotes. Single quotes make the text invalid, and parsing fails."
      },
      {
        q: "What is the difference between `json.load` and `json.loads`?",
        options: ["`load` reads from an open file. `loads` reads from a string.", "`loads` reads several files at once", "`load` is for lists, `loads` is for dicts", "There is none"],
        answer: 0,
        explain: "The `s` stands for string. `json.loads(\"sites.json\")` is a common mistake: it tries to parse the file **name** as JSON."
      },
      {
        q: "A JSON file starts with `[` and ends with `]`. What does `json.load` give you?",
        options: ["A list", "A dict", "A string", "A `Path`"],
        answer: 0,
        explain: "Square brackets are a JSON array, which becomes a Python list. Curly braces would give a dict."
      }
    ],
    keyIdeas: [
      "`json.load(f)` parses a file. `json.loads(text)` parses a string.",
      "You get plain dicts, lists, text, numbers, `True` / `False` and `None`.",
      "Text that was never parsed is still a string. Check with `type(data)`."
    ]
  });

  /* ===================================================================== 4.4 */
  add({
    id: "4.4",
    title: "Writing JSON",
    building: "The checker saves its results as JSON, so another script can read them later.",
    idea: {
      text: L(
        "Going the other way is called [[serialize]]: turn Python values into JSON text.",
        "",
        "- `json.dump(data, f)` writes to an open **file**.",
        "- `json.dumps(data)` gives you a **string**.",
        "",
        "`indent=2` spreads the output over lines so a person can read it. The data is the same."
      ),
      example: L(
        'import json',
        '',
        'results = [',
        '    {"site": "shop.example.test", "status": 200, "up": True, "error": None},',
        '    {"site": "blog.example.test", "status": 404, "up": False, "error": "Not Found"},',
        ']',
        '',
        'with open("results.json", "w", encoding="utf-8") as f:',
        '    json.dump(results, f, indent=2)',
        '',
        'with open("results.json", encoding="utf-8") as f:',
        '    print(f.read())',
        '',
        'text = json.dumps(results[0])',
        'print(text)',
        'print(type(text))'
      ),
      after: L(
        "JSON can only hold dicts, lists, text, numbers, `True` / `False` and `None`.",
        "",
        "Anything else is a `TypeError`: `Object of type ... is not JSON serializable`. The usual three are a date, a set and a `Path`. Convert first: `str(path)`, `list(my_set)`, or `.isoformat()` on a date.",
        "",
        "**Never build JSON by hand** with `str()` or an f-string. `str(results)` looks close, but it uses single quotes, `True` and `None`. That is not JSON, and the next reader fails."
      )
    },
    tryIt: {
      prompt: L(
        "- Remove `indent=2`. Same data, one long line.",
        '- Add `"tags": {"shop", "main"}` to the first dict. Read the error.',
        "- Remove it. Add `print(str(results[0]))` at the end and compare with the line above it."
      )
    },
    bug: {
      story: L(
        "Claude wrote code to save the results, and a second part that reads them back for the report. Run it: the save seems fine, then the read fails with `JSONDecodeError`.",
        "",
        "It should print `2 results saved`.",
        "",
        "> The error is on the reading line. The mistake is earlier."
      ),
      code: L(
        'import json',
        '',
        'results = [',
        '    {"site": "shop.example.test", "status": 200, "up": True},',
        '    {"site": "blog.example.test", "status": 404, "up": False},',
        ']',
        '',
        'with open("results.json", "w", encoding="utf-8") as f:',
        '    f.write(str(results))',
        '',
        '# The report script reads it back',
        'with open("results.json", encoding="utf-8") as f:',
        '    saved = json.load(f)',
        '',
        'print(len(saved), "results saved")'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: 2 results saved", check: R`return logs == ["2 results saved"] or f"Printed: {logs}"` },
        { name: "results.json is valid JSON with the same data", check: R`
          import json
          try:
              with open("results.json", encoding="utf-8") as f:
                  data = json.load(f)
          except FileNotFoundError:
              return "There is no results.json"
          except json.JSONDecodeError:
              return "results.json is not valid JSON"
          return data == results or "The file does not hold the same data as results"` }
      ],
      hints: [
        "Add `print(str(results))` and look at the quotes and at `True`. Is that JSON?",
        "Replace `f.write(str(results))` with `json.dump(results, f, indent=2)`."
      ],
      fix: L(
        'import json',
        '',
        'results = [',
        '    {"site": "shop.example.test", "status": 200, "up": True},',
        '    {"site": "blog.example.test", "status": 404, "up": False},',
        ']',
        '',
        'with open("results.json", "w", encoding="utf-8") as f:',
        '    json.dump(results, f, indent=2)',
        '',
        '# The report script reads it back',
        'with open("results.json", encoding="utf-8") as f:',
        '    saved = json.load(f)',
        '',
        'print(len(saved), "results saved")'
      ),
      explain: "The write succeeded and produced a broken file. The error only showed up when something read it, which in real work can be another program, days later. When code writes a `.json` file, check that it goes through `json.dump` or `json.dumps`. Then open the file once and look at it."
    },
    write: {
      task: L(
        "Write a function named `save_results` with two parameters: `results` and `path`.",
        "- It writes `results` to that file as JSON, with `indent=2`.",
        "",
        "Leave the other lines as they are."
      ),
      starter: L(
        'import json',
        '',
        'results = [',
        '    {"site": "shop.example.test", "up": True},',
        '    {"site": "blog.example.test", "up": False},',
        ']',
        '',
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'save_results(results, "results.json")',
        'with open("results.json", encoding="utf-8") as f:',
        '    print(len(json.load(f)), "saved")',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: 2 saved", check: R`return logs == ["2 saved"] or f"Printed: {logs}"` },
        { name: "Writes other data to another path, and it reads back the same", check: R`
          import json
          data = [{"site": "api.example.test", "up": True, "error": None}]
          r = capture(save_results, data, "other.json")
          if r.error:
              return r.error["name"] + ": " + r.error["message"]
          try:
              with open("other.json", encoding="utf-8") as f:
                  back = json.load(f)
          except FileNotFoundError:
              return "It did not write to the path it was given"
          except json.JSONDecodeError:
              return "The file it wrote is not valid JSON"
          return back == data or f"Read back: {back!r}"` },
        { name: "Uses indent=2", check: R`
          import json
          capture(save_results, [{"site": "api.example.test"}], "indent.json")
          try:
              with open("indent.json", encoding="utf-8") as f:
                  text = f.read()
          except FileNotFoundError:
              return "It did not write to the path it was given"
          return text == json.dumps([{"site": "api.example.test"}], indent=2) or "The file is not laid out with indent=2"` }
      ],
      hints: [
        "Open the file for writing: `with open(path, \"w\", encoding=\"utf-8\") as f:`",
        "Inside the block: `json.dump(results, f, indent=2)`. The function needs no `return`."
      ],
      solution: L(
        'import json',
        '',
        'results = [',
        '    {"site": "shop.example.test", "up": True},',
        '    {"site": "blog.example.test", "up": False},',
        ']',
        '',
        '',
        'def save_results(results, path):',
        '    with open(path, "w", encoding="utf-8") as f:',
        '        json.dump(results, f, indent=2)',
        '',
        '',
        '# Leave these lines as they are',
        'save_results(results, "results.json")',
        'with open("results.json", encoding="utf-8") as f:',
        '    print(len(json.load(f)), "saved")'
      ),
      wrong: [
        { label: "no indent", code: L('import json', 'results = [{"site": "shop.example.test", "up": True}, {"site": "blog.example.test", "up": False}]', 'def save_results(results, path):', '    with open(path, "w", encoding="utf-8") as f:', '        json.dump(results, f)', 'save_results(results, "results.json")', 'with open("results.json", encoding="utf-8") as f:', '    print(len(json.load(f)), "saved")') },
        { label: "writes str(results)", code: L('import json', 'results = [{"site": "shop.example.test", "up": True}, {"site": "blog.example.test", "up": False}]', 'def save_results(results, path):', '    with open(path, "w", encoding="utf-8") as f:', '        f.write(str(results))', 'save_results(results, "results.json")', 'with open("results.json", encoding="utf-8") as f:', '    print(len(json.load(f)), "saved")') },
        { label: "ignores the path it was given", code: L('import json', 'results = [{"site": "shop.example.test", "up": True}, {"site": "blog.example.test", "up": False}]', 'def save_results(results, path):', '    with open("results.json", "w", encoding="utf-8") as f:', '        json.dump(results, f, indent=2)', 'save_results(results, "results.json")', 'with open("results.json", encoding="utf-8") as f:', '    print(len(json.load(f)), "saved")') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('import json', '', 'print(json.dumps({"up": True, "note": None}))'),
        options: ['{"up": true, "note": null}', "{'up': True, 'note': None}", '{"up": True, "note": None}', "An error"],
        answer: 0,
        explain: "`dumps` writes JSON: double quotes, `true`, `null`. The second option is what `str()` gives, and it is not JSON."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('import json', '', 'print("start")', 'print(json.dumps({"tags": {"shop", "main"}}))'),
        options: ['start\n{"tags": ["shop", "main"]}', "start, then a TypeError", 'start\n{"tags": {"shop", "main"}}', "Just a TypeError. Nothing prints."],
        answer: 1,
        verify: { logs: ["start"], errorName: "TypeError" },
        explain: "`{\"shop\", \"main\"}` is a set, and JSON has no sets. The message says `Object of type set is not JSON serializable`. Convert it with `list(...)` first."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('import json', '', 'text = json.dumps({"status": 200})', 'back = json.loads(text)', 'print(type(text).__name__, type(back).__name__)'),
        options: ["str dict", "dict dict", "str str", "dict str"],
        answer: 0,
        explain: "`dumps` gives text. `loads` parses text back into a dict."
      },
      {
        q: "Why is `f.write(str(data))` the wrong way to save a `.json` file?",
        options: ["`str()` gives Python's own text form: single quotes, `True`, `None`. That is not valid JSON.", "It is slower than `json.dump`", "`f.write` can only write numbers", "It writes the data twice"],
        answer: 0,
        explain: "The file gets written without any error. It fails later, when something tries to parse it."
      }
    ],
    keyIdeas: [
      "`json.dump(data, f, indent=2)` writes a file. `json.dumps(data)` gives a string.",
      "Only dicts, lists, text, numbers, `True` / `False`, `None`. Convert dates, sets and paths first.",
      "Never build JSON with `str()` or f-strings. Always go through the `json` module."
    ]
  });

  /* ===================================================================== 4.5 */
  add({
    id: "4.5",
    title: "CSV",
    building: "The checker reads results from a spreadsheet export, and writes a report a spreadsheet can open.",
    idea: {
      text: L(
        "[[CSV]] is a text format for tables: one row per line, values separated by commas. The first line usually holds the column names.",
        "",
        "- `csv.DictReader(f)` reads each row as a dict, with the column names as keys.",
        "- `csv.DictWriter(f, fieldnames=[...])` writes dicts as rows.",
        "",
        "**Every value you read from CSV is text.** `200` arrives as `\"200\"`."
      ),
      example: L(
        'import csv',
        'from pathlib import Path',
        '',
        '# Setup: the file this lesson reads',
        'Path("results.csv").write_text(',
        R`    "site,status,seconds\n"`,
        R`    "shop.example.test,200,0.4\n"`,
        R`    "blog.example.test,404,1.3\n",`,
        '    encoding="utf-8",',
        ')',
        '',
        'with open("results.csv", newline="", encoding="utf-8") as f:',
        '    rows = list(csv.DictReader(f))',
        '',
        'print(rows[0])',
        'print(type(rows[0]["status"]))',
        '',
        'for row in rows:',
        '    if int(row["status"]) >= 400:',
        '        print(row["site"], "is down")',
        '',
        'with open("down.csv", "w", newline="", encoding="utf-8") as f:',
        '    writer = csv.DictWriter(f, fieldnames=["site", "status"])',
        '    writer.writeheader()',
        '    writer.writerow({"site": "blog.example.test", "status": 404})',
        '',
        'print(Path("down.csv").read_text(encoding="utf-8").splitlines())'
      ),
      after: L(
        "- Convert before you do math or compare: `int(row[\"status\"])`, `float(row[\"seconds\"])`.",
        "- `list(...)` around the reader collects all rows while the file is still open.",
        "- `newline=\"\"` in `open` is what the `csv` module asks for. Without it, some computers write a blank line between rows.",
        "- `fieldnames` sets the columns and their order. `writeheader()` writes the first line. `writerows(list_of_dicts)` writes many rows at once.",
        "",
        "**Don't split lines on commas yourself.** A value can hold a comma inside quotes, like `\"Shop, main site\"`. The `csv` module handles that."
      )
    },
    tryIt: {
      prompt: L(
        '- Remove `int( )` around `row["status"]`. Read the error.',
        '- Put it back. Add `print(rows[1]["seconds"] * 2)`. Text times 2 repeats the text.',
        "- Delete the `writer.writeheader()` line. What is missing from the last output?"
      )
    },
    bug: {
      story: L(
        "Claude wrote code to list the sites that are down, from a CSV export. Run it: a `TypeError` on the comparison.",
        "",
        "It should print:",
        "```",
        "Down: blog.example.test",
        "Down: docs.example.test",
        "```"
      ),
      code: L(
        'import csv',
        'from pathlib import Path',
        '',
        '# Setup: the export this lesson reads. Leave these lines.',
        'Path("results.csv").write_text(',
        R`    "site,status\n"`,
        R`    "shop.example.test,200\n"`,
        R`    "blog.example.test,404\n"`,
        R`    "docs.example.test,503\n",`,
        '    encoding="utf-8",',
        ')',
        '',
        'with open("results.csv", newline="", encoding="utf-8") as f:',
        '    rows = list(csv.DictReader(f))',
        '',
        'for row in rows:',
        '    if row["status"] >= 400:',
        '        print("Down:", row["site"])'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the two sites that are down", check: R`return logs == ["Down: blog.example.test", "Down: docs.example.test"] or f"Printed: {logs}"` },
        { name: "Compares numbers, not text (a status of 99 is not down)", check: R`
          r = run_edited(lambda code: code.replace("shop.example.test,200", "shop.example.test,99"))
          return r.logs == ["Down: blog.example.test", "Down: docs.example.test"] or f"With a status of 99 for the shop it printed: {r.logs}"` }
      ],
      hints: [
        "The error says `'>=' not supported between instances of 'str' and 'int'`. Which side is the `str`?",
        "Convert the value from the file: `if int(row[\"status\"]) >= 400:`"
      ],
      fix: L(
        'import csv',
        'from pathlib import Path',
        '',
        '# Setup: the export this lesson reads. Leave these lines.',
        'Path("results.csv").write_text(',
        R`    "site,status\n"`,
        R`    "shop.example.test,200\n"`,
        R`    "blog.example.test,404\n"`,
        R`    "docs.example.test,503\n",`,
        '    encoding="utf-8",',
        ')',
        '',
        'with open("results.csv", newline="", encoding="utf-8") as f:',
        '    rows = list(csv.DictReader(f))',
        '',
        'for row in rows:',
        '    if int(row["status"]) >= 400:',
        '        print("Down:", row["site"])'
      ),
      explain: "This time Python stopped with an error, which is the lucky case. Changing `400` to `\"400\"` would also make the error go away, and then the code compares **text**, letter by letter: `\"99\" >= \"400\"` is `True`. That version runs, and is wrong. With CSV, convert each number right after you read it."
    },
    write: {
      task: L(
        "Write a function named `save_csv` with two parameters: `results` (a list of dicts) and `path`.",
        "",
        "It writes a CSV file with the columns `site` and `status`, in that order, with a header line.",
        "",
        "It should print:",
        "```",
        "site,status",
        "shop.example.test,200",
        "blog.example.test,404",
        "```"
      ),
      starter: L(
        'import csv',
        '',
        'results = [',
        '    {"site": "shop.example.test", "status": 200},',
        '    {"site": "blog.example.test", "status": 404},',
        ']',
        '',
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'save_csv(results, "report.csv")',
        'with open("report.csv", encoding="utf-8") as f:',
        '    for line in f:',
        '        print(line.strip())',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the header and both rows", check: R`return logs == ["site,status", "shop.example.test,200", "blog.example.test,404"] or f"Printed: {logs}"` },
        { name: "Writes other data to another path, and it reads back as rows", check: R`
          import csv
          r = capture(save_csv, [{"site": "api.example.test", "status": 301}], "other.csv")
          if r.error:
              return r.error["name"] + ": " + r.error["message"]
          try:
              with open("other.csv", newline="", encoding="utf-8") as f:
                  back = [dict(row) for row in csv.DictReader(f)]
          except FileNotFoundError:
              return "It did not write to the path it was given"
          return back == [{"site": "api.example.test", "status": "301"}] or f"Read back: {back!r}"` },
        { name: "The function prints nothing itself", check: R`return capture(save_csv, [], "empty.csv").logs == [] or "save_csv should only write the file"` }
      ],
      hints: [
        "Open with `with open(path, \"w\", newline=\"\", encoding=\"utf-8\") as f:` then make the writer: `writer = csv.DictWriter(f, fieldnames=[\"site\", \"status\"])`.",
        "Two more lines inside the block: `writer.writeheader()` and `writer.writerows(results)`."
      ],
      solution: L(
        'import csv',
        '',
        'results = [',
        '    {"site": "shop.example.test", "status": 200},',
        '    {"site": "blog.example.test", "status": 404},',
        ']',
        '',
        '',
        'def save_csv(results, path):',
        '    with open(path, "w", newline="", encoding="utf-8") as f:',
        '        writer = csv.DictWriter(f, fieldnames=["site", "status"])',
        '        writer.writeheader()',
        '        writer.writerows(results)',
        '',
        '',
        '# Leave these lines as they are',
        'save_csv(results, "report.csv")',
        'with open("report.csv", encoding="utf-8") as f:',
        '    for line in f:',
        '        print(line.strip())'
      ),
      wrong: [
        { label: "no header line", code: L('import csv', 'results = [{"site": "shop.example.test", "status": 200}, {"site": "blog.example.test", "status": 404}]', 'def save_csv(results, path):', '    with open(path, "w", newline="", encoding="utf-8") as f:', '        writer = csv.DictWriter(f, fieldnames=["site", "status"])', '        writer.writerows(results)', 'save_csv(results, "report.csv")', 'with open("report.csv", encoding="utf-8") as f:', '    for line in f:', '        print(line.strip())') },
        { label: "columns in the wrong order", code: L('import csv', 'results = [{"site": "shop.example.test", "status": 200}, {"site": "blog.example.test", "status": 404}]', 'def save_csv(results, path):', '    with open(path, "w", newline="", encoding="utf-8") as f:', '        writer = csv.DictWriter(f, fieldnames=["status", "site"])', '        writer.writeheader()', '        writer.writerows(results)', 'save_csv(results, "report.csv")', 'with open("report.csv", encoding="utf-8") as f:', '    for line in f:', '        print(line.strip())') },
        { label: "ignores the path it was given", code: L('import csv', 'results = [{"site": "shop.example.test", "status": 200}, {"site": "blog.example.test", "status": 404}]', 'def save_csv(results, path):', '    with open("report.csv", "w", newline="", encoding="utf-8") as f:', '        writer = csv.DictWriter(f, fieldnames=["site", "status"])', '        writer.writeheader()', '        writer.writerows(results)', 'save_csv(results, "report.csv")', 'with open("report.csv", encoding="utf-8") as f:', '    for line in f:', '        print(line.strip())') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L(
          'import csv',
          'from pathlib import Path',
          '',
          R`Path("r.csv").write_text("site,status\nshop,200\n", encoding="utf-8")`,
          '',
          'with open("r.csv", newline="", encoding="utf-8") as f:',
          '    rows = list(csv.DictReader(f))',
          '',
          'print(rows[0]["status"] + rows[0]["status"])'
        ),
        options: ["400", "200200", "200", "An error"],
        answer: 1,
        explain: "Values from CSV are text. `\"200\" + \"200\"` joins them. Convert with `int()` to add."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L(
          'import csv',
          'from pathlib import Path',
          '',
          R`Path("r.csv").write_text("site,status\nshop,200\nblog,404\n", encoding="utf-8")`,
          '',
          'with open("r.csv", newline="", encoding="utf-8") as f:',
          '    rows = list(csv.DictReader(f))',
          '',
          'print(len(rows))'
        ),
        options: ["2", "3", "1", "6"],
        answer: 0,
        explain: "`DictReader` uses the first line for the column names. It is not counted as a row."
      },
      {
        q: "Why use the `csv` module and not `line.split(\",\")`?",
        options: ["A value can hold a comma inside quotes, and `split` would cut it in two", "`split` only works on numbers", "The `csv` module converts numbers for you", "`split` can't read files with more than 100 lines"],
        answer: 0,
        explain: "`\"Shop, main site\",200` is two values. `split(\",\")` sees three. The `csv` module follows the quoting rules, and still gives you text for every value."
      },
      {
        q: "What does `writer.writeheader()` write?",
        options: ["One line with the column names from `fieldnames`", "The whole file", "A blank line", "The name of the file"],
        answer: 0,
        explain: "Without it the file has data rows only, and the next reader takes the first data row for the column names."
      }
    ],
    keyIdeas: [
      "`csv.DictReader(f)` gives one dict per row. Every value is text: convert with `int()` or `float()`.",
      "`csv.DictWriter(f, fieldnames=[...])`, then `writeheader()` and `writerows(...)`.",
      "Open CSV files with `newline=\"\"`. Never split on commas yourself."
    ]
  });
})();
