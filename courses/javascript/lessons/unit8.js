/* Unit 8: Debugging
   Same authoring rules as earlier units, plus:
   - Lessons 8.2 and 8.3 are about the browser's DevTools, which a lesson can't drive.
     Their idea and try-it steps send the learner to the real DevTools of this very page;
     the bug, write and quiz steps still run and are checked here.
   - `idea.expectError` / `tryIt.expectError` mark examples that are meant to crash.
   - Learners add console.log lines while they hunt. Checks in this unit look at the last
     line printed, or call the functions, so extra log lines never fail a check.
   - Write "\x24{" for a literal ${ inside a check.
*/
(function () {
  const L = JSC.lines;
  const R = String.raw;
  const add = JSC.course.addLesson;

  const NO_ERRORS = { name: "No errors", check: R`return errors.length === 0 || "There's still an error: " + errors[0].name + ": " + errors[0].message;` };
  const logsAre = function (want) {
    return R`return JSON.stringify(logs) === ` + JSON.stringify(JSON.stringify(want)) + R` || "Printed: " + JSON.stringify(logs);`;
  };
  const lastLogIs = function (want) {
    return R`return logs[logs.length - 1] === ` + JSON.stringify(want) + R` || "The last line printed is: " + JSON.stringify(logs[logs.length - 1]);`;
  };
  const callIs = function (call, want) {
    return R`{ const r = captureLogs(() => ` + call + R`); if (r.error) return ` + JSON.stringify(call + " threw ") + R` + r.error.name + ": " + r.error.message; if (JSON.stringify(r.value) !== ` + JSON.stringify(JSON.stringify(want)) + R`) return ` + JSON.stringify(call + " returned ") + R` + fmt(r.value); } `;
  };
  const textIs = function (selector, want, label) {
    return R`{ const el = document.querySelector('` + selector + R`'); const t = el ? el.textContent : null; if (t !== ` + JSON.stringify(want) + R`) return "` + label + R`: " + JSON.stringify(t); } `;
  };

  /* ===================================================================== 8.1 */
  const FORMAT_LIST = function (test) {
    return L(
      'function formatItem(item) {',
      '  return `${item.name} x ${item.qty}`;',
      '}',
      '',
      'function showList(items) {',
      '  for (let i = 0; ' + test + '; i++) {',
      '    console.log(formatItem(items[i]));',
      '  }',
      '}',
      '',
      'showList([',
      '  { name: "milk", qty: 1 },',
      '  { name: "eggs", qty: 12 }',
      ']);'
    );
  };
  const FIND_TAIL = ['', '// Leave these lines as they are', 'const kids = [{ name: "Zoe", age: 9 }, { name: "Evan", age: 6 }];', 'console.log(findKid(kids, "Evan").age);'];
  const findCode = function (lines) { return L.apply(null, lines.concat(FIND_TAIL)); };
  const KIDS = R`const list = [{ name: "Zoe", age: 9 }, { name: "Evan", age: 6 }]; `;

  add({
    id: "8.1",
    title: "Errors and stack traces",
    building: "You learn to read what the browser tells you when HQ crashes: what broke, where, and how the code got there.",
    idea: {
      text: L(
        "An error message has three parts. Read all three, in this order.",
        "",
        "```",
        "Uncaught TypeError: Cannot read properties of undefined (reading 'toUpperCase')",
        "    at choreLabel (app.js:2:21)",
        "    at showChores (app.js:7:17)",
        "    at app.js:15:1",
        "```",
        "",
        "1. **The type and message** (line 1): what went wrong. Here: something was `undefined`, and the code tried to use `.toUpperCase` on it.",
        "2. **The first `at` line**: where it happened. Function `choreLabel`, file `app.js`, line 2, column 16.",
        "3. **The lines below**: how the code got there. `choreLabel` was called by `showChores` (line 7), which was called from line 15.",
        "",
        "The list of `at` lines is the [[stack trace]]. Each line is one function call that had not finished yet.",
        "",
        "This course's console shows the message and the line. The example below crashes on purpose: you run it in the next step, Try it."
      ),
      expectError: true,
      example: L(
        'function choreLabel(chore) {',
        '  return chore.text.toUpperCase();',
        '}',
        '',
        'function showChores(kid) {',
        '  for (const chore of kid.chores) {',
        '    console.log(choreLabel(chore));',
        '  }',
        '}',
        '',
        'const zoe = {',
        '  name: "Zoe",',
        '  chores: [{ text: "make bed" }, { txt: "pack bag" }]',
        '};',
        '',
        'showChores(zoe);'
      ),
      after: L(
        "The error is reported on **line 2**. The mistake is on **line 13**: a typo, `txt`, in the data.",
        "",
        "- The line in the message is where the code **fell over**, not always where the mistake is.",
        "- The cause is often higher up the trace: a caller that passed a bad value.",
        "- `Cannot read properties of undefined (reading 'x')` means: the thing **before** `.x` is undefined. Ask where that value came from.",
        "- The first chore printed fine. So the code is right for good data, and one piece of data is bad.",
        "",
        "The four you will see most: `TypeError` (wrong kind of value), `ReferenceError` (unknown name), `SyntaxError` (code that can't be read, or bad JSON), `RangeError` (a number out of bounds)."
      )
    },
    tryIt: {
      expectError: true,
      prompt: L(
        "- Run it. Which line does the console report? Which chore was being handled?",
        "- Fix the typo on line 13 and run again.",
        "- Add `throw new Error(\"Stop here\");` as line 1 of `showChores`. Your own errors show up the same way."
      )
    },
    bug: {
      story: L(
        "Claude's list printer shows both items and then crashes: `Cannot read properties of undefined (reading 'name')`, on line 2.",
        "",
        "Line 2 is fine. Work back: who called `formatItem`, and with what?",
        "",
        "It should print the two items and stop."
      ),
      code: FORMAT_LIST('i <= items.length'),
      tests: [
        NO_ERRORS,
        { name: "Prints milk x 1, then eggs x 12", check: logsAre(["milk x 1", "eggs x 12"]) },
        { name: "showList works for a list of three", check: R`const r = captureLogs(() => showList([{ name: "a", qty: 1 }, { name: "b", qty: 2 }, { name: "c", qty: 3 }])); if (r.error) return r.error.name + ": " + r.error.message; return r.logs.join("|") === "a x 1|b x 2|c x 3" || "For three items it printed: " + JSON.stringify(r.logs);` }
      ],
      hints: [
        "`item` was `undefined` inside `formatItem`. It was passed in by `showList`, as `items[i]`. For which `i` is `items[i]` undefined? Add `console.log(i);` in the loop.",
        "The loop runs for `i = 2`, and a list of two has no item 2. Change `<=` to `<`."
      ],
      fix: FORMAT_LIST('i < items.length'),
      explain: "The crash was in `formatItem`, and the mistake was one call up, in the loop that fed it. That is what the lower lines of a stack trace are for. When the reported line looks innocent, take the bad value (here `item`) and follow it up the trace to where it was made. An [[off-by-one]] loop that reads one past the end is a classic source of `undefined`."
    },
    write: {
      task: L(
        "Good code fails loudly, close to the cause, with a message that helps.",
        "",
        "Write `findKid(kids, name)`.",
        "- It returns the kid object with that name.",
        "- If there is none, it **throws** an `Error` whose message names the missing kid: `No kid named Yoshi`.",
        "",
        "Leave the lines under the comment as they are."
      ),
      starter: findCode(['// Write findKid(kids, name) here', '']),
      tests: [
        NO_ERRORS,
        { name: "Prints 6", check: logsAre(["6"]) },
        { name: "Returns the kid that matches", check: KIDS + R`const r = captureLogs(() => findKid(list, "Zoe")); if (r.error) return r.error.name + ": " + r.error.message; return r.value === list[0] || "findKid(list, \"Zoe\") returned " + fmt(r.value);` },
        { name: "Throws an Error for an unknown name", check: KIDS + R`const r = captureLogs(() => findKid(list, "Yoshi")); if (!r.error) return "findKid(list, \"Yoshi\") returned " + fmt(r.value) + " and threw nothing"; return r.error.name === "Error" || "It threw something that is not an Error object. Use: throw new Error(...)";` },
        { name: "The message names the kid", check: KIDS + R`const a = captureLogs(() => findKid(list, "Yoshi")); const b = captureLogs(() => findKid(list, "Beth")); return (a.error && b.error && a.error.message === "No kid named Yoshi" && b.error.message === "No kid named Beth") || "The message for Yoshi was: " + fmt(a.error && a.error.message);` }
      ],
      hints: [
        "`const kid = kids.find((k) => k.name === name);` gives the kid, or `undefined`.",
        L("Check before you return:", "```", "if (!kid) {", "  throw new Error(`No kid named ${name}`);", "}", "return kid;", "```")
      ],
      solution: findCode([
        'function findKid(kids, name) {',
        '  const kid = kids.find((k) => k.name === name);',
        '  if (!kid) {',
        '    throw new Error(`No kid named ${name}`);',
        '  }',
        '  return kid;',
        '}'
      ]),
      wrong: [
        { label: "returns undefined without a word", code: findCode(['function findKid(kids, name) {', '  return kids.find((k) => k.name === name);', '}']) },
        { label: "throws a bare string", code: findCode(['function findKid(kids, name) {', '  const kid = kids.find((k) => k.name === name);', '  if (!kid) throw `No kid named ${name}`;', '  return kid;', '}']) },
        { label: "message doesn't say which kid", code: findCode(['function findKid(kids, name) {', '  const kid = kids.find((k) => k.name === name);', '  if (!kid) throw new Error("No kid found");', '  return kid;', '}']) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('function a() {', '  b();', '}', 'function b() {', '  throw new Error("boom");', '}', '', 'try {', '  a();', '} catch (error) {', '  console.log(error.name, error.message);', '}'),
        options: ["Error boom", "TypeError boom", "boom", "Nothing: the error is uncaught"], answer: 0,
        explain: "The error thrown in `b` travels up through `a` to the nearest `try/catch`. It carries its `name` and `message` with it."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const state = { items: ["milk"] };', 'console.log("start");', 'console.log(state.item.length);', 'console.log("end");'),
        options: ["start, then a TypeError", "start\nundefined\nend", "start\n1\nend", "Just a TypeError. Nothing prints."], answer: 0,
        verify: { logs: ["start"], errorName: "TypeError" },
        explain: "`state.item` (a typo for `items`) is `undefined`. Reading `.length` from undefined throws a TypeError, and the script stops there."
      },
      {
        q: L("Read this trace. Which function **called** `formatTime`?", "```", "Uncaught RangeError: Invalid count value: -1", "    at String.padStart (<anonymous>)", "    at formatTime (timer.js:8:31)", "    at render (timer.js:21:40)", "    at tick (timer.js:30:3)", "```"),
        options: ["`render`", "`tick`", "`padStart`", "`timer.js`"], answer: 0,
        explain: "Each line was called by the line **below** it. `formatTime` was called by `render`, which was called by `tick`."
      },
      {
        q: "In that same trace, the top `at` line is inside `padStart`, a built-in function. Where do you start looking?",
        options: ["At the first line from your own code: `formatTime`, timer.js line 8", "Inside `padStart`", "At the bottom line", "In the HTML"], answer: 0,
        explain: "Built-in functions are almost never the problem. The first line in your own file is where your code handed over a bad value."
      }
    ],
    keyIdeas: [
      "Read the type and message, then the first `at` line, then the callers below it.",
      "The reported line is where the code fell over. The mistake is often one caller up.",
      "Throw your own errors early, with a message that names the bad value."
    ]
  });

  /* ===================================================================== 8.2 */
  const HTML_82 = L(
    '<h1 id="hq-title">Nitecki HQ</h1>',
    '<section id="groceries">',
    '  <p class="count" id="item-count">0 items</p>',
    '</section>'
  );
  const HTML_82_WRITE = L(
    '<h1 id="hq-title"></h1>',
    '<section id="zoe">',
    '  <h2 class="zoe">Zoe</h2>',
    '  <p class="status"></p>',
    '</section>',
    '<section id="evan">',
    '  <h2 class="evan">Evan</h2>',
    '  <p class="status"></p>',
    '  <ul class="list">',
    '    <li data-chore="bed">make bed</li>',
    '    <li data-chore="bag">pack bag</li>',
    '  </ul>',
    '</section>'
  );

  add({
    id: "8.2",
    title: "DevTools tour",
    building: "You open the browser's own toolbox on a live page and learn what each drawer is for.",
    idea: {
      text: L(
        "Every browser has [[DevTools]] built in. Open them on **this page** now: `Cmd` + `Option` + `I` on a Mac (Chrome), or right-click anything and choose **Inspect**.",
        "",
        "Five tabs do most of the work:",
        "",
        "- **Elements**: the live DOM, as it is right now, after all scripts ran. Click an element to see its classes and styles.",
        "- **Console**: errors and `console.log` output. You can also type JavaScript and run it against the page.",
        "- **Sources**: your files. Set breakpoints here (next lesson).",
        "- **Network**: every request the page made, with status code, timing and the response.",
        "- **Application**: storage. **Local Storage** is in the left column.",
        "",
        "The example shows the console methods. Run it in Try it, then type the same lines into the real Console."
      ),
      example: L(
        'const item = { name: "milk", qty: 2 };',
        'const qty = 12;',
        '',
        'console.log("Plain text, then a value:", item);',
        'console.log({ qty });                        // shows the name with the value',
        'console.warn("A warning is yellow");',
        'console.error("An error is red");',
        'console.log("Glued: " + item);               // useless',
        'console.log(typeof qty, Array.isArray(item));'
      ),
      after: L(
        "- Pass values as **separate arguments**: `console.log(\"item:\", item)`. Gluing with `+` turns an object into `[object Object]`.",
        "- `console.log({ qty })` is a quick label: it prints `{qty: 12}`.",
        "- `console.table(list)` shows a list of objects as a table. (In this course's console it prints like `console.log`.)",
        "",
        "Which tab answers which question:",
        "- *What does the page look like to the browser right now?* Elements.",
        "- *What did my code print, and what crashed?* Console.",
        "- *Did the request go out, and what came back?* Network.",
        "- *What is saved?* Application."
      )
    },
    tryIt: {
      prompt: L(
        "Do these in the real DevTools of this page.",
        "",
        "- **Application**, Local Storage: find the key `jsc-progress-v1`. That is this course's saved progress: the state from Unit 5, as JSON.",
        "- **Elements**: right-click the green **Run** button and choose Inspect. What is its tag, and what classes does it have?",
        "- **Console**: type `document.title` and press Enter. Then `document.querySelectorAll(\"button\").length`.",
        "- Then run the code here, and compare how this console and the real one show an object."
      )
    },
    bug: {
      story: L(
        "Claude's code should set the item count. Run it: `Cannot read properties of null (reading 'textContent')`.",
        "",
        "`null` means `querySelector` found nothing. In real DevTools you would look in the Elements tab for the element's real id. Here, open **Show the page's HTML**.",
        "",
        "The count should say `3 items`."
      ),
      html: HTML_82,
      code: L(
        'const items = ["milk", "eggs", "bread"];',
        '',
        'const label = document.querySelector("#itemCount");',
        'label.textContent = `${items.length} items`;'
      ),
      tests: [
        NO_ERRORS,
        { name: "The count says 3 items", check: textIs("#item-count", "3 items", "The count element says") + R`return true;` },
        { name: "The count follows the list", check: R`const r = runEdited((c) => c.replace('"bread"', '"bread", "rice"')); if (r.error) return r.error.name + ": " + r.error.message; ` + textIs("#item-count", "4 items", "With four items it says") + R`return true;` }
      ],
      hints: [
        "Compare the selector in the code with the `id` in the HTML, letter by letter.",
        "The element's id is `item-count`, with a dash. The selector says `#itemCount`."
      ],
      fix: L(
        'const items = ["milk", "eggs", "bread"];',
        '',
        'const label = document.querySelector("#item-count");',
        'label.textContent = `${items.length} items`;'
      ),
      explain: "The error said `null`, and `null` after a `querySelector` always means *no element matches that selector*. The code and the HTML disagreed about a name: camelCase in one, a dash in the other. AI guesses ids and class names it has not seen. The Elements tab shows what is really on the page: check the name there before you trust the selector."
    },
    write: {
      task: L(
        "Practice reading a page's structure. Open **Show the page's HTML** and write the three selectors.",
        "",
        "1. Set the text of the page's `<h1>` to `Nitecki HQ`.",
        "2. Set the text of **Evan's** status paragraph to `1 of 2 done`. (Zoe has one too. Leave hers empty.)",
        "3. Add the class `done` to the chore whose `data-chore` is `bag`."
      ),
      html: HTML_82_WRITE,
      starter: L(
        '// Three querySelector lines',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "The h1 says Nitecki HQ", check: textIs("#hq-title", "Nitecki HQ", "The h1 says") + R`return true;` },
        { name: "Evan's status says 1 of 2 done, Zoe's is empty", check: textIs("#evan .status", "1 of 2 done", "Evan's status says") + textIs("#zoe .status", "", "Zoe's status says") + R`return true;` },
        { name: "Only the pack bag chore has the class done", check: R`const done = [...document.querySelectorAll(".done")].map((el) => el.textContent); return (done.length === 1 && done[0] === "pack bag") || "Elements with class done: " + JSON.stringify(done);` }
      ],
      hints: [
        "A space in a selector means *inside*: `#evan .status` is the element with class `status` inside the element with id `evan`.",
        "An attribute goes in square brackets: `document.querySelector('[data-chore=\"bag\"]').classList.add(\"done\");`"
      ],
      solution: L(
        'document.querySelector("#hq-title").textContent = "Nitecki HQ";',
        'document.querySelector("#evan .status").textContent = "1 of 2 done";',
        'document.querySelector(\'[data-chore="bag"]\').classList.add("done");'
      ),
      wrong: [
        { label: ".status alone finds Zoe's", code: L('document.querySelector("#hq-title").textContent = "Nitecki HQ";', 'document.querySelector(".status").textContent = "1 of 2 done";', 'document.querySelector(\'[data-chore="bag"]\').classList.add("done");') },
        { label: "first chore, not the bag one", code: L('document.querySelector("#hq-title").textContent = "Nitecki HQ";', 'document.querySelector("#evan .status").textContent = "1 of 2 done";', 'document.querySelector("#evan li").classList.add("done");') },
        { label: "every chore", code: L('document.querySelector("h1").textContent = "Nitecki HQ";', 'document.querySelector("#evan .status").textContent = "1 of 2 done";', 'for (const li of document.querySelectorAll("li")) li.classList.add("done");') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const items = ["milk", "eggs"];', 'console.log("items: " + items);', 'console.log("items:", items);'),
        options: ["items: milk,eggs\nitems: ['milk', 'eggs']", "items: ['milk', 'eggs']\nitems: ['milk', 'eggs']", "items: milk,eggs\nitems: milk,eggs", "items: [object Object]\nitems: ['milk', 'eggs']"], answer: 0,
        explain: "`+` turns the array into plain text first. As a separate argument it is shown as an array, with its brackets and quotes."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const name = "milk";', 'const qty = 3;', 'console.log({ name, qty });'),
        options: ["{name: 'milk', qty: 3}", "milk 3", "{milk, 3}", "[object Object]"], answer: 0,
        explain: "`{ name, qty }` is shorthand for an object with those two properties. Logged, it shows each value with its name."
      },
      {
        q: "A feature that saves to localStorage \"doesn't work\". Which DevTools tab shows you what is really saved?",
        options: ["Application", "Elements", "Network", "Sources"], answer: 0,
        explain: "Application, then Local Storage, lists every key and its text for this site."
      },
      {
        q: "The weather box stays empty. You want to know whether the request was sent and what status came back. Which tab?",
        options: ["Network", "Elements", "Application", "Console only"], answer: 0,
        explain: "Network lists every request with its status code. Click one to see the response body."
      }
    ],
    keyIdeas: [
      "Elements: the live page. Console: output and errors. Network: requests. Application: storage. Sources: files.",
      "`null` after `querySelector` means no match. Check the real name in Elements.",
      "Log values as separate arguments, never glued on with `+`."
    ]
  });

  /* ===================================================================== 8.3 */
  const totalCode = function (start) {
    return L(
      'function totalQty(items) {',
      '  let total = 0;',
      '  for (let i = ' + start + '; i < items.length; i++) {',
      '    total = total + items[i].qty;',
      '  }',
      '  return total;',
      '}',
      '',
      'const groceries = [',
      '  { name: "milk", qty: 2 },',
      '  { name: "eggs", qty: 12 },',
      '  { name: "bread", qty: 1 }',
      '];',
      '',
      'console.log(totalQty(groceries));'
    );
  };

  add({
    id: "8.3",
    title: "Breakpoints",
    building: "You stop HQ's code in the middle of a run and look at every variable, one line at a time.",
    idea: {
      text: L(
        "A [[breakpoint]] pauses the code on a line. While it is paused you can see every variable, and move on one line at a time.",
        "",
        "Two ways to set one:",
        "- In DevTools, **Sources** tab: click the line number.",
        "- In code: write `debugger;` on a line. With DevTools open, the code pauses there. With DevTools closed, the line does nothing.",
        "",
        "While paused, the buttons at the top of Sources:",
        "- **Resume**: run on, to the next breakpoint.",
        "- **Step over**: run this line, stop on the next one.",
        "- **Step into**: go inside the function this line calls.",
        "- **Step out**: finish this function, stop back in the caller.",
        "",
        "On the side: **Scope** shows all variables and their values right now. **Call Stack** shows how the code got here: the stack trace, live."
      ),
      example: L(
        'function totalQty(items) {',
        '  let total = 0;',
        '  for (const item of items) {',
        '    debugger;                     // pauses here when DevTools is open',
        '    total = total + item.qty;',
        '  }',
        '  return total;',
        '}',
        '',
        'console.log(totalQty([',
        '  { name: "milk", qty: 2 },',
        '  { name: "eggs", qty: 12 }',
        ']));'
      ),
      after: L(
        "- A breakpoint shows **everything** at that moment, with no extra code. `console.log` shows only what you thought to print.",
        "- Hover over a variable in the paused code to see its value.",
        "- Right-click a line number for a **conditional breakpoint**: pause only when an expression is true, like `item.qty < 0`. Useful in a loop of 500 items when one is bad.",
        "- Take `debugger;` lines out before the code is shared."
      )
    },
    tryIt: {
      prompt: L(
        "Do this with DevTools open (`Cmd` + `Option` + `I`).",
        "",
        "- Press Run. The page pauses and Sources opens on the `debugger;` line. Look at **Scope**: what are `item` and `total`?",
        "- Press **Resume**. It pauses again, in the second round. What changed in Scope?",
        "- Look at **Call Stack**: which function are you in, and who called it?",
        "- Close DevTools and run again. No pause."
      )
    },
    bug: {
      story: L(
        "Claude's `totalQty` adds up the quantities. For 2, 12 and 1 it prints `13`. It should print `15`.",
        "",
        "Be the debugger: go through the loop round by round. What is `i` in the first round, and which item is that? (Or put `debugger;` in the loop and watch Scope.)"
      ),
      code: totalCode('1'),
      tests: [
        NO_ERRORS,
        { name: "The last line printed is 15", check: lastLogIs("15") },
        { name: "`totalQty` is right for other lists", check: callIs("totalQty([{ qty: 5 }])", 5) + callIs("totalQty([{ qty: 1 }, { qty: 2 }, { qty: 3 }, { qty: 4 }])", 10) + callIs("totalQty([])", 0) + R`return true;` },
        { name: "No debugger line is left in", check: R`return !/\bdebugger\b/.test(src) || "Take the debugger; line out again";` }
      ],
      hints: [
        "13 is 12 + 1. One item is missing from the sum: which one? Where does the loop start counting?",
        "Lists start at index 0. Change `let i = 1` to `let i = 0`."
      ],
      fix: totalCode('0'),
      explain: "No crash and no message: only a wrong number. These are the bugs breakpoints are made for. In the first pause, Scope would have shown `i: 1` and `total: 0`, and the skipped item would have been plain to see. When the result is wrong and nothing fails, stop guessing and watch the values change."
    },
    write: {
      task: L(
        "A conditional breakpoint needs a condition. Write one as a function.",
        "",
        "Write `isBad(item)`. It returns `true` when the item's `qty` can't be right:",
        "- it is not a number (`typeof`),",
        "- or it is `NaN`,",
        "- or it is below `0`.",
        "",
        "Otherwise it returns `false`. In DevTools you would put `isBad(item)` in the breakpoint, and the code would pause on the first bad item."
      ),
      starter: L(
        '// Write isBad(item) here',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Good quantities are not bad", check: callIs("isBad({ name: \"milk\", qty: 2 })", false) + callIs("isBad({ name: \"milk\", qty: 0 })", false) + R`return true;` },
        { name: "Text and missing quantities are bad", check: callIs("isBad({ name: \"eggs\", qty: \"12\" })", true) + callIs("isBad({ name: \"eggs\" })", true) + callIs("isBad({ name: \"eggs\", qty: null })", true) + R`return true;` },
        { name: "NaN and negative numbers are bad", check: callIs("isBad({ name: \"rice\", qty: NaN })", true) + callIs("isBad({ name: \"rice\", qty: -1 })", true) + R`return true;` }
      ],
      hints: [
        "Three tests joined with `||` (or): `typeof item.qty !== \"number\"`, `Number.isNaN(item.qty)`, `item.qty < 0`.",
        "`return typeof item.qty !== \"number\" || Number.isNaN(item.qty) || item.qty < 0;`"
      ],
      solution: L(
        'function isBad(item) {',
        '  return typeof item.qty !== "number" || Number.isNaN(item.qty) || item.qty < 0;',
        '}'
      ),
      wrong: [
        { label: "only checks for negative", code: L('function isBad(item) {', '  return item.qty < 0;', '}') },
        { label: "forgets NaN", code: L('function isBad(item) {', '  return typeof item.qty !== "number" || item.qty < 0;', '}') },
        { label: "calls 0 bad", code: L('function isBad(item) {', '  return !item.qty || typeof item.qty !== "number" || item.qty < 0;', '}') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "Imagine a breakpoint on the `console.log` line. That line shows what Scope would show for `total` at the pause. What will this print?",
        code: L('let total = 0;', 'for (const qty of [2, 5, 1]) {', '  if (qty === 1) {', '    console.log(total);', '  }', '  total = total + qty;', '}'),
        options: ["7", "8", "0", "1"], answer: 0,
        explain: "The pause is in the third round, **before** that round's addition. Two rounds are done: 2 + 5."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('console.log(typeof NaN, NaN === NaN, Number.isNaN(NaN));'),
        options: ["number false true", "NaN true true", "number true true", "undefined false true"], answer: 0,
        explain: "`NaN` has the type `number`, and it is not equal to anything, itself included. `Number.isNaN` is the way to test for it."
      },
      {
        q: "You are paused on a line that calls `formatTime(msLeft)`. You trust `formatTime` and want to stay in this function. Which button?",
        options: ["Step over", "Step into", "Step out", "Resume"], answer: 0,
        explain: "Step over runs the whole call and stops on the next line here. Step into would take you inside `formatTime`."
      },
      {
        q: "What does a `debugger;` line do when DevTools is closed?",
        options: ["Nothing", "It throws an error", "It pauses the page forever", "It opens DevTools"], answer: 0,
        explain: "It only pauses when DevTools is open. It should still be removed before sharing the code: the next person may have DevTools open."
      }
    ],
    keyIdeas: [
      "A breakpoint pauses on a line and shows every variable in Scope.",
      "Step over: next line. Step into: inside the call. Step out: back to the caller.",
      "Wrong result with no error: watch the values change, round by round."
    ]
  });

  /* ===================================================================== 8.4 */
  const pipeline = function (parseBody, extra) {
    return L.apply(null, [
      'const pantry = ["rice", "eggs"];',
      'const wanted = "milk, eggs, rice";',
      '',
      'function parse(text) {',
      parseBody,
      '}',
      '',
      'function missing(names, have) {',
      '  return names.filter((name) => !have.includes(name));',
      '}',
      '',
      'function format(names) {',
      '  return `Buy: ${names.join(", ")}`;',
      '}',
      '',
      'const names = parse(wanted);',
      'const toBuy = missing(names, pantry);',
      'console.log(format(toBuy));'
    ].concat(extra || []));
  };

  add({
    id: "8.4",
    title: "console.log strategies",
    building: "A method for finding the broken step in a chain of steps, with a few well-placed prints.",
    idea: {
      text: L(
        "`console.log` is the fastest debugging tool there is, when it is used with a plan. Three habits:",
        "",
        "1. **Label everything.** `console.log(\"after parse:\", names)`. A bare value in a console full of values tells you nothing.",
        "2. **Print at the borders.** Between steps: what went into a function, what came out.",
        "3. **Cut in half.** With six steps and a wrong result, print after step three. Right there? The bug is in four to six. Wrong? One to three. Repeat."
      ),
      example: L(
        'const text = " Milk ,eggs,, bread";',
        '',
        'const parts = text.split(",");',
        'console.log("1 after split:", parts);',
        '',
        'const trimmed = parts.map((part) => part.trim());',
        'console.log("2 after trim:", trimmed);',
        '',
        'const kept = trimmed.filter((part) => part !== "");',
        'console.log("3 after filter:", kept);',
        '',
        'const lower = kept.map((part) => part.toLowerCase());',
        'console.log("4 result:", lower);'
      ),
      after: L(
        "- The console shows strings inside a list with quotes: `' Milk '`. The quotes make stray spaces visible.",
        "- Unsure what kind of value you have? Print the type: `console.log(typeof qty, qty)`.",
        "- Does this line run at all? `console.log(\"got here\")` answers it. So does a breakpoint.",
        "- In real DevTools, a logged **object** is shown live: expand it later and you see its values as they are **then**, not as they were at the log. To freeze a moment, log a copy: `console.log(JSON.stringify(state))`.",
        "- Take the logs out when the bug is found. Leftover logs bury the next bug's output."
      )
    },
    tryIt: {
      prompt: L(
        "- Run it. Follow one item, `\" Milk \"`, through the four prints.",
        "- Swap steps 2 and 3 (filter before trim), and change the text to `\"milk, ,eggs\"`. Which print first shows the problem?",
        "- Delete prints 1 to 3. With only the result, could you tell which step let the empty item through?"
      )
    },
    bug: {
      story: L(
        "The pantry has eggs and rice. Claude's shopping line says `Buy: milk,  eggs,  rice` anyway.",
        "",
        "It should print `Buy: milk`. There are three steps: `parse`, `missing`, `format`. Print what comes out of each one, with a label, and find the step that goes wrong."
      ),
      code: pipeline('  return text.split(",");'),
      tests: [
        NO_ERRORS,
        { name: "The last line printed is Buy: milk", check: lastLogIs("Buy: milk") },
        { name: "`parse` gives clean names", check: callIs('parse("milk, eggs, rice")', ["milk", "eggs", "rice"]) + callIs('parse("bread")', ["bread"]) + R`return true;` },
        { name: "The whole chain works for another list", check: callIs('format(missing(parse("rice, bread, eggs, soap"), ["rice", "eggs"]))', "Buy: bread, soap") + R`return true;` }
      ],
      hints: [
        "Add `console.log(\"after parse:\", names);` under the `parse` line. Look closely at the quotes around `eggs`.",
        "`parse` leaves a space in front: `' eggs'`. That is not the same string as `'eggs'`, so `includes` says no. In `parse`: `return text.split(\",\").map((name) => name.trim());`"
      ],
      fix: pipeline('  return text.split(",").map((name) => name.trim());'),
      explain: "The wrong output showed up at the end, and the mistake was in the first step. Reading `missing` for an hour would have found nothing: it was right. One labeled print between the steps showed `' eggs'` with its space. When a chain gives a wrong result, don't study the step that looks suspicious. Print at the borders and let the values tell you which step to read."
    },
    write: {
      task: L(
        "A helper for better debug prints. Write `debugLine(label, value)`. It **returns** one line of text:",
        "",
        "`label: value (type)`",
        "",
        "- The value is shown with `JSON.stringify`, so strings get quotes: `qty: \"12\" (string)`.",
        "- The type is `typeof value`, with two fixes: an array is `array`, and `null` is `null`. (`typeof` says `object` for both.)",
        "",
        "Examples: `qty: 12 (number)`, `items: [\"milk\"] (array)`, `saved: null (null)`."
      ),
      starter: L(
        '// Write debugLine(label, value) here',
        '',
        '',
        '// Try it out',
        'console.log(debugLine("qty", "12"));'
      ),
      tests: [
        NO_ERRORS,
        { name: "Numbers and strings", check: callIs('debugLine("qty", 12)', "qty: 12 (number)") + callIs('debugLine("qty", "12")', 'qty: "12" (string)') + R`return true;` },
        { name: "Arrays say array", check: callIs('debugLine("items", ["milk"])', 'items: ["milk"] (array)') + R`return true;` },
        { name: "null says null, objects say object", check: callIs('debugLine("saved", null)', "saved: null (null)") + callIs('debugLine("state", { n: 1 })', 'state: {"n":1} (object)') + R`return true;` },
        { name: "Booleans", check: callIs('debugLine("done", false)', "done: false (boolean)") + R`return true;` }
      ],
      hints: [
        "Work out the type first: `let type = typeof value;` then `if (Array.isArray(value)) type = \"array\";` and `if (value === null) type = \"null\";`.",
        L("Then build the line:", "```", "return `${label}: ${JSON.stringify(value)} (${type})`;", "```")
      ],
      solution: L(
        'function debugLine(label, value) {',
        '  let type = typeof value;',
        '  if (Array.isArray(value)) type = "array";',
        '  if (value === null) type = "null";',
        '  return `${label}: ${JSON.stringify(value)} (${type})`;',
        '}',
        '',
        '// Try it out',
        'console.log(debugLine("qty", "12"));'
      ),
      wrong: [
        { label: "plain typeof: arrays and null say object", code: L('function debugLine(label, value) {', '  return `${label}: ${JSON.stringify(value)} (${typeof value})`;', '}') },
        { label: "no JSON.stringify: strings lose their quotes", code: L('function debugLine(label, value) {', '  let type = typeof value;', '  if (Array.isArray(value)) type = "array";', '  if (value === null) type = "null";', '  return `${label}: ${value} (${type})`;', '}') },
        { label: "prints instead of returning", code: L('function debugLine(label, value) {', '  let type = typeof value;', '  if (Array.isArray(value)) type = "array";', '  if (value === null) type = "null";', '  console.log(`${label}: ${JSON.stringify(value)} (${type})`);', '}') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const qty = "12";', 'console.log(qty, typeof qty);', 'console.log(qty + 1);'),
        options: ["12 string\n121", "12 number\n13", "'12' string\n121", "12 string\n13"], answer: 0,
        explain: "A string printed by itself shows no quotes, so `12` looks like a number. The `typeof` next to it gives it away."
      },
      {
        type: "predict", q: "The prints show how far the code got. What will this print?",
        code: L('console.log("1 start");', 'const item = undefined;', 'console.log("2 before");', 'console.log(item.name);', 'console.log("3 after");'),
        options: ["1 start\n2 before, then a TypeError", "1 start\n2 before\nundefined\n3 after", "1 start, then a TypeError", "Just a TypeError. Nothing prints."], answer: 0,
        verify: { logs: ["1 start", "2 before"], errorName: "TypeError" },
        explain: "Everything before the crash printed. The last label you see marks the last line that still worked."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const names = "milk, eggs".split(",");', 'console.log(names);', 'console.log(names.includes("eggs"));'),
        options: ["['milk', ' eggs']\nfalse", "['milk', 'eggs']\ntrue", "['milk', ' eggs']\ntrue", "milk, eggs\nfalse"], answer: 0,
        explain: "The split keeps the space after the comma. `' eggs'` is not `'eggs'`. The quotes in the printed list show it."
      },
      {
        q: "A chain of six steps gives a wrong result. Where do you put the first `console.log`?",
        options: ["After step three, to learn which half the bug is in", "After step six", "Before step one", "On every line of every step"], answer: 0,
        explain: "One print in the middle rules out half the code. Two more, and you are down to one step."
      }
    ],
    keyIdeas: [
      "Label every log. Print types when values look right and act wrong.",
      "Print at the borders between steps, and cut the chain in half.",
      "The wrong output shows up at the end. The mistake is often in an early step."
    ]
  });

  /* ===================================================================== 8.5 */
  const HTML_85 = L(
    '<h2>Tonight\'s menu</h2>',
    '<p id="menu" class="msg"></p>'
  );
  const stuckMenu = function (url, catchLines) {
    return L.apply(null, [
      'const MENU_URL = "' + url + '";',
      '',
      'async function loadMenu(url) {',
      '  const box = document.querySelector("#menu");',
      '  box.textContent = "Loading...";',
      '  try {',
      '    const response = await fetch(url);',
      '    if (!response.ok) {',
      '      throw new Error(`Server said ${response.status} for ${url}`);',
      '    }',
      '    const data = await response.json();',
      '    box.textContent = `Tonight: ${data.dinner} (${data.cook} cooks)`;',
      '  } catch (error) {'
    ].concat(catchLines, [
      '  }',
      '}',
      '',
      'loadMenu(MENU_URL);'
    ]));
  };
  const HTML_85_WEATHER = L(
    '<h2>Weather</h2>',
    '<p id="weather" class="msg"></p>',
    '<button id="today">Today</button>',
    '<button id="tomorrow">Tomorrow</button>'
  );
  const weatherRace = function (fnLines) {
    return L.apply(null, [
      'const TODAY_URL = "https://hq.example.test/api/slow";                    // a slow answer: cloudy',
      'const TOMORROW_URL = "https://hq.example.test/api/weather?day=tomorrow"; // a fast answer: snow',
      ''
    ].concat(fnLines, [
      '',
      'document.querySelector("#today").addEventListener("click", () => showWeather(TODAY_URL));',
      'document.querySelector("#tomorrow").addEventListener("click", () => showWeather(TOMORROW_URL));'
    ]));
  };
  const RACE_STARTER = [
    'async function showWeather(url) {',
    '  const box = document.querySelector("#weather");',
    '  box.textContent = "Loading...";',
    '  const response = await fetch(url);',
    '  const data = await response.json();',
    '  box.textContent = data.summary;',
    '}'
  ];
  const RACE_OK = [
    'let latest = 0;',
    '',
    'async function showWeather(url) {',
    '  latest = latest + 1;',
    '  const mine = latest;            // this call\'s number',
    '',
    '  const box = document.querySelector("#weather");',
    '  box.textContent = "Loading...";',
    '  const response = await fetch(url);',
    '  const data = await response.json();',
    '',
    '  if (mine !== latest) return;    // a newer request was started: drop this answer',
    '  box.textContent = data.summary;',
    '}'
  ];
  const awaitBoth = R`{ let failed = null; await Promise.all([a, b]).catch((err) => { failed = err; }); if (failed) return "showWeather threw: " + failed.message; } `;

  add({
    id: "8.5",
    title: "Async and network bugs",
    building: "You hunt the bugs that only show up when HQ waits for a server: silence, stuck pages and answers in the wrong order.",
    idea: {
      text: L(
        "Async bugs look different from ordinary ones. Often there is no error on the line that is wrong. Four kinds cover most of them.",
        "",
        "1. **Read too early.** A value is `undefined`, or prints as `Promise`: an `await` is missing (6.6).",
        "2. **The server said no.** A 404 or 500 arrived, and the code read the error body as data (6.7).",
        "3. **Swallowed.** A `catch` block that does nothing. The failure happened, and nobody was told.",
        "4. **Wrong order.** Two requests are out at once, and the answers come back in the other order. This is a [[race condition]].",
        "",
        "The example is kind 4. Each `request` stands for a call to a server, with its own waiting time."
      ),
      example: L(
        'function request(name, ms) {',
        '  return new Promise((resolve) => {',
        '    setTimeout(() => resolve(name), ms);',
        '  });',
        '}',
        '',
        'let shown = "";',
        '',
        'console.log("Click 1: ask for today (slow server)");',
        'request("today", 1500).then((answer) => {',
        '  shown = answer;',
        '  console.log("arrived:", answer);',
        '});',
        '',
        'console.log("Click 2: ask for tomorrow (fast server)");',
        'request("tomorrow", 500).then((answer) => {',
        '  shown = answer;',
        '  console.log("arrived:", answer);',
        '});',
        '',
        'setTimeout(() => console.log("The page shows:", shown), 2000);'
      ),
      after: L(
        "The user clicked *tomorrow* last, and the page shows *today*: the slow, older answer arrived last and overwrote the newer one.",
        "",
        "For network bugs, the **Network** tab in DevTools is the first stop:",
        "- Is the request in the list at all? If not, the code never sent it.",
        "- What is its status? Red means it failed. Click it to see the address that was really used.",
        "- **Response** shows what came back. Is it the shape the code expects?",
        "- The **Throttling** menu can slow the network down. Slow networks make order bugs show up.",
        "",
        "And in the code: every `catch` must do something you can see. At the least, `console.error(error)`."
      )
    },
    tryIt: {
      prompt: L(
        "- Run it and read the order of the lines.",
        "- Swap the two waiting times. Does the page end up right now? Was the code fixed, or was it luck?",
        "- Real requests take a different time on every run. What does that mean for a bug like this one?"
      )
    },
    bug: {
      story: L(
        "Claude's menu box says `Loading...` and stays that way. No error in the console. Nothing.",
        "",
        "First make the failure show: the `catch` block is empty. Have it set the box to `Menu unavailable` and report the error with `console.error`. Run again, read what it reports, and fix the real cause.",
        "",
        "At the end the box should say `Tonight: tacos (Nick cooks)`."
      ),
      html: HTML_85,
      speed: 20,
      waitMs: 200,
      code: stuckMenu("https://hq.example.test/api/menus", []),
      tests: [
        NO_ERRORS,
        { name: "The box shows: Tonight: tacos (Nick cooks)", check: textIs("#menu", "Tonight: tacos (Nick cooks)", "The box says") + R`return true;` },
        { name: "A failure shows: Menu unavailable", check: R`await loadMenu("https://hq.example.test/api/nothing-here"); ` + textIs("#menu", "Menu unavailable", "For an address that is not found, the box says") + R`return true;` },
        { name: "A failure is reported with console.error", check: R`const before = entries.filter((e) => e.type === "error").length; const all = []; const real = console.error; console.error = function () { all.push(1); return real.apply(console, arguments); }; await loadMenu("https://offline.example.test/api/menu"); console.error = real; return all.length > 0 || "With no connection, nothing was reported with console.error";` }
      ],
      hints: [
        "An empty `catch` is a hole that errors fall into. Fill it: `box.textContent = \"Menu unavailable\";` and `console.error(error);`. Then run and read the red line.",
        "The report says `Server said 404` and shows the address: `/api/menus`. The menu lives at `/api/menu`."
      ],
      fix: stuckMenu("https://hq.example.test/api/menu", ['    box.textContent = "Menu unavailable";', '    console.error(error);']),
      explain: "Two bugs, and the first hid the second. The typo in the address was a thirty-second fix once it could be seen. The empty `catch` made it invisible: the page was stuck and the console was clean. AI adds `try/catch` readily, and often leaves the `catch` empty or with only a comment. Search every review for `catch` and check that each one shows something to the user and reports to the console."
    },
    write: {
      task: L(
        "The weather box has two buttons. *Today* is answered by a slow server, *Tomorrow* by a fast one. Click **Today**, then quickly **Tomorrow**: the box ends up on `cloudy`, today's weather.",
        "",
        "Fix `showWeather` so that **the latest request wins**. An answer that belongs to an older call must not touch the page.",
        "",
        "One way: count the calls. Each call remembers its own number, and after its awaits it checks whether it is still the newest."
      ),
      html: HTML_85_WEATHER,
      speed: 20,
      starter: weatherRace(RACE_STARTER),
      tests: [
        NO_ERRORS,
        { name: "One request still works", check: R`let failed = null; await showWeather(TOMORROW_URL).catch((err) => { failed = err; }); if (failed) return "showWeather threw: " + failed.message; ` + textIs("#weather", "snow", "After asking for tomorrow the box says") + R`return true;` },
        { name: "Today (slow), then Tomorrow (fast): the box shows snow", check: R`const a = showWeather(TODAY_URL); const b = showWeather(TOMORROW_URL); ` + awaitBoth + textIs("#weather", "snow", "Tomorrow was asked for last. The box says") + R`return true;` },
        { name: "Tomorrow (fast), then Today (slow): the box shows cloudy", check: R`const a = showWeather(TOMORROW_URL); const b = showWeather(TODAY_URL); ` + awaitBoth + textIs("#weather", "cloudy", "Today was asked for last. The box says") + R`return true;` }
      ],
      hints: [
        "Outside the function: `let latest = 0;`. First lines inside: `latest = latest + 1;` and `const mine = latest;`.",
        "After the two awaits, before touching the page: `if (mine !== latest) return;`. A newer call has raised `latest` in the meantime, so this answer is stale."
      ],
      solution: weatherRace(RACE_OK),
      wrong: [
        { label: "checks before the awaits, when it is always the newest", code: weatherRace(['let latest = 0;', '', 'async function showWeather(url) {', '  latest = latest + 1;', '  const mine = latest;', '  if (mine !== latest) return;', '  const box = document.querySelector("#weather");', '  box.textContent = "Loading...";', '  const response = await fetch(url);', '  const data = await response.json();', '  box.textContent = data.summary;', '}']) },
        { label: "counts after the awaits", code: weatherRace(['let latest = 0;', '', 'async function showWeather(url) {', '  const box = document.querySelector("#weather");', '  box.textContent = "Loading...";', '  const response = await fetch(url);', '  const data = await response.json();', '  latest = latest + 1;', '  const mine = latest;', '  if (mine !== latest) return;', '  box.textContent = data.summary;', '}']) },
        { label: "ignores every call but the first", code: weatherRace(['let busy = false;', '', 'async function showWeather(url) {', '  if (busy) return;', '  busy = true;', '  const box = document.querySelector("#weather");', '  box.textContent = "Loading...";', '  const response = await fetch(url);', '  const data = await response.json();', '  box.textContent = data.summary;', '  busy = false;', '}']) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "Each `request` stands for a call to a server. What will this print?",
        code: L('function request(name, ms) {', '  return new Promise((resolve) => setTimeout(() => resolve(name), ms));', '}', '', 'let shown = "";', 'request("today", 600).then((answer) => { shown = answer; });', 'request("tomorrow", 200).then((answer) => { shown = answer; });', 'setTimeout(() => console.log(shown), 1000);'),
        options: ["today", "tomorrow", "an empty line", "today tomorrow"], answer: 0,
        explain: "`tomorrow` arrives first and is shown. Then the slower `today` arrives and overwrites it. The last to **arrive** wins, not the last to be asked for."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('async function load() {', '  try {', '    await Promise.reject(new Error("offline"));', '    console.log("loaded");', '  } catch (error) {', '  }', '  console.log("end");', '}', '', 'load();'),
        options: ["end", "loaded\nend", "an error", "Nothing"], answer: 0,
        explain: "The rejection went into the empty `catch` and vanished. No `loaded`, no error, and the code carries on as if all were well."
      },
      {
        q: "A page is stuck on `Loading...` and the console is empty. What do you look for first in the code?",
        options: ["A `catch` block that does nothing", "A missing semicolon", "A loop that never ends", "A wrong color in the CSS"], answer: 0,
        explain: "A stuck loading text with no error means a failure happened and was swallowed. The Network tab will also show the failed request in red."
      },
      {
        q: "The Network tab shows your request with status 404. Where is the bug?",
        options: ["In the request: the address is wrong", "In `render`", "In the JSON parsing", "In localStorage"], answer: 0,
        explain: "404 means the server has nothing at that address. Click the request and read the address that was really sent."
      }
    ],
    keyIdeas: [
      "No error doesn't mean no failure. Every `catch` must show and report something.",
      "Network tab: was it sent, what status, what came back.",
      "Answers can arrive in any order. Let only the latest request touch the page."
    ]
  });

  /* ===================================================================== 8.6 */
  const cheapestCode = function (sortLine) {
    return L(
      'function cheapest(items) {',
      sortLine,
      '  return sorted[0];',
      '}',
      '',
      'const groceries = [',
      '  { name: "milk", price: 4 },',
      '  { name: "eggs", price: 2 },',
      '  { name: "bread", price: 3 }',
      '];',
      '',
      'console.log(cheapest(groceries).name);',
      'console.log(groceries.map((item) => item.name).join(", "));'
    );
  };

  add({
    id: "8.6",
    title: "Reviewing AI code",
    building: "A review routine for code you did not write: what to run, what to look for, and what to send back.",
    idea: {
      text: L(
        "AI code usually runs, and usually does the main thing. Its faults are at the edges and in what it does **besides** the main thing. So a review is two questions:",
        "",
        "- Does it do what was asked, for unusual input too?",
        "- Does it do anything that was **not** asked?",
        "",
        "A routine:",
        "1. **Run it.** With the normal case, then the edges: empty list, one item, missing value, text where a number should be.",
        "2. **Read the diff, not the summary.** What changed, in which files? More than the task needs?",
        "3. **Go through the known traps** (below).",
        "4. **Send back one clear request** per problem, naming the function and the case that fails."
      ),
      example: L(
        '// Asked for: the average price of the grocery items.',
        'function averagePrice(items) {',
        '  let total = 0;',
        '  for (const item of items) {',
        '    total = total + item.price;',
        '  }',
        '  return total / items.length;',
        '}',
        '',
        'console.log(averagePrice([{ price: 4 }, { price: 2 }]));   // the normal case',
        'console.log(averagePrice([]));                             // edge: empty list',
        'console.log(averagePrice([{ price: "4" }, { price: 2 }]));   // edge: a price as text'
      ),
      after: L(
        "The normal case is right. Both edges are quietly wrong: `NaN`, and `21` where 3 was meant. No error in either.",
        "",
        "The known traps, from this course:",
        "- Changes its input: `sort`, `push`, `reverse` on a list it was only meant to read (2.7).",
        "- Reads the state back from the page (5.1). Stores what could be derived (5.3).",
        "- Listeners added inside render (4.5). `innerHTML` with text a user typed (4.3).",
        "- No `response.ok` check (6.7). A missing `await`, or an empty `catch` (6.6, 8.5).",
        "- The same rule written twice (7.1). Guessed names for ids, keys or exports (5.7, 7.2, 8.2).",
        "- `===` on times or other moving numbers (6.4).",
        "",
        "You don't have to fix what you find. Naming the case that fails is the review."
      )
    },
    tryIt: {
      prompt: L(
        "- Run it. Three calls, three answers. Which would you accept?",
        "- What **should** the average of an empty list be? There is no single right answer: `0`, `null`, or an error. The point is that someone decides.",
        "- Write the request you would send back, in one sentence, naming the function and the failing case."
      )
    },
    bug: {
      story: L(
        "Claude's `cheapest` returns the right item: `eggs`. It was accepted on that.",
        "",
        "Review it. The second line printed shows the grocery list after the call. What happened to it?",
        "",
        "The list should still read `milk, eggs, bread`."
      ),
      code: cheapestCode('  const sorted = items.sort((a, b) => a.price - b.price);'),
      tests: [
        NO_ERRORS,
        { name: "Still finds the cheapest: eggs", check: R`return logs[0] === "eggs" || "The first line printed is: " + JSON.stringify(logs[0]);` },
        { name: "The grocery list keeps its order", check: R`return logs[1] === "milk, eggs, bread" || "After the call the list reads: " + JSON.stringify(logs[1]);` },
        { name: "`cheapest` never changes the list it is given", check: R`const list = [{ name: "c", price: 3 }, { name: "a", price: 1 }, { name: "b", price: 2 }]; const r = captureLogs(() => cheapest(list)); if (r.error) return r.error.name + ": " + r.error.message; if (!r.value || r.value.name !== "a") return "It returned " + fmt(r.value); return list.map((i) => i.name).join("") === "cab" || "The list it was given now reads: " + list.map((i) => i.name).join(", ");` }
      ],
      hints: [
        "`sort` does not make a new list. It reorders the one it is called on, and that is the caller's list.",
        "Sort a copy: `const sorted = [...items].sort((a, b) => a.price - b.price);`"
      ],
      fix: cheapestCode('  const sorted = [...items].sort((a, b) => a.price - b.price);'),
      explain: "The return value was right, so the function passed. The damage was a [[side effect]]: it reordered a list that belongs to someone else. On a page, the grocery list would have jumped into price order after an innocent question. A check of *what does it return* misses this. Ask the second question too: *what else did it change?* Print the inputs after the call."
    },
    write: {
      task: L(
        "Your review of `averagePrice` came back with three notes. Write the version that passes.",
        "",
        "1. An empty list gives `0`.",
        "2. A price given as text, like `\"4\"`, counts as the number 4.",
        "3. Items with no usable price (missing, or text like `\"free\"`) are **left out** of the average. If nothing is left, the answer is `0`.",
        "",
        "`averagePrice([{ price: 4 }, { price: \"2\" }, { name: \"bag\" }])` is `3`."
      ),
      starter: L(
        '// Write averagePrice(items) here',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "The normal case", check: callIs("averagePrice([{ price: 4 }, { price: 2 }])", 3) + callIs("averagePrice([{ price: 5 }])", 5) + R`return true;` },
        { name: "An empty list gives 0", check: callIs("averagePrice([])", 0) + R`return true;` },
        { name: "Prices as text count as numbers", check: callIs('averagePrice([{ price: "4" }, { price: 2 }])', 3) + R`return true;` },
        { name: "Items without a usable price are left out", check: callIs('averagePrice([{ price: 4 }, { price: "2" }, { name: "bag" }])', 3) + callIs('averagePrice([{ price: "free" }, { price: 6 }])', 6) + callIs('averagePrice([{ name: "bag" }, { price: "free" }])', 0) + R`return true;` },
        { name: "The list it is given is not changed", check: R`const list = [{ price: "4" }, { name: "bag" }]; averagePrice(list); return (list.length === 2 && list[0].price === "4") || "averagePrice changed its input";` }
      ],
      hints: [
        "First make a clean list of numbers: `items.map((item) => Number(item.price))`, then keep the usable ones with `.filter((price) => !Number.isNaN(price))`. `Number(undefined)` and `Number(\"free\")` are both `NaN`.",
        "If that list is empty, `return 0;`. Otherwise add the numbers up and divide by the length of **that** list, not of `items`."
      ],
      solution: L(
        'function averagePrice(items) {',
        '  const prices = items',
        '    .map((item) => Number(item.price))',
        '    .filter((price) => !Number.isNaN(price));',
        '',
        '  if (prices.length === 0) {',
        '    return 0;',
        '  }',
        '',
        '  let total = 0;',
        '  for (const price of prices) {',
        '    total = total + price;',
        '  }',
        '  return total / prices.length;',
        '}'
      ),
      wrong: [
        { label: "the original: no edges handled", code: L('function averagePrice(items) {', '  let total = 0;', '  for (const item of items) {', '    total = total + item.price;', '  }', '  return total / items.length;', '}') },
        { label: "divides by all items, usable or not", code: L('function averagePrice(items) {', '  if (items.length === 0) return 0;', '  let total = 0;', '  for (const item of items) {', '    const price = Number(item.price);', '    if (!Number.isNaN(price)) total = total + price;', '  }', '  return total / items.length;', '}') },
        { label: "cleans up the caller's list", code: L('function averagePrice(items) {', '  for (const item of items) {', '    item.price = Number(item.price);', '  }', '  const good = items.filter((item) => !Number.isNaN(item.price));', '  if (good.length === 0) return 0;', '  let total = 0;', '  for (const item of good) total = total + item.price;', '  return total / good.length;', '}') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const prices = [5, 1, 10];', 'const sorted = prices.sort();', 'console.log(sorted, prices);'),
        options: ["[1, 10, 5] [1, 10, 5]", "[1, 5, 10] [5, 1, 10]", "[1, 5, 10] [1, 5, 10]", "[1, 10, 5] [5, 1, 10]"], answer: 0,
        explain: "Two traps in one line. `sort()` with no function compares as **text**, so `10` comes before `5`. And it reorders the original list: `sorted` and `prices` are the same array."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('console.log(0 / 0, "4" + 2, Number("4") + 2);'),
        options: ["NaN 42 6", "0 6 6", "NaN 6 6", "an error"], answer: 0,
        explain: "An empty average is `0 / 0`: `NaN`, with no error. Text plus a number glues. Converting first gives real math."
      },
      {
        q: "You asked AI for a one-line fix. The change touches six files and renames three functions. What do you do?",
        options: ["Send it back: ask for only the requested change", "Accept it: more improvements are better", "Accept it if the page still loads", "Fix the six files by hand"], answer: 0,
        explain: "Every extra change is something you have to review and something that can break. A small, focused change can be checked. Ask for exactly that."
      },
      {
        q: "Which review note is the most useful to send back?",
        options: ["`averagePrice([])` returns NaN. It should return 0.", "This code has bugs.", "Please make it more robust.", "Rewrite this properly."], answer: 0,
        explain: "It names the function, the input and the expected result. It can be acted on at once, and checked afterwards."
      }
    ],
    keyIdeas: [
      "Two questions: does it do what was asked at the edges, and does it do anything that was not asked?",
      "Run the edges: empty, one item, missing, text for a number. Print the inputs after the call.",
      "A review note names the function, the input and the expected result."
    ]
  });
})();
