# Courses

One app for all my interactive courses. Static files only: no build step, no accounts.

- **JavaScript for Nitecki HQ**: all 9 units built
- **Python: Site Checker**: all 8 units built

JavaScript Units 5 to 9 run against stand-ins inside the code sandbox, all in `courses/javascript/runner.js`. Nothing uses the network or the browser's real storage. A security policy inside the run frame also blocks every other kind of request (images, forms, `XMLHttpRequest`, `WebSocket`).

- `localStorage`: a stand-in that holds text only, like the real one. Run again keeps what was saved, Reset empties it, and every check starts empty.
- `fetch`: answers from a fixed list at `https://hq.example.test` (`/api/weather`, `/api/menu`, `/api/groceries`, `/api/slow`, `/api/broken`). Any other path is a 404, and any other host fails like a dead connection.
- Timers: lessons with `speed` run their checks with time sped up, in a hidden copy of the page. What you see in the preview runs in real time.
- Modules: lessons with `files` load them as real ES modules, next to the code in the editor (`main.js`).
- Lessons 8.2 and 8.3 send you to the browser's real DevTools. A lesson can't open them for you.

Python Unit 6 (APIs) uses a stand-in for the `requests` library: `courses/python/fake_requests.py`. It answers from a fixed list of `example.test` addresses and never uses the network. The real `requests` is not installed. Python code could still reach the internet through Pyodide's own tools (`js.fetch`, `pyodide.http.pyfetch`): no lesson does, and a static server can't block them.

Python Unit 7 (SQL) uses Python's built-in `sqlite3`. Every Run starts with a fresh practice database, `checker.db`, made from `CHECKER_SQL` in `courses/python/harness.py`.

Python Unit 8 (Organizing code) imports small practice files (`sitecheck.py`, `quick_report.py`) and reads a `requirements.txt`. They are written into every run folder from `COURSE_FILES` in `courses/python/harness.py`. The pip and virtual environment commands in lesson 8.4 are shown, not run.

## Open it

```bash
cd ~/Projects/courses && python3 -m http.server 8780 --bind 127.0.0.1
```

Then open http://localhost:8780 and pick a course.

Double-clicking `index.html` opens the home page and the JavaScript course, but **not** the
Python course: Python runs in a Web Worker and loads a `.wasm` file, and browsers block both
from `file://`. Use the server for everything, so your progress lives in one place.

## Saved progress

- Progress is saved in your browser (localStorage) for the address you opened.
- Each course has its own saved progress. They never mix.
- **Export progress** and **Import progress** are in the footer of each course page.
  They act on the course you have open.
- An export names its course. Importing it into the other course is refused with a message.
  Export files from the old single-course apps have no course name and are accepted.
- Light or dark mode is one setting for the whole app.

## Layout

```
index.html            home page: pick a course
course.html           the shared shell, opened as course.html?course=<id>
css/styles.css        chalkboard look, light and dark mode
js/                   shared by every course
  registry.js         the list of courses and their settings
  course.js           picks the course from the address, holds its outline
  boot.js             loads the course's files, then the shell
  md.js               small Markdown renderer for lesson text
  store.js            saved progress, export and import
  editor.js           code editor, Run, output panel, checks
  lesson.js           the lesson page (7 steps)
  pages.js            course map, cheat sheets, glossary, "When Claude is down"
  selftest.js         open #/selftest in a course and press Run to check every lesson
  app.js              router, theme, export/import buttons, badges
courses/
  javascript/
    outline.js        units and lesson titles
    runner.js         runs code in a sandboxed iframe
    lessons/          unit1.js ... unit9.js
    extras/           cheatsheets.js, glossary.js, claude-down.js
  python/
    outline.js
    runner.js         sends code to the worker, handles Stop and the 5-second limit
    py-worker.js      Web Worker that loads Pyodide
    harness.py        the Python side: runs your code, builds the traceback, runs the checks
    lessons/          unit1.js, unit2.js, unit3.js, unit4.js, unit5.js, unit6.js, unit7.js, unit8.js
    extras/           cheatsheets.js, glossary.js, claude-down.js
vendor/               pinned local copies
```

## What is shared and what is per course

Shared: the map, lesson page, editor, progress store, self-test, and the cheat sheet, glossary
and "When Claude is down" pages.

Per course: the code runner, editor language and indent, outline, lessons, cheat sheet entries,
glossary entries, "When Claude is down" text, and the saved-progress key.

Only one course is loaded at a time. Lesson files register themselves into one global object
(`JSC`), so the page loads the files of the course named in the address and nothing else.

## Add a course

1. Make `courses/<id>/` with `outline.js`, `runner.js`, `lessons/` and `extras/`.
2. `runner.js` must set `JSC.sandbox = { run(opts) }`. `run` returns `{ promise, stop }` and the
   promise gives `{ entries, errors, results, timedOut }`. Copy the closest existing runner.
3. Add one entry to `js/registry.js`, with its own `storageKey`.

## Vendor

- CodeMirror 5.65.21 (MIT), with its JavaScript and Python modes
- Cabin Sketch font (OFL)
- Pyodide 314.0.8 (Python 3.14.2, MPL-2.0), from `https://cdn.jsdelivr.net/pyodide/v314.0.8/full/`:
  `pyodide.mjs`, `pyodide.asm.mjs`, `pyodide.asm.wasm`, `python_stdlib.zip`, `pyodide-lock.json` (about 13.5 MB)

## Where this came from

Merged from `~/Projects/javascript` and `~/Projects/python`, which stay as backups.
Lesson files, cheat sheets, glossaries, `md.js`, `lesson.js`, `harness.py` and the JavaScript
runner were copied without changes at the merge. Since then `runner.js`, `editor.js`, `lesson.js`
and `selftest.js` were extended for JavaScript Units 5 to 9 (stand-ins, `speed`, `files`), and
`harness.py` for Python Units 7 and 8. A few comments inside lesson files still name old paths
such as `sandbox.js` and `js/harness.py`: read them as `runner.js` and `harness.py`.
