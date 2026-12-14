/* Unit 7: SQL
   Authoring notes: see the top of unit1.js. In short:
   - Code samples use L(...), one string per line of Python. Lines that mix both kinds of
     quotes are written with backticks.
   - Checks are Python in R`...`. Return True to pass, or a string that says what's wrong.
   - Every run starts with a fresh "checker.db" in its folder (see CHECKER_SQL in
     harness.py): a `sites` table with 4 rows and a `checks` table with 9 rows.
   - Lessons that are only about SQL use sqlFrame(): the same few Python lines around a
     query. The learner edits the query.
   - Don't name lesson variables logs, out, entries, errors, src, ns or re.
   - No comparisons with other programming languages anywhere in this course.
*/
(function () {
  const L = JSC.lines;
  const R = String.raw;
  const add = JSC.course.addLesson;

  const NO_ERRORS = { name: "No errors", check: R`return not errors or "There's still an error: " + errors[0]["name"] + ": " + errors[0]["message"]` };

  // The Python lines around a query, for lessons that are only about the SQL.
  function sqlFrame() {
    const query = Array.prototype.slice.call(arguments);
    return L.apply(null, [
      'import sqlite3',
      '',
      'conn = sqlite3.connect("checker.db")',
      '',
      'query = """'
    ].concat(query, [
      '"""',
      '',
      'for row in conn.execute(query):',
      '    print(row)'
    ]));
  }

  const USES_QUERY = { name: "The rows come from your query", check: R`return (isinstance(ns.get("query"), str) and len(re.findall(r'\bprint\(', src)) == 1) or "Keep the Python lines as they were, and change only the text of query"` };

  /* ===================================================================== 7.1 */
  add({
    id: "7.1",
    title: "Tables and SELECT",
    building: "The checker's data moves into a database. First step: look at what is in it.",
    idea: {
      text: L(
        "A [[database]] keeps data in [[table]]s. A table has named **columns**, and one **row** per thing.",
        "",
        "[[SQL]] is the language for asking a database questions. One question is a [[query]].",
        "",
        "`SELECT` names the columns you want. `FROM` names the table."
      ),
      example: sqlFrame(
        'SELECT name, active',
        'FROM sites'
      ),
      after: L(
        "> The Python lines around the query are explained in lesson 7.3. For now, change only the SQL between the triple quotes. Every Run starts with a fresh copy of the database.",
        "",
        "The database has two tables:",
        "- `sites`: `id`, `name`, `active` (1 or 0). 4 rows.",
        "- `checks`: `id`, `site_id`, `status`, `seconds`, `checked_at`. 9 rows.",
        "",
        "Each table has an `id` column that is its [[primary key]]: a value that is different for every row.",
        "",
        "- Each row arrives in Python as a [[tuple]]: values in round brackets, in the order you asked for. A row with one value prints as `(4,)`.",
        "- `SELECT *` means every column. Fine for a quick look. In code, name the columns.",
        "- `LIMIT 3` at the end gives the first 3 rows only.",
        "- `SELECT COUNT(*) FROM checks` counts rows.",
        "- SQL keywords are written in capitals by habit. The database doesn't care."
      )
    },
    tryIt: {
      prompt: L(
        "- Change the query to `SELECT * FROM checks`. Which value in each row is which column?",
        "- Add a third line: `LIMIT 3`.",
        "- Try `SELECT COUNT(*) FROM checks`."
      )
    },
    bug: {
      story: L(
        "Claude wrote a query to list the sites. Run it: `no such column: site_name`.",
        "",
        "Claude never saw the database, so it guessed the column names. The real ones are in step 2.",
        "",
        "It should print:",
        "```",
        "('shop.example.test', 1)",
        "('blog.example.test', 1)",
        "('docs.example.test', 1)",
        "('old.example.test', 0)",
        "```"
      ),
      code: sqlFrame(
        'SELECT site_name, is_active',
        'FROM sites'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the four sites with their active value", check: R`return logs == ["('shop.example.test', 1)", "('blog.example.test', 1)", "('docs.example.test', 1)", "('old.example.test', 0)"] or f"Printed: {logs}"` },
        USES_QUERY
      ],
      hints: [
        "The `sites` table has the columns `id`, `name` and `active`.",
        "Change the first line of the query to `SELECT name, active`. After fixing the first name, the error moves to the second one."
      ],
      fix: sqlFrame(
        'SELECT name, active',
        'FROM sites'
      ),
      explain: "AI writes SQL that looks right for a database it has never seen. `site_name` is a sensible guess, and it is wrong. When you ask for a query, paste in the table definitions (lesson 7.7 shows what they look like). When you review one, check every table and column name against the real ones."
    },
    write: {
      task: L(
        "Write a query that gives the `status` and `seconds` columns of the `checks` table, for the first 3 rows only.",
        "",
        "It should print:",
        "```",
        "(200, 0.4)",
        "(200, 1.1)",
        "(500, 2.6)",
        "```"
      ),
      starter: sqlFrame(
        '',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints status and seconds for the first three checks", check: R`return logs == ["(200, 0.4)", "(200, 1.1)", "(500, 2.6)"] or f"Printed: {logs}"` },
        USES_QUERY
      ],
      hints: [
        "Three lines: `SELECT` with the two column names, `FROM` with the table, `LIMIT` with the number.",
        "`SELECT status, seconds` then `FROM checks` then `LIMIT 3`."
      ],
      solution: sqlFrame(
        'SELECT status, seconds',
        'FROM checks',
        'LIMIT 3'
      ),
      wrong: [
        { label: "SELECT * gives every column", code: sqlFrame('SELECT *', 'FROM checks', 'LIMIT 3') },
        { label: "no LIMIT", code: sqlFrame('SELECT status, seconds', 'FROM checks') },
        { label: "columns in the other order", code: sqlFrame('SELECT seconds, status', 'FROM checks', 'LIMIT 3') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "The `checks` table has 9 rows. What will this print?",
        code: sqlFrame('SELECT COUNT(*)', 'FROM checks'),
        options: ["(9,)", "9", "[9]", "(9)"],
        answer: 0,
        explain: "`COUNT(*)` gives one row with one value. A row is a tuple, and a one-value tuple prints with a trailing comma."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: sqlFrame('SELECT name', 'FROM sites', 'ORDER BY id', 'LIMIT 2'),
        options: ["('shop.example.test',)\n('blog.example.test',)", "shop.example.test\nblog.example.test", "('shop.example.test', 'blog.example.test')", "(1, 'shop.example.test', 1)\n(2, 'blog.example.test', 1)"],
        answer: 0,
        explain: "Two rows, one column each. Each row is its own tuple. `ORDER BY id` (lesson 7.2) fixes which two come first: without it, the database may hand rows back in any order."
      },
      {
        q: "What does `SELECT *` ask for?",
        options: ["Every column of the table", "Every table in the database", "Only the first row", "A count of the rows"],
        answer: 0,
        explain: "`*` stands for all columns. Which rows you get is decided elsewhere in the query."
      },
      {
        q: "An AI-written query fails with `no such column: site_name`. What is the most likely cause?",
        options: ["The AI guessed a column name. Check the real table.", "The database is empty", "SQL keywords must be lowercase", "The table has too many rows"],
        answer: 0,
        explain: "The AI can't see your tables unless you show them. Guessed names are the most common mistake in generated SQL."
      }
    ],
    keyIdeas: [
      "A table has columns and rows. `SELECT columns FROM table` reads from it.",
      "`*` is every column. `LIMIT n` caps the rows. `COUNT(*)` counts them.",
      "AI guesses table and column names. Check them against the real ones."
    ]
  });

  /* ===================================================================== 7.2 */
  add({
    id: "7.2",
    title: "WHERE and ORDER BY",
    building: "The checker asks the database for the failed checks only, worst first.",
    idea: {
      text: L(
        "`WHERE` keeps only the rows that match a condition. `ORDER BY` sorts the result.",
        "",
        "The order of the parts is fixed: `SELECT`, `FROM`, `WHERE`, `ORDER BY`, `LIMIT`."
      ),
      example: sqlFrame(
        'SELECT site_id, status, seconds',
        'FROM checks',
        'WHERE status >= 400',
        'ORDER BY seconds DESC'
      ),
      after: L(
        "- Comparisons: `=`, `!=`, `<`, `<=`, `>`, `>=`. Equal is a **single** `=`.",
        "- Combine with `AND` and `OR`.",
        "- Text goes in **single** quotes: `WHERE name = 'shop.example.test'`.",
        "- `ORDER BY seconds` sorts small to large. `DESC` turns it around.",
        "- Without `ORDER BY`, the order of rows is not promised.",
        "",
        "An empty cell is [[NULL]]. It means *no value*, and Python sees it as `None`. One check in the table got no answer, so its `status` is `NULL`.",
        "",
        "**`NULL` never equals anything**, not even `NULL`. `status = NULL` matches no rows, and so does `status != 200` for that row. To find empty cells, write `IS NULL` or `IS NOT NULL`."
      )
    },
    tryIt: {
      prompt: L(
        "- Remove `DESC`. What changes?",
        "- Change the condition to `status = 404 AND seconds > 1.2`.",
        "- Remove the `WHERE` line. Look at the row with `None` in it, and where it lands in the sort."
      )
    },
    bug: {
      story: L(
        "Claude wrote a query to find the checks that got no answer at all. Run it: nothing prints. No rows, and no error.",
        "",
        "One check has no status. It should print:",
        "```",
        "(3, '2026-03-03 09:00')",
        "```"
      ),
      code: sqlFrame(
        'SELECT site_id, checked_at',
        'FROM checks',
        'WHERE status = NULL'
      ),
      tests: [
        NO_ERRORS,
        { name: "Finds the check with no status", check: R`return logs == ["(3, '2026-03-03 09:00')"] or f"Printed: {logs}"` },
        USES_QUERY
      ],
      hints: [
        "`= NULL` is never true, for any row.",
        "Change the last line of the query to `WHERE status IS NULL`."
      ],
      fix: sqlFrame(
        'SELECT site_id, checked_at',
        'FROM checks',
        'WHERE status IS NULL'
      ),
      explain: "The query is valid SQL, so there is no error. It simply never matches. An empty result looks like *all sites answered*, which is the opposite of the truth. Any time a query involves a column that can be empty, look for `= NULL` and `!= NULL`, and remember that rows with `NULL` also drop out of conditions like `status != 200`."
    },
    write: {
      task: L(
        "Write a query on the `checks` table:",
        "- columns: `site_id` and `seconds`",
        "- only checks with a status of 200",
        "- fastest first",
        "",
        "It should print:",
        "```",
        "(1, 0.3)",
        "(1, 0.4)",
        "(1, 0.5)",
        "(3, 0.9)",
        "(2, 1.1)",
        "```"
      ),
      starter: sqlFrame(
        '',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the five OK checks, fastest first", check: R`return logs == ["(1, 0.3)", "(1, 0.4)", "(1, 0.5)", "(3, 0.9)", "(2, 1.1)"] or f"Printed: {logs}"` },
        USES_QUERY
      ],
      hints: [
        "Four lines: `SELECT site_id, seconds`, `FROM checks`, then a `WHERE` and an `ORDER BY`.",
        "`WHERE status = 200` and `ORDER BY seconds`."
      ],
      solution: sqlFrame(
        'SELECT site_id, seconds',
        'FROM checks',
        'WHERE status = 200',
        'ORDER BY seconds'
      ),
      wrong: [
        { label: "no ORDER BY", code: sqlFrame('SELECT site_id, seconds', 'FROM checks', 'WHERE status = 200') },
        { label: "slowest first", code: sqlFrame('SELECT site_id, seconds', 'FROM checks', 'WHERE status = 200', 'ORDER BY seconds DESC') },
        { label: "no WHERE", code: sqlFrame('SELECT site_id, seconds', 'FROM checks', 'ORDER BY seconds') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "One site in the table is not active. What will this print?",
        code: sqlFrame('SELECT name', 'FROM sites', 'WHERE active = 0'),
        options: ["('old.example.test',)", "old.example.test", "('old.example.test', 0)", "Nothing"],
        answer: 0,
        explain: "One row matches, and the query asked for one column."
      },
      {
        type: "predict",
        q: "Of the 9 checks, 5 have status 200, 3 have another status, and 1 has no status (`NULL`). What will this print?",
        code: sqlFrame('SELECT COUNT(*)', 'FROM checks', 'WHERE status != 200'),
        options: ["(3,)", "(4,)", "(9,)", "(5,)"],
        answer: 0,
        explain: "`NULL != 200` is not true: `NULL` never compares. The row with no status is left out, so the count is 3, not 4."
      },
      {
        q: "How do you write a text value inside a SQL query?",
        options: ["In single quotes: `'shop.example.test'`", "In double quotes only", "With no quotes", "In square brackets"],
        answer: 0,
        explain: "Single quotes mark text in SQL. Without quotes the database looks for a column with that name."
      },
      {
        q: "A report needs the slowest check first. Which line does that?",
        options: ["`ORDER BY seconds DESC`", "`ORDER BY seconds`", "`WHERE seconds DESC`", "`LIMIT seconds`"],
        answer: 0,
        explain: "`ORDER BY` sorts small to large. `DESC` reverses it, so the largest value comes first."
      }
    ],
    keyIdeas: [
      "`WHERE` filters rows. `ORDER BY column DESC` sorts them. Text goes in single quotes.",
      "The parts go in order: `SELECT`, `FROM`, `WHERE`, `ORDER BY`, `LIMIT`.",
      "`NULL` never equals anything. Use `IS NULL`, never `= NULL`."
    ]
  });

  /* ===================================================================== 7.3 */
  add({
    id: "7.3",
    title: "sqlite3 from Python",
    building: "The checker opens its database from Python, runs a query, and uses the rows.",
    idea: {
      text: L(
        "SQLite is a database that lives in one file. Python's built-in `sqlite3` module talks to it.",
        "",
        "- `sqlite3.connect(\"checker.db\")` opens the file and gives a [[connection]].",
        "- `conn.execute(sql)` runs one SQL statement.",
        "- `.fetchall()` gives every row as a list. `.fetchone()` gives the first row, or `None`.",
        "- `conn.commit()` saves changes. `conn.close()` ends the connection."
      ),
      example: L(
        'import sqlite3',
        '',
        'conn = sqlite3.connect("checker.db")',
        '',
        'rows = conn.execute("SELECT name, active FROM sites").fetchall()',
        'print(len(rows), "sites")',
        'for row in rows:',
        '    print(row[0], row[1])',
        '',
        'total = conn.execute("SELECT COUNT(*) FROM checks").fetchone()[0]',
        'print(total, "checks")',
        '',
        'conn.row_factory = sqlite3.Row',
        'first = conn.execute("SELECT name, active FROM sites").fetchone()',
        'print(first["name"], first["active"])',
        '',
        'conn.close()'
      ),
      after: L(
        "- A row is a tuple. `row[0]` is the first column you selected.",
        "- `.fetchone()[0]` is the usual way to get a single value like a count.",
        "- `conn.row_factory = sqlite3.Row` makes rows that also answer to column names: `row[\"name\"]`.",
        "",
        "**Changes are not saved until `conn.commit()`.** Close the connection without it, and every insert or update since the last commit is thrown away. That unsaved group of changes is a [[transaction]].",
        "",
        "Other databases (PostgreSQL, MySQL) need their own library, and follow the same pattern: connect, execute, fetch, commit, close."
      )
    },
    tryIt: {
      prompt: L(
        "- Print `rows` itself. It is a list of tuples.",
        '- Change the count query to `"SELECT COUNT(*) FROM checks WHERE status = 999"`. A count always gives a row.',
        '- Add `print(conn.execute("SELECT name FROM sites WHERE id = 99").fetchone())` before the close. No row gives `None`.'
      )
    },
    bug: {
      story: L(
        "Claude wrote code that adds a fifth site. Later, the report opens the database again and counts. Run it: still `4 sites`. No error.",
        "",
        "It should print `5 sites`.",
        "",
        "> The `INSERT` line adds a row. Lesson 7.4 covers it. It is not the problem."
      ),
      code: L(
        'import sqlite3',
        '',
        'conn = sqlite3.connect("checker.db")',
        `conn.execute("INSERT INTO sites (name, active) VALUES ('api.example.test', 1)")`,
        'conn.close()',
        '',
        '# Later, the report opens the database again',
        'conn = sqlite3.connect("checker.db")',
        'total = conn.execute("SELECT COUNT(*) FROM sites").fetchone()[0]',
        'print(total, "sites")',
        'conn.close()'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: 5 sites", check: R`return logs == ["5 sites"] or f"Printed: {logs}"` },
        { name: "The new site is saved in the file", check: R`
          import sqlite3
          c = sqlite3.connect("checker.db")
          found = c.execute("SELECT COUNT(*) FROM sites WHERE name = 'api.example.test'").fetchone()[0]
          c.close()
          return found == 1 or f"The file holds {found} rows for api.example.test. Expected 1"` }
      ],
      hints: [
        "The row was added, and then the connection was closed without saving.",
        "Add `conn.commit()` on its own line, between the `INSERT` line and the first `conn.close()`."
      ],
      fix: L(
        'import sqlite3',
        '',
        'conn = sqlite3.connect("checker.db")',
        `conn.execute("INSERT INTO sites (name, active) VALUES ('api.example.test', 1)")`,
        'conn.commit()',
        'conn.close()',
        '',
        '# Later, the report opens the database again',
        'conn = sqlite3.connect("checker.db")',
        'total = conn.execute("SELECT COUNT(*) FROM sites").fetchone()[0]',
        'print(total, "sites")',
        'conn.close()'
      ),
      explain: "The tricky part: a query on the **same** connection, before the close, would have shown 5 rows. The script looks fine while it runs and the data is gone afterwards. In any code that inserts, updates or deletes, find the `commit()`. If there is none, ask where the changes get saved."
    },
    write: {
      task: L(
        "Write a function named `active_names` that takes `conn`, an open connection.",
        "- It returns a **list of strings**: the names of the sites where `active` is 1.",
        "- Not a list of tuples. Take the name out of each row.",
        "",
        "Leave the other lines as they are."
      ),
      starter: L(
        'import sqlite3',
        '',
        'conn = sqlite3.connect("checker.db")',
        '',
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'print(active_names(conn))',
        'conn.close()',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the three active names as a list of strings", check: R`return logs == ["['shop.example.test', 'blog.example.test', 'docs.example.test']"] or f"Printed: {logs}"` },
        { name: "Works on another database", check: R`
          import sqlite3
          c = sqlite3.connect(":memory:")
          c.execute("CREATE TABLE sites (id INTEGER PRIMARY KEY, name TEXT, active INTEGER)")
          c.execute("INSERT INTO sites (name, active) VALUES ('a.example.test', 0), ('b.example.test', 1)")
          r = capture(active_names, c)
          c.close()
          if r.error:
              return r.error["name"] + ": " + r.error["message"]
          return r.value == ["b.example.test"] or f"On another database it returned {r.value!r}"` }
      ],
      hints: [
        "The query: `rows = conn.execute(\"SELECT name FROM sites WHERE active = 1\").fetchall()`",
        "Each row is a tuple with one value. Take it out: `return [row[0] for row in rows]`"
      ],
      solution: L(
        'import sqlite3',
        '',
        'conn = sqlite3.connect("checker.db")',
        '',
        '',
        'def active_names(conn):',
        '    rows = conn.execute("SELECT name FROM sites WHERE active = 1").fetchall()',
        '    return [row[0] for row in rows]',
        '',
        '',
        '# Leave these lines as they are',
        'print(active_names(conn))',
        'conn.close()'
      ),
      wrong: [
        { label: "returns the tuples", code: L('import sqlite3', 'conn = sqlite3.connect("checker.db")', 'def active_names(conn):', '    return conn.execute("SELECT name FROM sites WHERE active = 1").fetchall()', 'print(active_names(conn))', 'conn.close()') },
        { label: "returns every site", code: L('import sqlite3', 'conn = sqlite3.connect("checker.db")', 'def active_names(conn):', '    rows = conn.execute("SELECT name FROM sites").fetchall()', '    return [row[0] for row in rows]', 'print(active_names(conn))', 'conn.close()') },
        { label: "typed the answer, no query", code: L('import sqlite3', 'conn = sqlite3.connect("checker.db")', 'def active_names(conn):', '    return ["shop.example.test", "blog.example.test", "docs.example.test"]', 'print(active_names(conn))', 'conn.close()') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('import sqlite3', '', 'conn = sqlite3.connect("checker.db")', 'row = conn.execute("SELECT name, active FROM sites").fetchone()', 'print(row[0], type(row).__name__)'),
        options: ["shop.example.test tuple", "shop.example.test dict", "('shop.example.test', 1) tuple", "shop.example.test list"],
        answer: 0,
        explain: "`fetchone()` gives the first row as a tuple. `row[0]` is its first column."
      },
      {
        type: "predict",
        q: "No site has the id 99. What will this print?",
        code: L('import sqlite3', '', 'conn = sqlite3.connect("checker.db")', 'row = conn.execute("SELECT name FROM sites WHERE id = 99").fetchone()', 'print(row)'),
        options: ["None", "()", "[]", "An error"],
        answer: 0,
        explain: "No matching row: `fetchone()` gives `None`. Code that goes on to `row[0]` would fail with a `TypeError`."
      },
      {
        q: "A script inserts rows and closes the connection without `conn.commit()`. What happens to the rows?",
        options: ["They are thrown away", "They are saved when the connection closes", "They are saved, but marked as drafts", "The script raises an error"],
        answer: 0,
        explain: "Without a commit the transaction is rolled back on close. No error, no data."
      },
      {
        q: "What does `conn.row_factory = sqlite3.Row` change?",
        options: ["Rows can be read by column name: `row[\"name\"]`", "Queries run faster", "Changes are committed for you", "Rows become dicts that you can save as JSON"],
        answer: 0,
        explain: "The rows still work by position, and now by name too. Names make code easier to read and safer when columns move."
      }
    ],
    keyIdeas: [
      "`sqlite3.connect(file)`, `conn.execute(sql)`, then `.fetchall()` or `.fetchone()`.",
      "Rows are tuples: `row[0]`. `.fetchone()` gives `None` when nothing matches.",
      "Nothing is saved without `conn.commit()`."
    ]
  });

  /* ===================================================================== 7.4 */
  add({
    id: "7.4",
    title: "INSERT and safe parameters",
    building: "The checker adds rows and looks up sites by name, in a way no input can hijack.",
    idea: {
      text: L(
        "`INSERT INTO table (columns) VALUES (...)` adds a row.",
        "",
        "Values that come from variables **never** go into the SQL text. Put a `?` where each value belongs, and pass the values separately, as a tuple.",
        "",
        "The `?` is a [[placeholder]]. A query built this way is a [[parameterized query]]."
      ),
      example: L(
        'import sqlite3',
        '',
        'conn = sqlite3.connect("checker.db")',
        '',
        'conn.execute(',
        '    "INSERT INTO sites (name, active) VALUES (?, ?)",',
        '    ("api.example.test", 1),',
        ')',
        'conn.commit()',
        '',
        'wanted = "blog.example.test"',
        'row = conn.execute("SELECT id, name FROM sites WHERE name = ?", (wanted,)).fetchone()',
        'print(row)',
        '',
        'print(conn.execute("SELECT COUNT(*) FROM sites").fetchone()[0], "sites")',
        'conn.close()'
      ),
      after: L(
        "The database gets the SQL and the values apart, and treats the values as data only. Whatever the text contains, it can't become part of the query.",
        "",
        "The unsafe way is to build the SQL with an f-string, `+` or `.format()`. Then a value can **change the query**. That is [[SQL injection]], one of the most common security holes there is.",
        "",
        "- `(wanted,)` with the comma is a tuple with one item. Without the comma it is only a string in brackets, and you get `Incorrect number of bindings`.",
        "- The values match the `?` marks by position: count both.",
        "- Other database libraries write the placeholder as `%s` or `:name`. Same idea."
      )
    },
    tryIt: {
      prompt: L(
        "- Remove the comma in `(wanted,)`. Read the error.",
        `- Put it back. Change \`wanted\` to \`"x' OR '1'='1"\`. The safe query finds nothing: \`None\`.`,
        "- Run the `INSERT` twice by copying those four lines. The `name` column must be unique: read the `IntegrityError`."
      )
    },
    bug: {
      story: L(
        "Claude wrote `find_site`. The first call works. The second call passes a strange name that should match nothing, and gets **every row in the table**.",
        "",
        "It should print:",
        "```",
        "[(2, 'blog.example.test')]",
        "[]",
        "```"
      ),
      code: L(
        'import sqlite3',
        '',
        'conn = sqlite3.connect("checker.db")',
        '',
        '',
        'def find_site(name):',
        `    query = f"SELECT id, name FROM sites WHERE name = '{name}'"`,
        '    return conn.execute(query).fetchall()',
        '',
        '',
        'print(find_site("blog.example.test"))',
        `print(find_site("x' OR '1'='1"))`
      ),
      tests: [
        NO_ERRORS,
        { name: "Finds the blog, and nothing for the strange name", check: R`return logs == ["[(2, 'blog.example.test')]", "[]"] or f"Printed: {logs}"` },
        { name: "Another injection attempt finds nothing", check: R`
          r = capture(find_site, "' OR 1=1 --")
          return (r.error is None and r.value == []) or f"find_site(\"' OR 1=1 --\") gave {r.value!r} {r.error or ''}"` },
        { name: "A name with an apostrophe causes no error", check: R`
          r = capture(find_site, "o'brien.example.test")
          return (r.error is None and r.value == []) or "A name with ' in it broke the query: " + str(r.error and r.error["message"])` },
        { name: "Uses a ? placeholder, and no f-string", check: R`
          if re.search(r'''\bf["']''', src) or ".format(" in src:
              return "The SQL is still built with an f-string or .format()"
          return bool(re.search(r'name\s*=\s*\?', src)) or "Write the query with: WHERE name = ?"` }
      ],
      hints: [
        "Print `query` inside the function for the second call. The value closed the quote and added its own `OR` to your SQL.",
        "Use a placeholder: `query = \"SELECT id, name FROM sites WHERE name = ?\"` and `conn.execute(query, (name,)).fetchall()`. No `f`, no quotes around the `?`."
      ],
      fix: L(
        'import sqlite3',
        '',
        'conn = sqlite3.connect("checker.db")',
        '',
        '',
        'def find_site(name):',
        '    query = "SELECT id, name FROM sites WHERE name = ?"',
        '    return conn.execute(query, (name,)).fetchall()',
        '',
        '',
        'print(find_site("blog.example.test"))',
        `print(find_site("x' OR '1'='1"))`
      ),
      explain: "With the f-string, the query became `WHERE name = 'x' OR '1'='1'`. The second half is always true, so every row matched. On a login or a customer lookup, that is how data leaks. This is the one thing to check in every piece of AI-written database code: **is any SQL built with an f-string, `+` or `.format()`?** If a value from outside goes in, it has to be a placeholder."
    },
    write: {
      task: L(
        "Write a function named `add_check` with four parameters: `conn`, `site_id`, `status`, `seconds`.",
        "- It inserts one row into `checks`, into the columns `site_id`, `status` and `seconds`.",
        "- It uses `?` placeholders for the three values.",
        "- It commits.",
        "",
        "Leave the other lines as they are."
      ),
      starter: L(
        'import sqlite3',
        '',
        'conn = sqlite3.connect("checker.db")',
        '',
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'add_check(conn, 4, 200, 0.7)',
        'print(conn.execute("SELECT site_id, status, seconds FROM checks WHERE site_id = 4").fetchall())',
        'conn.close()',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the new row", check: R`return logs == ["[(4, 200, 0.7)]"] or f"Printed: {logs}"` },
        { name: "The row is committed: another connection can see it", check: R`
          import sqlite3
          c = sqlite3.connect("checker.db")
          r = capture(add_check, c, 2, 503, 4.5)
          c.close()
          if r.error:
              return r.error["name"] + ": " + r.error["message"]
          c = sqlite3.connect("checker.db")
          rows = c.execute("SELECT site_id, status, seconds FROM checks WHERE seconds = 4.5").fetchall()
          c.close()
          return rows == [(2, 503, 4.5)] or f"After add_check(conn, 2, 503, 4.5) and a close, the file holds: {rows}"` },
        { name: "Uses three ? placeholders, and no f-string", check: R`
          if re.search(r'''\bf["']''', src) or ".format(" in src:
              return "The SQL is built with an f-string or .format()"
          return bool(re.search(r'VALUES\s*\(\s*\?\s*,\s*\?\s*,\s*\?\s*\)', src, re.I)) or "Write: VALUES (?, ?, ?)"` }
      ],
      hints: [
        "The SQL: `\"INSERT INTO checks (site_id, status, seconds) VALUES (?, ?, ?)\"`",
        "`conn.execute(that_sql, (site_id, status, seconds))` and then `conn.commit()`."
      ],
      solution: L(
        'import sqlite3',
        '',
        'conn = sqlite3.connect("checker.db")',
        '',
        '',
        'def add_check(conn, site_id, status, seconds):',
        '    conn.execute(',
        '        "INSERT INTO checks (site_id, status, seconds) VALUES (?, ?, ?)",',
        '        (site_id, status, seconds),',
        '    )',
        '    conn.commit()',
        '',
        '',
        '# Leave these lines as they are',
        'add_check(conn, 4, 200, 0.7)',
        'print(conn.execute("SELECT site_id, status, seconds FROM checks WHERE site_id = 4").fetchall())',
        'conn.close()'
      ),
      wrong: [
        { label: "no commit", code: L('import sqlite3', 'conn = sqlite3.connect("checker.db")', 'def add_check(conn, site_id, status, seconds):', '    conn.execute("INSERT INTO checks (site_id, status, seconds) VALUES (?, ?, ?)", (site_id, status, seconds))', 'add_check(conn, 4, 200, 0.7)', 'print(conn.execute("SELECT site_id, status, seconds FROM checks WHERE site_id = 4").fetchall())', 'conn.close()') },
        { label: "SQL built with an f-string", code: L('import sqlite3', 'conn = sqlite3.connect("checker.db")', 'def add_check(conn, site_id, status, seconds):', '    conn.execute(f"INSERT INTO checks (site_id, status, seconds) VALUES ({site_id}, {status}, {seconds})")', '    conn.commit()', 'add_check(conn, 4, 200, 0.7)', 'print(conn.execute("SELECT site_id, status, seconds FROM checks WHERE site_id = 4").fetchall())', 'conn.close()') },
        { label: "values in the wrong order", code: L('import sqlite3', 'conn = sqlite3.connect("checker.db")', 'def add_check(conn, site_id, status, seconds):', '    conn.execute("INSERT INTO checks (site_id, status, seconds) VALUES (?, ?, ?)", (site_id, seconds, status))', '    conn.commit()', 'add_check(conn, 4, 200, 0.7)', 'print(conn.execute("SELECT site_id, status, seconds FROM checks WHERE site_id = 4").fetchall())', 'conn.close()') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "The `sites` table has 4 rows. None is named `x`. What will this print?",
        code: L('import sqlite3', '', 'conn = sqlite3.connect("checker.db")', `name = "x' OR '1'='1"`, `rows = conn.execute(f"SELECT name FROM sites WHERE name = '{name}'").fetchall()`, 'print(len(rows))'),
        options: ["4", "0", "1", "An error"],
        answer: 0,
        explain: "The value became part of the SQL: `WHERE name = 'x' OR '1'='1'`. The `OR` part is always true, so all 4 rows match."
      },
      {
        type: "predict",
        q: "Same value, with a placeholder. What will this print?",
        code: L('import sqlite3', '', 'conn = sqlite3.connect("checker.db")', `name = "x' OR '1'='1"`, 'rows = conn.execute("SELECT name FROM sites WHERE name = ?", (name,)).fetchall()', 'print(len(rows))'),
        options: ["0", "4", "1", "An error"],
        answer: 0,
        explain: "The value is treated as one odd-looking name. No site is called that, so nothing matches."
      },
      {
        q: "Why is there a comma in `(name,)`?",
        options: ["It makes a tuple with one item. Without it, `(name)` is only the string.", "It is a typo that Python ignores", "It leaves room for a second value later", "It adds an empty value"],
        answer: 0,
        explain: "`execute` wants a sequence of values. A bare string is read as one value per character, which gives `Incorrect number of bindings`."
      },
      {
        q: "Which line is safe when `site` comes from user input?",
        options: ['`conn.execute("DELETE FROM sites WHERE name = ?", (site,))`', '`conn.execute(f"DELETE FROM sites WHERE name = \'{site}\'")`', '`conn.execute("DELETE FROM sites WHERE name = \'" + site + "\'")`', '`conn.execute("DELETE FROM sites WHERE name = \'{}\'".format(site))`'],
        answer: 0,
        explain: "Only the placeholder keeps the value out of the SQL text. The other three build the query from the input."
      }
    ],
    keyIdeas: [
      "`INSERT INTO t (a, b) VALUES (?, ?)` with the values as a tuple. Then `commit()`.",
      "Never build SQL with an f-string, `+` or `.format()`. That is SQL injection.",
      "One value still needs a tuple: `(name,)`."
    ]
  });

  /* ===================================================================== 7.5 */
  add({
    id: "7.5",
    title: "JOIN",
    building: "A report that shows the site's name next to each check, from two tables at once.",
    idea: {
      text: L(
        "The `checks` table has no site name. It has `site_id`: the `id` of a row in `sites`. A column that points at another table's row like this is a [[foreign key]].",
        "",
        "`JOIN` puts rows from two tables side by side. `ON` says which rows belong together.",
        "",
        "With two tables in play, write `table.column` so it is clear which is meant."
      ),
      example: sqlFrame(
        'SELECT sites.name, checks.status, checks.seconds',
        'FROM checks',
        'JOIN sites ON sites.id = checks.site_id',
        'WHERE checks.status >= 400',
        'ORDER BY checks.id'
      ),
      after: L(
        "Read the `ON` line as: *for each check, find the site whose `id` equals the check's `site_id`.*",
        "",
        "- The `ON` condition almost always pairs a foreign key with the other table's `id`.",
        "- A plain `JOIN` only gives rows that have a partner. `old.example.test` has no checks, so it never appears.",
        "- `LEFT JOIN` keeps every row of the first table. Where there is no partner, the other table's columns are `NULL`.",
        "",
        "Why two tables? The name is stored once. Rename a site in `sites` and every check shows the new name."
      )
    },
    tryIt: {
      prompt: L(
        "- Remove the `WHERE` line. How many rows now? That is one per check.",
        "- Remove the `JOIN` line's `ON ...` part, so it reads `JOIN sites`. Count the rows: every check paired with every site.",
        "- Replace the whole query with: `SELECT sites.name, checks.status FROM sites LEFT JOIN checks ON checks.site_id = sites.id WHERE sites.id = 4`."
      )
    },
    bug: {
      story: L(
        "Claude wrote a report of the failed checks, with site names. Run it: one row. There are three failed checks in the table.",
        "",
        "It should print:",
        "```",
        "('docs.example.test', 500)",
        "('blog.example.test', 404)",
        "('blog.example.test', 404)",
        "```"
      ),
      code: sqlFrame(
        'SELECT sites.name, checks.status',
        'FROM checks',
        'JOIN sites ON sites.id = checks.id',
        'WHERE checks.status >= 400',
        'ORDER BY checks.id'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints all three failed checks with the right site", check: R`return logs == ["('docs.example.test', 500)", "('blog.example.test', 404)", "('blog.example.test', 404)"] or f"Printed: {logs}"` },
        USES_QUERY
      ],
      hints: [
        "Read the `ON` line aloud. It matches a site's `id` with a check's **own** `id`. Those two numbers have nothing to do with each other.",
        "A check points at its site with `site_id`: `JOIN sites ON sites.id = checks.site_id`."
      ],
      fix: sqlFrame(
        'SELECT sites.name, checks.status',
        'FROM checks',
        'JOIN sites ON sites.id = checks.site_id',
        'WHERE checks.status >= 400',
        'ORDER BY checks.id'
      ),
      explain: "Check 3 happened to belong to site 3, so one row looked right. Checks 5 and 8 found no site with `id` 5 or 8, and a plain `JOIN` drops rows without a partner. A wrong `ON` gives no error: it gives missing rows or wrong names. Read every `ON` line and ask: is this the foreign key and the `id` it points to?"
    },
    write: {
      task: L(
        "Write a query that shows, for every check slower than 1 second:",
        "- the site's `name` (from `sites`) and the check's `seconds` (from `checks`)",
        "- slowest first",
        "",
        "It should print:",
        "```",
        "('docs.example.test', 2.6)",
        "('blog.example.test', 1.3)",
        "('blog.example.test', 1.2)",
        "('blog.example.test', 1.1)",
        "```"
      ),
      starter: sqlFrame(
        '',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the four slow checks, slowest first", check: R`return logs == ["('docs.example.test', 2.6)", "('blog.example.test', 1.3)", "('blog.example.test', 1.2)", "('blog.example.test', 1.1)"] or f"Printed: {logs}"` },
        { name: "Uses a JOIN", check: R`return bool(re.search(r'\bJOIN\b', str(ns.get("query", "")), re.I)) or "Bring in the names with JOIN sites ON ..."` },
        USES_QUERY
      ],
      hints: [
        "Start with `SELECT sites.name, checks.seconds`, `FROM checks`, and `JOIN sites ON sites.id = checks.site_id`.",
        "Then `WHERE checks.seconds > 1` and `ORDER BY checks.seconds DESC`."
      ],
      solution: sqlFrame(
        'SELECT sites.name, checks.seconds',
        'FROM checks',
        'JOIN sites ON sites.id = checks.site_id',
        'WHERE checks.seconds > 1',
        'ORDER BY checks.seconds DESC'
      ),
      wrong: [
        { label: "joined on the wrong column", code: sqlFrame('SELECT sites.name, checks.seconds', 'FROM checks', 'JOIN sites ON sites.id = checks.id', 'WHERE checks.seconds > 1', 'ORDER BY checks.seconds DESC') },
        { label: "no ORDER BY", code: sqlFrame('SELECT sites.name, checks.seconds', 'FROM checks', 'JOIN sites ON sites.id = checks.site_id', 'WHERE checks.seconds > 1') },
        { label: "no WHERE", code: sqlFrame('SELECT sites.name, checks.seconds', 'FROM checks', 'JOIN sites ON sites.id = checks.site_id', 'ORDER BY checks.seconds DESC') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "There are 4 sites and 9 checks. One site has no checks. What will this print?",
        code: sqlFrame('SELECT COUNT(*)', 'FROM sites', 'JOIN checks ON checks.site_id = sites.id'),
        options: ["(9,)", "(4,)", "(36,)", "(10,)"],
        answer: 0,
        explain: "One row per pair that matches: each of the 9 checks has exactly one site. The site with no checks adds nothing."
      },
      {
        type: "predict",
        q: "Site 4 is `old.example.test`. It has no checks. What will this print?",
        code: sqlFrame('SELECT sites.name, checks.status', 'FROM sites', 'LEFT JOIN checks ON checks.site_id = sites.id', 'WHERE sites.id = 4'),
        options: ["('old.example.test', None)", "Nothing", "('old.example.test',)", "('old.example.test', 0)"],
        answer: 0,
        explain: "`LEFT JOIN` keeps the site even with no partner. The missing check columns are `NULL`, which Python shows as `None`."
      },
      {
        q: "What does the `ON` part of a `JOIN` do?",
        options: ["Says which rows of the two tables belong together", "Sorts the result", "Picks the columns to show", "Limits the number of rows"],
        answer: 0,
        explain: "Without a correct `ON`, rows get paired wrongly or with everything."
      },
      {
        q: "In a plain `JOIN` of `sites` and `checks`, what happens to a site that has no checks?",
        options: ["It is not in the result", "It appears once, with `NULL` for the check columns", "The query fails", "It appears once per check in the table"],
        answer: 0,
        explain: "A plain `JOIN` needs a partner on both sides. Use `LEFT JOIN` when the report must list every site."
      }
    ],
    keyIdeas: [
      "`JOIN other ON other.id = this.other_id` puts matching rows side by side.",
      "A wrong `ON` gives wrong or missing rows, and no error. Read it every time.",
      "Plain `JOIN` drops rows with no partner. `LEFT JOIN` keeps them, with `NULL`."
    ]
  });

  /* ===================================================================== 7.6 */
  add({
    id: "7.6",
    title: "Indexes",
    building: "The lookup of one site's checks stays fast when the table grows to millions of rows.",
    idea: {
      text: L(
        "To answer `WHERE site_id = 2`, the database reads **every row** and tests it. Fine for 9 rows. Slow for 9 million.",
        "",
        "A [[database index]] is a sorted lookup list for one column, like the index at the back of a book. With it, the database jumps straight to the matching rows.",
        "",
        "`EXPLAIN QUERY PLAN` in front of a query shows how the database would run it. That is the [[query plan]]."
      ),
      example: L(
        'import sqlite3',
        '',
        'conn = sqlite3.connect("checker.db")',
        '',
        'plan = conn.execute(',
        '    "EXPLAIN QUERY PLAN SELECT status FROM checks WHERE site_id = 2"',
        ').fetchall()',
        'print(plan[0][3])',
        '',
        'conn.execute("CREATE INDEX idx_checks_site_id ON checks (site_id)")',
        '',
        'plan = conn.execute(',
        '    "EXPLAIN QUERY PLAN SELECT status FROM checks WHERE site_id = 2"',
        ').fetchall()',
        'print(plan[0][3])',
        '',
        'conn.close()'
      ),
      after: L(
        "- `SCAN checks`: reads the whole table.",
        "- `SEARCH checks USING INDEX ...`: jumps to the rows.",
        "",
        "`CREATE INDEX name ON table (column)` makes one. The query itself does not change: the database decides when to use an index.",
        "",
        "An index is not free:",
        "- It takes disk space.",
        "- Every `INSERT` and `UPDATE` has to update it too.",
        "",
        "So index the columns that big tables are **searched or joined by**: foreign keys like `site_id`, and columns in frequent `WHERE` conditions. The primary key has an index already."
      )
    },
    tryIt: {
      prompt: L(
        "- Change both plans to a query with `WHERE status = 500`. Does the `site_id` index help?",
        '- Look at a lookup by primary key: `"EXPLAIN QUERY PLAN SELECT name FROM sites WHERE id = 2"`. No index was created for it.',
        "- Run the `CREATE INDEX` line twice. Read the error."
      )
    },
    bug: {
      story: L(
        "The site page was slow, so Claude added an index. Run it: the plan still says `SCAN checks`.",
        "",
        "The slow query looks up checks by `site_id`. Look at which column the index is on.",
        "",
        "Create the index the query needs, named `idx_checks_site_id`. It should print:",
        "```",
        "SEARCH checks USING INDEX idx_checks_site_id (site_id=?)",
        "```"
      ),
      code: L(
        'import sqlite3',
        '',
        'conn = sqlite3.connect("checker.db")',
        '',
        'conn.execute("CREATE INDEX idx_checks_status ON checks (status)")',
        '',
        '# The slow query: all checks for one site',
        'plan = conn.execute(',
        '    "EXPLAIN QUERY PLAN SELECT status, seconds FROM checks WHERE site_id = 2"',
        ').fetchall()',
        'print(plan[0][3])',
        '',
        'conn.close()'
      ),
      tests: [
        NO_ERRORS,
        { name: "The plan uses the new index", check: R`return logs == ["SEARCH checks USING INDEX idx_checks_site_id (site_id=?)"] or f"Printed: {logs}"` },
        { name: "The slow query itself is unchanged", check: R`return "SELECT status, seconds FROM checks WHERE site_id = 2" in src or "Leave the query as it was. Only the index changes"` }
      ],
      hints: [
        "The index is on `status`. The query filters on `site_id`. An index only helps a search on its own column.",
        "Change the `CREATE INDEX` line to: `CREATE INDEX idx_checks_site_id ON checks (site_id)`"
      ],
      fix: L(
        'import sqlite3',
        '',
        'conn = sqlite3.connect("checker.db")',
        '',
        'conn.execute("CREATE INDEX idx_checks_site_id ON checks (site_id)")',
        '',
        '# The slow query: all checks for one site',
        'plan = conn.execute(',
        '    "EXPLAIN QUERY PLAN SELECT status, seconds FROM checks WHERE site_id = 2"',
        ').fetchall()',
        'print(plan[0][3])',
        '',
        'conn.close()'
      ),
      explain: "*I added an index* sounds like a fix, and nothing errors either way. The index on `status` just sat there, costing space and slowing inserts. The plan is the proof. When AI says it made a query faster, ask it for the query plan before and after, and look for `SCAN` turning into `SEARCH`."
    },
    write: {
      task: L(
        "The daily report looks up checks by date: `WHERE checked_at = '2026-03-02 09:00'`.",
        "",
        "Add one line that creates an index named `idx_checks_checked_at` on that column of `checks`.",
        "",
        "It should print:",
        "```",
        "SEARCH checks USING INDEX idx_checks_checked_at (checked_at=?)",
        "```"
      ),
      starter: L(
        'import sqlite3',
        '',
        'conn = sqlite3.connect("checker.db")',
        '',
        '# Create the index here',
        '',
        '',
        '# Leave these lines as they are',
        'plan = conn.execute(',
        `    "EXPLAIN QUERY PLAN SELECT status FROM checks WHERE checked_at = '2026-03-02 09:00'"`,
        ').fetchall()',
        'print(plan[0][3])',
        'conn.close()',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "The plan uses the new index", check: R`return logs == ["SEARCH checks USING INDEX idx_checks_checked_at (checked_at=?)"] or f"Printed: {logs}"` },
        { name: "The index is created in your code", check: R`return bool(re.search(r'CREATE\s+INDEX\s+idx_checks_checked_at\s+ON\s+checks\s*\(\s*checked_at\s*\)', src, re.I)) or "Write: CREATE INDEX idx_checks_checked_at ON checks (checked_at)"` }
      ],
      hints: [
        "The shape: `CREATE INDEX name ON table (column)`, inside `conn.execute(\"...\")`.",
        '`conn.execute("CREATE INDEX idx_checks_checked_at ON checks (checked_at)")`'
      ],
      solution: L(
        'import sqlite3',
        '',
        'conn = sqlite3.connect("checker.db")',
        '',
        'conn.execute("CREATE INDEX idx_checks_checked_at ON checks (checked_at)")',
        '',
        '',
        '# Leave these lines as they are',
        'plan = conn.execute(',
        `    "EXPLAIN QUERY PLAN SELECT status FROM checks WHERE checked_at = '2026-03-02 09:00'"`,
        ').fetchall()',
        'print(plan[0][3])',
        'conn.close()'
      ),
      wrong: [
        { label: "index on the wrong column", code: L('import sqlite3', 'conn = sqlite3.connect("checker.db")', 'conn.execute("CREATE INDEX idx_checks_checked_at ON checks (status)")', 'plan = conn.execute(', `    "EXPLAIN QUERY PLAN SELECT status FROM checks WHERE checked_at = '2026-03-02 09:00'"`, ').fetchall()', 'print(plan[0][3])', 'conn.close()') },
        { label: "wrong index name", code: L('import sqlite3', 'conn = sqlite3.connect("checker.db")', 'conn.execute("CREATE INDEX idx_date ON checks (checked_at)")', 'plan = conn.execute(', `    "EXPLAIN QUERY PLAN SELECT status FROM checks WHERE checked_at = '2026-03-02 09:00'"`, ').fetchall()', 'print(plan[0][3])', 'conn.close()') },
        { label: "index on the wrong table", code: L('import sqlite3', 'conn = sqlite3.connect("checker.db")', 'conn.execute("CREATE INDEX idx_checks_checked_at ON sites (name)")', 'plan = conn.execute(', `    "EXPLAIN QUERY PLAN SELECT status FROM checks WHERE checked_at = '2026-03-02 09:00'"`, ').fetchall()', 'print(plan[0][3])', 'conn.close()') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "No index has been created. What will this print?",
        code: L('import sqlite3', '', 'conn = sqlite3.connect("checker.db")', 'plan = conn.execute("EXPLAIN QUERY PLAN SELECT * FROM checks WHERE status = 500").fetchall()', 'print(plan[0][3])'),
        options: ["SCAN checks", "SEARCH checks USING INDEX idx_checks_status (status=?)", "(3, 3, 500, 2.6, '2026-03-01 09:00')", "An error"],
        answer: 0,
        explain: "With no index on `status`, the database has to read every row: a scan. `EXPLAIN QUERY PLAN` shows the plan, not the data."
      },
      {
        type: "predict",
        q: "This creates an index on `status`, then looks up by `site_id`. What will this print?",
        code: L('import sqlite3', '', 'conn = sqlite3.connect("checker.db")', 'conn.execute("CREATE INDEX idx_checks_status ON checks (status)")', 'plan = conn.execute("EXPLAIN QUERY PLAN SELECT * FROM checks WHERE site_id = 1").fetchall()', 'print(plan[0][3])'),
        options: ["SCAN checks", "SEARCH checks USING INDEX idx_checks_status (status=?)", "SEARCH checks USING INDEX idx_checks_status (site_id=?)", "An error"],
        answer: 0,
        explain: "An index on `status` can't help a search by `site_id`. The table is still scanned."
      },
      {
        q: "What does an index cost?",
        options: ["Disk space, and a little extra work on every insert and update", "Nothing", "Queries get slower", "The table can hold fewer rows"],
        answer: 0,
        explain: "The lookup list has to be stored and kept up to date. That is why you don't index every column."
      },
      {
        q: "A `checks` table has millions of rows. The app often runs `WHERE site_id = ?`. Which column should get an index?",
        options: ["`site_id`", "`id`", "Every column", "`seconds`"],
        answer: 0,
        explain: "Index what big tables are searched or joined by. `id` is the primary key and has an index already."
      }
    ],
    keyIdeas: [
      "An index lets the database jump to matching rows: `CREATE INDEX name ON table (column)`.",
      "`EXPLAIN QUERY PLAN` shows `SCAN` (whole table) or `SEARCH ... USING INDEX`.",
      "Index the columns big tables are searched or joined by. Each index has a cost."
    ]
  });

  /* ===================================================================== 7.7 */
  add({
    id: "7.7",
    title: "Saving the check results",
    building: "The last piece: the dicts from the check loop go into a table, and the report reads them back.",
    idea: {
      text: L(
        "`CREATE TABLE` defines a table: each column's name, its type, and its rules. That definition is the table's [[schema]].",
        "",
        "`CREATE TABLE IF NOT EXISTS` only makes the table when it is missing. The script can run a second time without an error. An action that is safe to repeat is called [[idempotent]].",
        "",
        "From there it is the pattern you know: one `INSERT` with placeholders per result, one `commit()`, then queries for the report."
      ),
      example: L(
        'import sqlite3',
        '',
        'results = [',
        '    {"url": "https://shop.example.test/", "status": 200, "up": True},',
        '    {"url": "https://down.example.test/", "status": None, "up": False},',
        '    {"url": "https://blog.example.test/", "status": 404, "up": False},',
        ']',
        '',
        'conn = sqlite3.connect("results.db")',
        'conn.execute("""',
        '    CREATE TABLE IF NOT EXISTS results (',
        '        id INTEGER PRIMARY KEY,',
        '        url TEXT NOT NULL,',
        '        status INTEGER,',
        '        up INTEGER NOT NULL',
        '    )',
        '""")',
        '',
        'for result in results:',
        '    conn.execute(',
        '        "INSERT INTO results (url, status, up) VALUES (?, ?, ?)",',
        '        (result["url"], result["status"], result["up"]),',
        '    )',
        'conn.commit()',
        '',
        'for row in conn.execute("SELECT id, url, status, up FROM results"):',
        '    print(row)',
        '',
        'down = conn.execute("SELECT COUNT(*) FROM results WHERE up = 0").fetchone()[0]',
        'print(down, "down")',
        'conn.close()'
      ),
      after: L(
        "- Types: `INTEGER` whole numbers, `REAL` decimals, `TEXT` text.",
        "- `INTEGER PRIMARY KEY`: the database fills in `id` by itself, counting up.",
        "- `NOT NULL`: the database refuses a row with no value there (`IntegrityError`). Bad data is stopped at the door.",
        "- Python's `None` is stored as `NULL`. `True` and `False` are stored as `1` and `0`.",
        "",
        "The dicts are the ones `check_site` returned in lesson 6.6. That is the whole site checker: read the list of sites (Unit 4), call each one (Unit 6), store what came back (here)."
      )
    },
    tryIt: {
      prompt: L(
        "- Remove `IF NOT EXISTS`, then copy the whole `conn.execute(\"\"\"...\"\"\")` block so it runs twice. Read the error. Put `IF NOT EXISTS` back in both and run again.",
        "- Change the first result's `\"url\"` value to `None`. Read the error: `NOT NULL` did its job.",
        "- Fix it. Change the last query to count `WHERE status IS NULL`."
      )
    },
    bug: {
      story: L(
        "Claude wrote `save`, then a query for the failed checks. Run it: all three rows come back, and each one is back to front, with the status where the address should be.",
        "",
        "It should print:",
        "```",
        "('https://blog.example.test/', 404)",
        "('https://docs.example.test/', 500)",
        "```"
      ),
      code: L(
        'import sqlite3',
        '',
        'results = [',
        '    {"url": "https://shop.example.test/", "status": 200, "up": True},',
        '    {"url": "https://blog.example.test/", "status": 404, "up": False},',
        '    {"url": "https://docs.example.test/", "status": 500, "up": False},',
        ']',
        '',
        'conn = sqlite3.connect("results.db")',
        'conn.execute("""',
        '    CREATE TABLE IF NOT EXISTS results (',
        '        id INTEGER PRIMARY KEY,',
        '        url TEXT NOT NULL,',
        '        status INTEGER,',
        '        up INTEGER NOT NULL',
        '    )',
        '""")',
        '',
        '',
        'def save(conn, result):',
        '    conn.execute(',
        '        "INSERT INTO results (url, status, up) VALUES (?, ?, ?)",',
        '        (result["status"], result["url"], result["up"]),',
        '    )',
        '',
        '',
        'for result in results:',
        '    save(conn, result)',
        'conn.commit()',
        '',
        'for row in conn.execute("SELECT url, status FROM results WHERE status >= 400"):',
        '    print(row)'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints the two failed checks, address first", check: R`return logs == ["('https://blog.example.test/', 404)", "('https://docs.example.test/', 500)"] or f"Printed: {logs}"` },
        { name: "`save` puts each value in its own column", check: R`
          import sqlite3
          c = sqlite3.connect(":memory:")
          c.execute("CREATE TABLE results (id INTEGER PRIMARY KEY, url TEXT NOT NULL, status INTEGER, up INTEGER NOT NULL)")
          r = capture(save, c, {"url": "https://api.example.test/", "status": 503, "up": False})
          if r.error:
              c.close()
              return r.error["name"] + ": " + r.error["message"]
          row = c.execute("SELECT url, status, up FROM results").fetchone()
          c.close()
          return row == ("https://api.example.test/", 503, 0) or f"The saved row is {row!r}"` }
      ],
      hints: [
        "Compare two lists in `save`: the columns `(url, status, up)` and the values in the tuple under them. Are they in the same order?",
        "The tuple should be `(result[\"url\"], result[\"status\"], result[\"up\"])`."
      ],
      fix: L(
        'import sqlite3',
        '',
        'results = [',
        '    {"url": "https://shop.example.test/", "status": 200, "up": True},',
        '    {"url": "https://blog.example.test/", "status": 404, "up": False},',
        '    {"url": "https://docs.example.test/", "status": 500, "up": False},',
        ']',
        '',
        'conn = sqlite3.connect("results.db")',
        'conn.execute("""',
        '    CREATE TABLE IF NOT EXISTS results (',
        '        id INTEGER PRIMARY KEY,',
        '        url TEXT NOT NULL,',
        '        status INTEGER,',
        '        up INTEGER NOT NULL',
        '    )',
        '""")',
        '',
        '',
        'def save(conn, result):',
        '    conn.execute(',
        '        "INSERT INTO results (url, status, up) VALUES (?, ?, ?)",',
        '        (result["url"], result["status"], result["up"]),',
        '    )',
        '',
        '',
        'for result in results:',
        '    save(conn, result)',
        'conn.commit()',
        '',
        'for row in conn.execute("SELECT url, status FROM results WHERE status >= 400"):',
        '    print(row)'
      ),
      explain: "The values match the `?` marks by position, like the positional arguments in lesson 3.2. SQLite stored the address in the `status` column without complaint: it does not enforce column types strictly. Most other databases would have refused. Wrong data that saves quietly is the expensive kind, because you find it weeks later. On every `INSERT`, count three things and check their order: the columns, the `?` marks, and the values."
    },
    write: {
      task: L(
        "Write a function named `save_results` with two parameters: `conn` and `results` (a list of dicts with `\"url\"`, `\"status\"` and `\"up\"`).",
        "- It inserts one row per dict into the `results` table, with `?` placeholders.",
        "- It commits once, after the loop.",
        "",
        "Leave the other lines as they are. It should print:",
        "```",
        "3 saved",
        "2 down",
        "```"
      ),
      starter: L(
        'import sqlite3',
        '',
        'results = [',
        '    {"url": "https://shop.example.test/", "status": 200, "up": True},',
        '    {"url": "https://down.example.test/", "status": None, "up": False},',
        '    {"url": "https://blog.example.test/", "status": 404, "up": False},',
        ']',
        '',
        'conn = sqlite3.connect("results.db")',
        'conn.execute("""',
        '    CREATE TABLE IF NOT EXISTS results (',
        '        id INTEGER PRIMARY KEY,',
        '        url TEXT NOT NULL,',
        '        status INTEGER,',
        '        up INTEGER NOT NULL',
        '    )',
        '""")',
        '',
        '# Write your function here',
        '',
        '',
        '# Leave these lines as they are',
        'save_results(conn, results)',
        'conn.close()',
        '',
        '# The report opens the database again',
        'conn = sqlite3.connect("results.db")',
        'print(conn.execute("SELECT COUNT(*) FROM results").fetchone()[0], "saved")',
        'print(conn.execute("SELECT COUNT(*) FROM results WHERE up = 0").fetchone()[0], "down")',
        'conn.close()',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: 3 saved, then 2 down", check: R`return logs == ["3 saved", "2 down"] or f"Printed: {logs}"` },
        { name: "Saves other results, in the right columns, and commits", check: R`
          import sqlite3
          c = sqlite3.connect("other.db")
          c.execute("CREATE TABLE results (id INTEGER PRIMARY KEY, url TEXT NOT NULL, status INTEGER, up INTEGER NOT NULL)")
          data = [{"url": "https://api.example.test/", "status": 503, "up": False}, {"url": "https://docs.example.test/", "status": None, "up": False}]
          r = capture(save_results, c, data)
          c.close()
          if r.error:
              return r.error["name"] + ": " + r.error["message"]
          c = sqlite3.connect("other.db")
          rows = c.execute("SELECT url, status, up FROM results ORDER BY id").fetchall()
          c.close()
          return rows == [("https://api.example.test/", 503, 0), ("https://docs.example.test/", None, 0)] or f"After a close, the file holds: {rows}"` },
        { name: "Uses ? placeholders, and no f-string", check: R`
          if re.search(r'''\bf["']''', src) or ".format(" in src:
              return "The SQL is built with an f-string or .format()"
          return len(re.findall(r'VALUES\s*\(\s*\?\s*,\s*\?\s*,\s*\?\s*\)', src, re.I)) >= 1 or "Write: VALUES (?, ?, ?)"` }
      ],
      hints: [
        "Loop over `results`. Inside: `conn.execute(\"INSERT INTO results (url, status, up) VALUES (?, ?, ?)\", (result[\"url\"], result[\"status\"], result[\"up\"]))`",
        "After the loop, lined up with `for`: `conn.commit()`."
      ],
      solution: L(
        'import sqlite3',
        '',
        'results = [',
        '    {"url": "https://shop.example.test/", "status": 200, "up": True},',
        '    {"url": "https://down.example.test/", "status": None, "up": False},',
        '    {"url": "https://blog.example.test/", "status": 404, "up": False},',
        ']',
        '',
        'conn = sqlite3.connect("results.db")',
        'conn.execute("""',
        '    CREATE TABLE IF NOT EXISTS results (',
        '        id INTEGER PRIMARY KEY,',
        '        url TEXT NOT NULL,',
        '        status INTEGER,',
        '        up INTEGER NOT NULL',
        '    )',
        '""")',
        '',
        '',
        'def save_results(conn, results):',
        '    for result in results:',
        '        conn.execute(',
        '            "INSERT INTO results (url, status, up) VALUES (?, ?, ?)",',
        '            (result["url"], result["status"], result["up"]),',
        '        )',
        '    conn.commit()',
        '',
        '',
        '# Leave these lines as they are',
        'save_results(conn, results)',
        'conn.close()',
        '',
        '# The report opens the database again',
        'conn = sqlite3.connect("results.db")',
        'print(conn.execute("SELECT COUNT(*) FROM results").fetchone()[0], "saved")',
        'print(conn.execute("SELECT COUNT(*) FROM results WHERE up = 0").fetchone()[0], "down")',
        'conn.close()'
      ),
      after: "That is a working core of the site checker, and you can read every line of it. Unit 8 is about how code like this gets split into files in a real project.",
      wrong: [
        { label: "no commit", code: L('import sqlite3', 'results = [{"url": "https://shop.example.test/", "status": 200, "up": True}, {"url": "https://down.example.test/", "status": None, "up": False}, {"url": "https://blog.example.test/", "status": 404, "up": False}]', 'conn = sqlite3.connect("results.db")', 'conn.execute("CREATE TABLE IF NOT EXISTS results (id INTEGER PRIMARY KEY, url TEXT NOT NULL, status INTEGER, up INTEGER NOT NULL)")', 'def save_results(conn, results):', '    for result in results:', '        conn.execute("INSERT INTO results (url, status, up) VALUES (?, ?, ?)", (result["url"], result["status"], result["up"]))', 'save_results(conn, results)', 'conn.close()', 'conn = sqlite3.connect("results.db")', 'print(conn.execute("SELECT COUNT(*) FROM results").fetchone()[0], "saved")', 'print(conn.execute("SELECT COUNT(*) FROM results WHERE up = 0").fetchone()[0], "down")', 'conn.close()') },
        { label: "saves only the first result", code: L('import sqlite3', 'results = [{"url": "https://shop.example.test/", "status": 200, "up": True}, {"url": "https://down.example.test/", "status": None, "up": False}, {"url": "https://blog.example.test/", "status": 404, "up": False}]', 'conn = sqlite3.connect("results.db")', 'conn.execute("CREATE TABLE IF NOT EXISTS results (id INTEGER PRIMARY KEY, url TEXT NOT NULL, status INTEGER, up INTEGER NOT NULL)")', 'def save_results(conn, results):', '    result = results[0]', '    conn.execute("INSERT INTO results (url, status, up) VALUES (?, ?, ?)", (result["url"], result["status"], result["up"]))', '    conn.commit()', 'save_results(conn, results)', 'conn.close()', 'conn = sqlite3.connect("results.db")', 'print(conn.execute("SELECT COUNT(*) FROM results").fetchone()[0], "saved")', 'print(conn.execute("SELECT COUNT(*) FROM results WHERE up = 0").fetchone()[0], "down")', 'conn.close()') },
        { label: "skips results with no status", code: L('import sqlite3', 'results = [{"url": "https://shop.example.test/", "status": 200, "up": True}, {"url": "https://down.example.test/", "status": None, "up": False}, {"url": "https://blog.example.test/", "status": 404, "up": False}]', 'conn = sqlite3.connect("results.db")', 'conn.execute("CREATE TABLE IF NOT EXISTS results (id INTEGER PRIMARY KEY, url TEXT NOT NULL, status INTEGER, up INTEGER NOT NULL)")', 'def save_results(conn, results):', '    for result in results:', '        if result["status"] is not None:', '            conn.execute("INSERT INTO results (url, status, up) VALUES (?, ?, ?)", (result["url"], result["status"], result["up"]))', '    conn.commit()', 'save_results(conn, results)', 'conn.close()', 'conn = sqlite3.connect("results.db")', 'print(conn.execute("SELECT COUNT(*) FROM results").fetchone()[0], "saved")', 'print(conn.execute("SELECT COUNT(*) FROM results WHERE up = 0").fetchone()[0], "down")', 'conn.close()') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('import sqlite3', '', 'conn = sqlite3.connect(":memory:")', 'conn.execute("CREATE TABLE results (url TEXT NOT NULL, up INTEGER)")', 'conn.execute("INSERT INTO results (url, up) VALUES (?, ?)", ("https://shop.example.test/", True))', 'print(conn.execute("SELECT up FROM results").fetchone()[0])'),
        options: ["1", "True", "(1,)", "'True'"],
        answer: 0,
        explain: "SQLite has no true/false type. `True` is stored as `1`, and comes back as the number `1`."
      },
      {
        type: "predict",
        q: "The `url` column is `NOT NULL`. What will this print?",
        code: L('import sqlite3', '', 'conn = sqlite3.connect(":memory:")', 'conn.execute("CREATE TABLE results (url TEXT NOT NULL, up INTEGER)")', 'print("start")', 'conn.execute("INSERT INTO results (url, up) VALUES (?, ?)", (None, 1))', 'print("saved")'),
        options: ["start\nsaved", "start, then an IntegrityError", "start", "Just an IntegrityError. Nothing prints."],
        answer: 1,
        verify: { logs: ["start"], errorName: "IntegrityError" },
        explain: "`None` would be stored as `NULL`, and the column forbids that. The database refuses the row."
      },
      {
        q: "Why write `CREATE TABLE IF NOT EXISTS`?",
        options: ["So the script can run again without failing on a table that is already there", "So the table is emptied on every run", "So the table gets an index", "So two tables can share a name"],
        answer: 0,
        explain: "Without it, the second run stops with `table results already exists`. With it, setup is safe to repeat: idempotent."
      },
      {
        q: "You review an `INSERT` with placeholders. What do you count?",
        options: ["The columns, the `?` marks and the values: same number, same order", "The rows already in the table", "The characters in the SQL", "The indexes on the table"],
        answer: 0,
        explain: "Values match placeholders by position. A swapped pair saves wrong data and, in SQLite, raises no error."
      }
    ],
    keyIdeas: [
      "`CREATE TABLE IF NOT EXISTS` defines columns, types and rules, and is safe to run twice.",
      "`None` is stored as `NULL`, `True` / `False` as `1` / `0`. `NOT NULL` refuses missing values.",
      "On every `INSERT`: columns, `?` marks and values in the same order. Then one `commit()`."
    ]
  });
})();
