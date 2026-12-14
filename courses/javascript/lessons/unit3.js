/* Unit 3: Functions
   Same authoring rules as unit1.js and unit2.js:
   - Code: L('line', 'line') with single-quoted lines.
   - Checks: R`...` (String.raw). Write "\x24{" for a literal ${ inside a check message.
     Helpers: logs, entries, errors, src, runWith(vars), runEdited(fn), captureLogs(fn), fmt.
     captureLogs(() => yourFunction(...)) calls a function from your code and returns
     { value, logs, error }, without its output showing in the console panel.
   - Most checks here call your functions directly with several inputs.
*/
(function () {
  const L = JSC.lines;
  const R = String.raw;
  const add = JSC.course.addLesson;

  const NO_ERRORS = { name: "No errors", check: R`return errors.length === 0 || "There's still an error: " + errors[0].name + ": " + errors[0].message;` };
  const same = function (expr, value, label) {
    return R`const got = JSON.stringify(` + expr + R`); const want = ` + JSON.stringify(JSON.stringify(value)) +
      R`; return got === want || "` + label + R` is " + fmt(` + expr + R`);`;
  };
  // Check that calling expr returns value (compared as JSON), with a clear message.
  const returns = function (call, value) {
    return R`const r = captureLogs(() => ` + call + R`); if (r.error) return r.error.name + ": " + r.error.message;` +
      R` return JSON.stringify(r.value) === ` + JSON.stringify(JSON.stringify(value)) + R` || "` + call.replace(/"/g, '\\"') + R` returned " + fmt(r.value);`;
  };

  /* ===================================================================== 3.1 */
  add({
    id: "3.1",
    title: "Functions",
    building: "HQ gets its first reusable piece: a function that runs the morning checklist reset whenever it's called.",
    idea: {
      text: "A [[function]] is a named block of code you can run again and again. Writing it (**declaring**) runs nothing. **Calling** it, with `()`, runs it.",
      example: L(
        'function showHeader() {',
        '  console.log("=== Nitecki HQ ===");',
        '  console.log("Grocery list");',
        '}',
        '',
        'showHeader();               // runs it',
        'showHeader();               // runs it again',
        'console.log(showHeader);    // the function itself, not run'
      ),
      after: L(
        "- `function name() { ... }` declares. `name()` calls.",
        "- Without `()` you're only talking *about* the function. A missing `()` does nothing, and there's no error.",
        "- A declared function can be called above the line where it's written. That's called [[hoisting]].",
        "- Name functions with verbs: `showHeader`, `addItem`, `resetChecklist`."
      )
    },
    tryIt: {
      prompt: L(
        "- Add a third line to the function.",
        "- Call it three times.",
        "- Delete the `()` from one call. Does that call do anything?"
      )
    },
    bug: {
      story: "Claude wrote the morning reset. It should print `Reset: Zoe`, `Reset: Evan`, then `Good morning!`. Only `Good morning!` shows, and there's no error. Fix it.",
      code: L(
        'function resetChecklists() {',
        '  console.log("Reset: Zoe");',
        '  console.log("Reset: Evan");',
        '}',
        '',
        '// Run the morning reset',
        'resetChecklists;',
        'console.log("Good morning!");'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints Reset: Zoe, Reset: Evan, Good morning!", check: R`return JSON.stringify(logs) === JSON.stringify(["Reset: Zoe", "Reset: Evan", "Good morning!"]) || "Printed: " + JSON.stringify(logs);` },
        { name: "The reset is still a function", check: R`return typeof resetChecklists === "function" || "Keep the function";` }
      ],
      hints: [
        "The function is declared fine. Look at line 7. Does it actually **call** it?",
        "A call needs parentheses: `resetChecklists();`"
      ],
      fix: L(
        'function resetChecklists() {',
        '  console.log("Reset: Zoe");',
        '  console.log("Reset: Evan");',
        '}',
        '',
        '// Run the morning reset',
        'resetChecklists();',
        'console.log("Good morning!");'
      ),
      explain: "A bare function name is a valid line that does nothing. No error warns you. When a function \"never runs\", check the call for `()`, and check it's called at all."
    },
    write: {
      task: L(
        "1. Write a function `morningReport` that prints two lines:",
        "`Good morning, Nitecki HQ!` and `Checklists are ready`",
        "2. Call it **once**, at the bottom."
      ),
      starter: "// Your code here\n",
      tests: [
        { name: "`morningReport` is a function", check: R`return typeof morningReport === "function" || "Declare it with: function morningReport() { ... }";` },
        { name: "Calling it prints both lines", check: R`const r = captureLogs(() => morningReport()); return JSON.stringify(r.logs) === JSON.stringify(["Good morning, Nitecki HQ!", "Checklists are ready"]) || "Calling it printed: " + JSON.stringify(r.logs);` },
        { name: "Your code calls it once", check: R`return JSON.stringify(logs) === JSON.stringify(["Good morning, Nitecki HQ!", "Checklists are ready"]) || "Your code printed: " + JSON.stringify(logs);` }
      ],
      hints: [
        "Shape: `function morningReport() {` then the two `console.log` lines, then `}`.",
        "After the closing `}`, on its own line: `morningReport();`"
      ],
      solution: L(
        'function morningReport() {',
        '  console.log("Good morning, Nitecki HQ!");',
        '  console.log("Checklists are ready");',
        '}',
        '',
        'morningReport();'
      ),
      wrong: [
        { label: "never called", code: L('function morningReport() {', '  console.log("Good morning, Nitecki HQ!");', '  console.log("Checklists are ready");', '}') },
        { label: "called without ()", code: L('function morningReport() {', '  console.log("Good morning, Nitecki HQ!");', '  console.log("Checklists are ready");', '}', 'morningReport;') },
        { label: "one line outside the function", code: L('function morningReport() {', '  console.log("Good morning, Nitecki HQ!");', '}', 'console.log("Checklists are ready");', 'morningReport();') },
        { label: "called twice", code: L('function morningReport() {', '  console.log("Good morning, Nitecki HQ!");', '  console.log("Checklists are ready");', '}', 'morningReport();', 'morningReport();') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('function greet() {', '  console.log("Hi!");', '}'),
        options: ["Hi!", "Nothing at all", "undefined", "greet"], answer: 1,
        verify: { logs: [] },
        explain: "Declaring a function doesn't run it. Nothing calls `greet()`."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('function tick() {', '  console.log("tick");', '}', 'tick();', 'tick();'),
        options: ["tick\ntick", "tick", "tick tick", "Nothing"], answer: 0,
        explain: "Each call runs the whole function again."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('ready();', '', 'function ready() {', '  console.log("ready");', '}'),
        options: ["ready", "a ReferenceError", "undefined", "Nothing"], answer: 0,
        explain: "Hoisting: `function` declarations are set up before the code runs, so you can call them above where they're written."
      },
      {
        q: "AI code has the line `saveList;`. What does it do?",
        options: ["Nothing: it names the function but doesn't call it", "Calls `saveList`", "Throws an error", "Deletes `saveList`"], answer: 0,
        explain: "No `()`, no call. A quiet bug: the save never happens."
      }
    ],
    keyIdeas: [
      "`function name() { ... }` declares. `name()` runs it.",
      "A name without `()` does nothing and raises no error.",
      "Declared functions are hoisted: you can call them before the line they're written on."
    ]
  });

  /* ===================================================================== 3.2 */
  add({
    id: "3.2",
    title: "Parameters and return",
    building: "HQ gets `formatItem`: give it any item, and it hands back the label.",
    idea: {
      text: "[[parameter|Parameters]] are a function's inputs: the names in the parentheses. The values you pass in a call are **arguments**. [[return|`return`]] hands a value back to the caller and ends the function.",
      example: L(
        'function formatItem(name, qty) {',
        '  return `${qty} x ${name}`;',
        '}',
        '',
        'const label = formatItem("milk", 2);',
        'console.log(label);                   // 2 x milk',
        'console.log(formatItem("eggs", 12));  // 12 x eggs'
      ),
      after: L(
        "- Arguments match parameters by **position**: first to first, second to second.",
        "- A missing argument is `undefined`. JavaScript doesn't complain.",
        "- No `return` means the function gives back `undefined`.",
        "- `console.log` is **not** `return`. Logging shows *you* a value. Returning hands it to *the code*.",
        "- Lines after `return` never run."
      )
    },
    tryIt: {
      prompt: L(
        '- Call `formatItem("bread")` with no qty. What prints?',
        '- Swap the arguments: `formatItem(2, "milk")`.',
        "- Change `return` to `console.log` inside the function. What does `label` hold now?"
      )
    },
    bug: {
      story: "Claude's `formatItem` builds a label, but the list prints as just ` | `. Fix it so it prints `2 x milk | 12 x eggs`.",
      code: L(
        'function formatItem(name, qty) {',
        '  const label = `${qty} x ${name}`;',
        '}',
        '',
        'const labels = [formatItem("milk", 2), formatItem("eggs", 12)];',
        'console.log(labels.join(" | "));'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: 2 x milk | 12 x eggs", check: R`return logs[0] === "2 x milk | 12 x eggs" || "Printed: " + logs[0];` },
        { name: "formatItem(\"jam\", 1) returns \"1 x jam\"", check: returns('formatItem("jam", 1)', "1 x jam") }
      ],
      hints: [
        "The function makes `label`. Does it hand it back to the caller?",
        "Add `return label;` as the last line inside the function. (Or `return` the template literal directly.)"
      ],
      fix: L(
        'function formatItem(name, qty) {',
        '  const label = `${qty} x ${name}`;',
        '  return label;',
        '}',
        '',
        'const labels = [formatItem("milk", 2), formatItem("eggs", 12)];',
        'console.log(labels.join(" | "));'
      ),
      explain: "The most common function bug. The work happens, then the result is thrown away. `join` turns `undefined` into empty text, so the output looked *almost* fine. If a function's result is `undefined`, look for the missing `return`."
    },
    write: {
      task: L(
        "Write `choreProgress(kid, done, total)`. It **returns** (doesn't print):",
        "- `\"Zoe: all done!\"` when `done` equals `total`",
        "- otherwise `\"Zoe: 2 of 5 done\"` (with the real name and numbers)",
        "",
        "Then print `choreProgress(\"Zoe\", 2, 5)` once. The checker calls your function with other values."
      ),
      starter: "// Your code here\n",
      tests: [
        { name: "Returns \"Zoe: 2 of 5 done\"", check: returns('choreProgress("Zoe", 2, 5)', "Zoe: 2 of 5 done") },
        { name: "Returns \"Evan: 0 of 3 done\"", check: returns('choreProgress("Evan", 0, 3)', "Evan: 0 of 3 done") },
        { name: "Returns \"Evan: all done!\" for 3 of 3", check: returns('choreProgress("Evan", 3, 3)', "Evan: all done!") },
        { name: "Returns, doesn't print", check: R`const r = captureLogs(() => choreProgress("Zoe", 1, 4)); return r.logs.length === 0 || "Calling it printed: " + JSON.stringify(r.logs) + ". Return the text instead.";` },
        { name: "Your code prints Zoe: 2 of 5 done", check: R`return logs.includes("Zoe: 2 of 5 done") || "Printed: " + JSON.stringify(logs);` }
      ],
      hints: [
        "Three parameters, in this order: `function choreProgress(kid, done, total) { ... }`. Inside, an `if` with two `return` lines.",
        L(
          "```",
          "if (done === total) {",
          "  return `${kid}: all done!`;",
          "}",
          "return `${kid}: ${done} of ${total} done`;",
          "```",
          "Print it with `console.log(choreProgress(\"Zoe\", 2, 5));`"
        )
      ],
      solution: L(
        'function choreProgress(kid, done, total) {',
        '  if (done === total) {',
        '    return `${kid}: all done!`;',
        '  }',
        '  return `${kid}: ${done} of ${total} done`;',
        '}',
        '',
        'console.log(choreProgress("Zoe", 2, 5));'
      ),
      wrong: [
        { label: "logs instead of returning", code: L('function choreProgress(kid, done, total) {', '  if (done === total) {', '    console.log(`${kid}: all done!`);', '  } else {', '    console.log(`${kid}: ${done} of ${total} done`);', '  }', '}', 'choreProgress("Zoe", 2, 5);') },
        { label: "parameters in a different order", code: L('function choreProgress(kid, total, done) {', '  if (done === total) {', '    return `${kid}: all done!`;', '  }', '  return `${kid}: ${done} of ${total} done`;', '}', 'console.log(choreProgress("Zoe", 2, 5));') },
        { label: "no all-done case", code: L('function choreProgress(kid, done, total) {', '  return `${kid}: ${done} of ${total} done`;', '}', 'console.log(choreProgress("Zoe", 2, 5));') },
        { label: "name typed in", code: L('function choreProgress(kid, done, total) {', '  if (done === total) {', '    return "Zoe: all done!";', '  }', '  return `Zoe: ${done} of ${total} done`;', '}', 'console.log(choreProgress("Zoe", 2, 5));') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('function double(n) {', '  n * 2;', '}', 'console.log(double(4));'),
        options: ["8", "undefined", "4", "n * 2"], answer: 1,
        explain: "No `return`, so the function gives back `undefined`."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('function check() {', '  return "first";', '  console.log("second");', '}', 'console.log(check());'),
        options: ["first", "second\nfirst", "first\nsecond", "undefined"], answer: 0,
        explain: "`return` ends the function. The line after it never runs."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('function formatItem(name, qty) {', '  return `${qty} x ${name}`;', '}', 'console.log(formatItem("milk"));'),
        options: ["undefined x milk", "1 x milk", "milk", "a TypeError"], answer: 0,
        explain: "`qty` was never passed, so it's `undefined`. No error."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('function formatItem(name, qty) {', '  return `${qty} x ${name}`;', '}', 'console.log(formatItem(2, "milk"));'),
        options: ["milk x 2", "2 x milk", "undefined", "a TypeError"], answer: 0,
        explain: "Arguments go in by position. `name` got 2 and `qty` got \"milk\". Swapped arguments are a common AI slip."
      }
    ],
    keyIdeas: [
      "Parameters are inputs, matched by position. Missing ones are `undefined`.",
      "`return` hands a value back and ends the function. No `return` gives `undefined`.",
      "`console.log` shows a value to you. `return` gives it to the code."
    ]
  });

  /* ===================================================================== 3.3 */
  add({
    id: "3.3",
    title: "Arrow functions and callbacks",
    building: "HQ passes small rules into `filter`, `map` and `find`, and you can read every arrow Claude writes.",
    idea: {
      text: "An [[arrow function]] is a shorter way to write a function. A [[callback]] is a function you hand to another function, for it to call.",
      example: L(
        '// Three ways to write the same function',
        'function isDone(item) { return item.done; }',
        'const isDone2 = (item) => { return item.done; };',
        'const isDone3 = item => item.done;   // short form: return is automatic',
        '',
        'const groceries = [',
        '  { name: "milk", done: false },',
        '  { name: "eggs", done: true }',
        '];',
        '',
        'console.log(groceries.filter(isDone).length);            // pass the function itself',
        'console.log(groceries.filter(item => !item.done).length); // or write it in place'
      ),
      after: L(
        "Arrow rules:",
        "- One parameter: parentheses are optional. Zero, or two or more: parentheses needed: `() => ...`, `(a, b) => ...`.",
        "- **No braces:** the value after `=>` is returned automatically.",
        "- **With braces:** it's a normal body, so you must write `return`. This is the #1 arrow bug.",
        "- To return an object in the short form, wrap it in parentheses: `item => ({ ...item, done: true })`. Without them, the braces read as a body.",
        "- Pass the function, don't call it: `filter(isDone)`, not `filter(isDone())`."
      )
    },
    tryIt: {
      prompt: L(
        "- Write `isDone3` with braces but no `return`: `item => { item.done }`. Use it in `filter`. What happens?",
        "- Try `groceries.map(item => item.name.toUpperCase())`.",
        "- Try `groceries.filter(isDone())`. Read the error."
      )
    },
    bug: {
      story: "Claude's labels come out as `[undefined, undefined]`. Fix it so it prints `['2 x milk', '12 x eggs']`.",
      code: L(
        'const groceries = [',
        '  { name: "milk", qty: 2 },',
        '  { name: "eggs", qty: 12 }',
        '];',
        '',
        'const labels = groceries.map(item => {',
        '  `${item.qty} x ${item.name}`;',
        '});',
        '',
        'console.log(labels);'
      ),
      tests: [
        NO_ERRORS,
        { name: "`labels` is ['2 x milk', '12 x eggs']", check: same("labels", ["2 x milk", "12 x eggs"], "labels") }
      ],
      hints: [
        "The arrow has braces. What does a function with braces need, to give a value back?",
        "Add `return` before the template literal on line 7. (Or delete the braces, so the arrow returns the template literal by itself.)"
      ],
      fix: L(
        'const groceries = [',
        '  { name: "milk", qty: 2 },',
        '  { name: "eggs", qty: 12 }',
        '];',
        '',
        'const labels = groceries.map(item => {',
        '  return `${item.qty} x ${item.name}`;',
        '});',
        '',
        'console.log(labels);'
      ),
      explain: "Braces turn an arrow into a normal function body, and normal bodies need `return`. When `map` gives you `undefined`s, look at the arrow's braces first."
    },
    write: {
      task: L(
        "Write `checkAll(list)`. It **returns a new array** where every item is a copy with `done: true`.",
        "- Use `map`, and spread to copy each item.",
        "- Don't change `list` or its items.",
        "",
        "Print `checkAll(groceries)` once. Watch out: returning an object from a short arrow needs parentheses."
      ),
      starter: L(
        'const groceries = [',
        '  { name: "milk", done: false },',
        '  { name: "eggs", done: true }',
        '];',
        '',
        '// Your code here',
        ''
      ),
      tests: [
        { name: "Every item comes back with done: true", check: returns('checkAll([{ name: "a", done: false }, { name: "b", done: true }])', [{ name: "a", done: true }, { name: "b", done: true }]) },
        { name: "Keeps other properties", check: returns('checkAll([{ name: "jam", qty: 2, done: false }])', [{ name: "jam", qty: 2, done: true }]) },
        { name: "Empty list gives []", check: returns("checkAll([])", []) },
        { name: "The original list and items don't change", check: R`const input = [{ name: "a", done: false }]; const first = input[0]; const r = captureLogs(() => checkAll(input)); if (r.error) return r.error.name + ": " + r.error.message; return (input.length === 1 && input[0] === first && first.done === false && r.value !== input && r.value[0] !== first) || "The input changed, or the result shares objects with it";` },
        { name: "Uses `map`", check: R`return /\.map\s*\(/.test(src) || "Use list.map(...)";` }
      ],
      hints: [
        "`function checkAll(list) { return list.map(item => ...); }` Each new item is `{ ...item, done: true }`.",
        "In the short arrow form, wrap the object in parentheses: `item => ({ ...item, done: true })`."
      ],
      solution: L(
        'const groceries = [',
        '  { name: "milk", done: false },',
        '  { name: "eggs", done: true }',
        '];',
        '',
        'function checkAll(list) {',
        '  return list.map(item => ({ ...item, done: true }));',
        '}',
        '',
        'console.log(checkAll(groceries));'
      ),
      wrong: [
        { label: "changes items inside map", code: L('const groceries = [', '  { name: "milk", done: false },', '  { name: "eggs", done: true }', '];', 'function checkAll(list) {', '  return list.map(item => { item.done = true; return item; });', '}', 'console.log(checkAll(groceries));') },
        { label: "forEach, returns the same list", code: L('const groceries = [', '  { name: "milk", done: false },', '  { name: "eggs", done: true }', '];', 'function checkAll(list) {', '  list.forEach(item => { item.done = true; });', '  return list;', '}', 'console.log(checkAll(groceries));') },
        { label: "braces, no return", code: L('const groceries = [', '  { name: "milk", done: false },', '  { name: "eggs", done: true }', '];', 'function checkAll(list) {', '  return list.map(item => { ({ ...item, done: true }); });', '}', 'console.log(checkAll(groceries));') },
        { label: "object without parentheses (SyntaxError)", code: L('const groceries = [', '  { name: "milk", done: false },', '  { name: "eggs", done: true }', '];', 'function checkAll(list) {', '  return list.map(item => { ...item, done: true });', '}', 'console.log(checkAll(groceries));') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const double = n => n * 2;', 'console.log(double(4));'),
        options: ["8", "undefined", "4", "n * 2"], answer: 0,
        explain: "No braces, so `n * 2` is returned automatically."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const double = n => { n * 2 };', 'console.log(double(4));'),
        options: ["8", "undefined", "4", "a SyntaxError"], answer: 1,
        explain: "Braces make a body, and the body has no `return`."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const make = n => ({ qty: n });', 'console.log(make(3));'),
        options: ["{qty: 3}", "undefined", "3", "a SyntaxError"], answer: 0,
        explain: "The parentheses tell JavaScript the braces are an object, not a body."
      },
      {
        type: "predict", q: "What will this print?",
        code: 'console.log([1, 2, 3].filter(n => n > 1).map(n => n * 10));',
        options: ["[20, 30]", "[10, 20, 30]", "[2, 3]", "[false, true, true]"], answer: 0,
        explain: "`filter` keeps 2 and 3, then `map` multiplies each by 10."
      },
      {
        q: "You have `function isDone(item) { ... }`. Which line passes it to `filter` correctly?",
        options: ["`list.filter(isDone)`", "`list.filter(isDone())`", "`list.filter(\"isDone\")`", "`list.filter(function isDone)`"], answer: 0,
        explain: "Pass the function itself. `isDone()` would call it right away, with no item."
      }
    ],
    keyIdeas: [
      "`x => x.done` is a function. No braces: the value is returned automatically.",
      "With braces you need `return`. `map` giving `undefined`s means a missing `return`.",
      "Short-form object return needs parentheses: `x => ({ ...x })`. Pass callbacks without `()`."
    ]
  });

  /* ===================================================================== 3.4 */
  add({
    id: "3.4",
    title: "Default and object parameters",
    building: "HQ's `addItem` takes one options object, so every call reads clearly and qty defaults to 1.",
    idea: {
      text: "A [[default parameter]] gives a parameter a value when none is passed: `qty = 1`. When a function needs several inputs, AI often passes **one object** and pulls it apart in the parameter list.",
      example: L(
        'function addItem(list, name, qty = 1) {',
        '  list.push({ name, qty });   // short for { name: name, qty: qty }',
        '  return list.length;',
        '}',
        'const groceries = [];',
        'addItem(groceries, "milk");      // qty defaults to 1',
        'addItem(groceries, "eggs", 12);',
        'console.log(groceries);',
        '',
        '// Object parameter: names instead of positions',
        'function makeTimer({ label, minutes = 10, warnAt = 5 }) {',
        '  return `${label}: ${minutes} min, warn at ${warnAt}`;',
        '}',
        'console.log(makeTimer({ label: "Pizza", minutes: 12 }));'
      ),
      after: L(
        "- A default only kicks in for `undefined` (missing). Passing `0` or `null` keeps that value.",
        "- `{ name, qty }` is [[shorthand property]] syntax: the property takes the variable of the same name.",
        "- Object parameters: order doesn't matter, and the call says what each value means. Compare `makeTimer({ label: \"Pizza\", minutes: 12 })` with `makeTimer(\"Pizza\", 12, 5)`.",
        "- Calling with **no object at all** crashes, because it tries to pull apart `undefined`. The safe version adds `= {}`: `function makeTimer({ label, minutes = 10 } = {})`."
      )
    },
    tryIt: {
      prompt: L(
        '- Call `makeTimer({ minutes: 3, label: "Eggs" })`. Does the order matter?',
        '- Call `addItem(groceries, "chips", 0)`. Is qty 0 or 1?',
        "- Call `makeTimer()` with nothing. Read the error. Then add `= {}` and try again."
      )
    },
    bug: {
      story: "Claude's timer helper works with options, but the quick timer (no options at all) crashes. Fix the function so both lines print: `Pizza: 12 min` and `Timer: 10 min`.",
      code: L(
        'function startTimer({ label = "Timer", minutes = 10 }) {',
        '  return `${label}: ${minutes} min`;',
        '}',
        '',
        'console.log(startTimer({ label: "Pizza", minutes: 12 }));',
        'console.log(startTimer());   // quick timer, all defaults'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints Pizza: 12 min, then Timer: 10 min", check: R`return JSON.stringify(logs) === JSON.stringify(["Pizza: 12 min", "Timer: 10 min"]) || "Printed: " + JSON.stringify(logs);` },
        { name: "startTimer() with nothing returns \"Timer: 10 min\"", check: returns("startTimer()", "Timer: 10 min") },
        { name: "startTimer({ minutes: 3 }) returns \"Timer: 3 min\"", check: returns("startTimer({ minutes: 3 })", "Timer: 3 min") }
      ],
      hints: [
        "Read the error: it can't pull `label` out of `undefined`. What does the function receive when you call it with nothing?",
        "Give the whole object a default too: `function startTimer({ label = \"Timer\", minutes = 10 } = {})`."
      ],
      fix: L(
        'function startTimer({ label = "Timer", minutes = 10 } = {}) {',
        '  return `${label}: ${minutes} min`;',
        '}',
        '',
        'console.log(startTimer({ label: "Pizza", minutes: 12 }));',
        'console.log(startTimer());   // quick timer, all defaults'
      ),
      explain: "`Cannot destructure property ... of undefined` means a function expected an object and got nothing. The fix belongs in the function (`= {}`), so every caller is safe. Don't patch just this one call."
    },
    write: {
      task: L(
        "Write `addItem(list, { name, qty = 1, addedBy = \"Beth\" })`. It:",
        "1. Makes a new item `{ name, qty, addedBy, done: false }`.",
        "2. Pushes it onto `list`.",
        "3. **Returns** the new item.",
        "",
        "`qty: 0` must stay 0. (It means \"don't need any\".) Print `addItem(groceries, { name: \"milk\" })` once."
      ),
      starter: "const groceries = [];\n\n// Your code here\n",
      tests: [
        { name: "Defaults: qty 1, addedBy Beth, done false", check: returns('addItem([], { name: "milk" })', { name: "milk", qty: 1, addedBy: "Beth", done: false }) },
        { name: "Uses the values passed in", check: returns('addItem([], { name: "eggs", qty: 12, addedBy: "Nick" })', { name: "eggs", qty: 12, addedBy: "Nick", done: false }) },
        { name: "qty: 0 stays 0", check: R`const r = captureLogs(() => addItem([], { name: "chips", qty: 0 })); if (r.error) return r.error.name + ": " + r.error.message; return (r.value && r.value.qty === 0) || "qty came back as " + fmt(r.value && r.value.qty);` },
        { name: "Pushes the same item it returns", check: R`const list = []; const r = captureLogs(() => addItem(list, { name: "jam" })); if (r.error) return r.error.name + ": " + r.error.message; return (list.length === 1 && list[0] === r.value) || "list is " + fmt(list);` },
        { name: "Your code prints the milk item", check: R`return logs.some(l => l.includes("milk") && l.includes("Beth")) || "Printed: " + JSON.stringify(logs);` }
      ],
      hints: [
        "Copy the signature from the task exactly. Inside: `const item = { name, qty, addedBy, done: false };`",
        "Then `list.push(item);` and `return item;`. Print with `console.log(addItem(groceries, { name: \"milk\" }));`"
      ],
      solution: L(
        'const groceries = [];',
        '',
        'function addItem(list, { name, qty = 1, addedBy = "Beth" }) {',
        '  const item = { name, qty, addedBy, done: false };',
        '  list.push(item);',
        '  return item;',
        '}',
        '',
        'console.log(addItem(groceries, { name: "milk" }));'
      ),
      wrong: [
        { label: "qty || 1 (turns 0 into 1)", code: L('const groceries = [];', 'function addItem(list, options) {', '  const item = { name: options.name, qty: options.qty || 1, addedBy: options.addedBy || "Beth", done: false };', '  list.push(item);', '  return item;', '}', 'console.log(addItem(groceries, { name: "milk" }));') },
        { label: "returns the list length", code: L('const groceries = [];', 'function addItem(list, { name, qty = 1, addedBy = "Beth" }) {', '  return list.push({ name, qty, addedBy, done: false });', '}', 'console.log(addItem(groceries, { name: "milk" }));') },
        { label: "no done: false", code: L('const groceries = [];', 'function addItem(list, { name, qty = 1, addedBy = "Beth" }) {', '  const item = { name, qty, addedBy };', '  list.push(item);', '  return item;', '}', 'console.log(addItem(groceries, { name: "milk" }));') },
        { label: "pushes a different object than it returns", code: L('const groceries = [];', 'function addItem(list, { name, qty = 1, addedBy = "Beth" }) {', '  const item = { name, qty, addedBy, done: false };', '  list.push({ ...item });', '  return item;', '}', 'console.log(addItem(groceries, { name: "milk" }));') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('function f(qty = 1) {', '  return qty;', '}', 'console.log(f(), f(0), f(null));'),
        options: ["1 0 null", "1 1 1", "1 0 1", "undefined 0 null"], answer: 0,
        explain: "Defaults only replace `undefined`. `0` and `null` are real values."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const name = "milk";', 'const qty = 2;', 'console.log({ name, qty });'),
        options: ["{name: 'milk', qty: 2}", "{name: name, qty: qty}", "['milk', 2]", "a SyntaxError"], answer: 0,
        explain: "Shorthand: `{ name }` means `{ name: name }`."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('function diff({ a, b }) {', '  return a - b;', '}', 'console.log(diff({ b: 1, a: 5 }));'),
        options: ["4", "-4", "NaN", "undefined"], answer: 0,
        explain: "Object parameters match by name, not position. `a` is 5, `b` is 1."
      },
      {
        q: "`TypeError: Cannot destructure property 'label' of 'undefined'`. What happened?",
        options: ["A function with an object parameter was called with no object", "`label` is misspelled", "The object had no `label` property", "`label` is a `const`"], answer: 0,
        explain: "A missing property would just be `undefined`. This error means the whole object was missing. Fix: `= {}` after the parameter."
      }
    ],
    keyIdeas: [
      "Defaults (`qty = 1`) fill in only for `undefined`. `0` and `null` stay.",
      "Object parameters read like named arguments: `makeTimer({ label, minutes })`.",
      "Add `= {}` so calling with nothing doesn't crash."
    ]
  });

  /* ===================================================================== 3.5 */
  add({
    id: "3.5",
    title: "Scope",
    building: "HQ's helper functions keep their working variables private, so they can't overwrite each other.",
    idea: {
      text: "[[scope|Scope]] is where a variable can be seen. `let` and `const` live inside the nearest `{ }`. Code inside can see out. Code outside can't see in.",
      example: L(
        'const appName = "Nitecki HQ";       // outside everything: visible everywhere',
        '',
        'function startTimer(label) {',
        '  const startedAt = "6:00pm";       // only inside startTimer',
        '  console.log(`${appName}: ${label} started at ${startedAt}`);',
        '}',
        'startTimer("Pizza");',
        '',
        'if (true) {',
        '  const note = "inside the if";',
        '  console.log(note);                // works here',
        '}',
        '// console.log(startedAt);         // ReferenceError out here',
        '// console.log(note);              // ReferenceError too'
      ),
      after: L(
        "- Inner code can read and change outer variables. Outer code can't see inner ones.",
        "- [[shadowing|Shadowing]]: an inner variable with the same name as an outer one hides it. Changes go to the inner one, and the outer one stays the same.",
        "- Each call to a function gets fresh variables of its own.",
        "- Old `var` ignores `if` and loop blocks: only functions contain it. One more reason to read `var` code slowly.",
        "- Keep variables as local as you can. Fewer outside variables, fewer surprises."
      )
    },
    tryIt: {
      prompt: L(
        "- Remove the `//` from the `startedAt` line. Read the error.",
        '- Inside `startTimer`, add `const appName = "Timer";` at the top. What prints now? (Shadowing.)',
        "- Call `startTimer` twice with different labels."
      )
    },
    bug: {
      story: "Claude's total always comes out as `Total: 0`. The list has 15 things in it. Fix it.",
      code: L(
        'const groceries = [',
        '  { name: "milk", qty: 2 },',
        '  { name: "eggs", qty: 12 },',
        '  { name: "bread", qty: 1 }',
        '];',
        '',
        'let totalQty = 0;',
        'for (const item of groceries) {',
        '  let totalQty = 0;',
        '  totalQty = totalQty + item.qty;',
        '}',
        '',
        'console.log(`Total: ${totalQty}`);'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: Total: 15", check: R`return logs[0] === "Total: 15" || "Printed: " + logs[0];` },
        { name: "`totalQty` is 15", check: R`return totalQty === 15 || "totalQty is " + fmt(totalQty);` }
      ],
      hints: [
        "Count the lines that say `let totalQty`. How many variables called `totalQty` are there?",
        "Line 9 makes a second, inner `totalQty` that starts at 0 every time round. Delete line 9, so the loop adds to the outer one."
      ],
      fix: L(
        'const groceries = [',
        '  { name: "milk", qty: 2 },',
        '  { name: "eggs", qty: 12 },',
        '  { name: "bread", qty: 1 }',
        '];',
        '',
        'let totalQty = 0;',
        'for (const item of groceries) {',
        '  totalQty = totalQty + item.qty;',
        '}',
        '',
        'console.log(`Total: ${totalQty}`);'
      ),
      explain: "Shadowing: the inner `let` made a brand-new variable that hid the outer one. The loop changed the inner one, then threw it away. In review, search for a name declared twice."
    },
    write: {
      task: L(
        "Write `countDone(list)`. It returns how many items have `done: true`.",
        "- Keep the counter **inside** the function. No variables outside it.",
        "- It must give the same answer every time you call it.",
        "",
        "Print `countDone(evanChores)` once (it should be 2)."
      ),
      starter: L(
        'const evanChores = [',
        '  { task: "make bed", done: true },',
        '  { task: "homework", done: false },',
        '  { task: "pack lunch", done: true }',
        '];',
        '',
        '// Your code here',
        ''
      ),
      tests: [
        { name: "countDone(evanChores) returns 2", check: returns("countDone(evanChores)", 2) },
        { name: "Calling it again still returns 2", check: R`captureLogs(() => countDone(evanChores)); const r = captureLogs(() => countDone(evanChores)); return r.value === 2 || "The second call returned " + fmt(r.value);` },
        { name: "An empty list returns 0", check: returns("countDone([])", 0) },
        { name: "All done: 3 of 3", check: returns("countDone([{ done: true }, { done: true }, { done: true }])", 3) },
        { name: "Prints 2", check: R`return logs.includes("2") || "Printed: " + JSON.stringify(logs);` }
      ],
      hints: [
        "Start the function with `let count = 0;`, loop over `list`, add 1 when `item.done` is true, then `return count;` after the loop.",
        "Watch where `return` goes. Inside the loop, it would stop after the first item. Put it after the loop's closing `}`."
      ],
      solution: L(
        'const evanChores = [',
        '  { task: "make bed", done: true },',
        '  { task: "homework", done: false },',
        '  { task: "pack lunch", done: true }',
        '];',
        '',
        'function countDone(list) {',
        '  let count = 0;',
        '  for (const item of list) {',
        '    if (item.done) {',
        '      count = count + 1;',
        '    }',
        '  }',
        '  return count;',
        '}',
        '',
        'console.log(countDone(evanChores));'
      ),
      after: "Another way to write it: `return list.filter(item => item.done).length;` Same answer, one line.",
      wrong: [
        { label: "counter outside the function", code: L('const evanChores = [', '  { task: "make bed", done: true },', '  { task: "homework", done: false },', '  { task: "pack lunch", done: true }', '];', 'let count = 0;', 'function countDone(list) {', '  for (const item of list) {', '    if (item.done) { count = count + 1; }', '  }', '  return count;', '}', 'console.log(countDone(evanChores));') },
        { label: "counter reset inside the loop", code: L('const evanChores = [', '  { task: "make bed", done: true },', '  { task: "homework", done: false },', '  { task: "pack lunch", done: true }', '];', 'function countDone(list) {', '  let count = 0;', '  for (const item of list) {', '    let count = 0;', '    if (item.done) { count = count + 1; }', '  }', '  return count;', '}', 'console.log(countDone(evanChores));') },
        { label: "return inside the loop", code: L('const evanChores = [', '  { task: "make bed", done: true },', '  { task: "homework", done: false },', '  { task: "pack lunch", done: true }', '];', 'function countDone(list) {', '  let count = 0;', '  for (const item of list) {', '    if (item.done) { count = count + 1; }', '    return count;', '  }', '}', 'console.log(countDone(evanChores));') },
        { label: "uses evanChores instead of list", code: L('const evanChores = [', '  { task: "make bed", done: true },', '  { task: "homework", done: false },', '  { task: "pack lunch", done: true }', '];', 'function countDone(list) {', '  return evanChores.filter(item => item.done).length;', '}', 'console.log(countDone(evanChores));') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('let x = 1;', 'if (true) {', '  let x = 2;', '}', 'console.log(x);'),
        options: ["1", "2", "undefined", "a SyntaxError"], answer: 0,
        explain: "The inner `let x` is a different variable that only lives inside the braces."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('let count = 0;', 'function add() {', '  count = count + 1;', '}', 'add();', 'add();', 'console.log(count);'),
        options: ["2", "0", "1", "undefined"], answer: 0,
        explain: "No `let` inside, so `add` changes the outer `count`."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('function setup() {', '  const secret = 42;', '}', 'setup();', 'console.log(secret);'),
        options: ["42", "a ReferenceError", "undefined", "Nothing"], answer: 1,
        verify: { logs: [], errorName: "ReferenceError" },
        explain: "`secret` only exists inside `setup`. Outside, the name doesn't exist."
      },
      {
        q: "A helper function uses a counter. Where should the counter live?",
        options: ["Inside the function, so every call starts fresh", "Outside, so all functions can share it", "In a `var`", "It doesn't matter"], answer: 0,
        explain: "A counter outside keeps growing across calls. That's a classic bug: right the first time, wrong after."
      }
    ],
    keyIdeas: [
      "`let` and `const` live inside their `{ }`. Inside can see out. Outside can't see in.",
      "Declaring the same name again inside hides the outer one (shadowing). Look for names declared twice.",
      "Keep working variables local, so every function call starts fresh."
    ]
  });

  /* ===================================================================== 3.6 */
  add({
    id: "3.6",
    title: "Pure functions",
    building: "HQ's \"out of\" button gets its core logic: move an item from the pantry to the grocery list, without breaking either list.",
    idea: {
      text: "A [[pure function]] gives the same output for the same inputs, and changes nothing outside itself. It doesn't change its arguments, touch outside variables, or print. It only returns.",
      example: L(
        '// Impure: changes the list it was given',
        'function addItemImpure(list, name) {',
        '  list.push(name);',
        '  return list;',
        '}',
        '',
        '// Pure: returns a new list, leaves the input alone',
        'function addItemPure(list, name) {',
        '  return [...list, name];',
        '}',
        '',
        'const groceries = ["milk"];',
        'const next = addItemPure(groceries, "eggs");',
        'console.log(groceries, next);   // [\'milk\'] [\'milk\', \'eggs\']'
      ),
      after: L(
        "Why it matters:",
        "- **Easy to test.** Call it, check the result. Every checker in this course works this way.",
        "- **No surprises.** It can't break data somewhere else, like the `sort` bug in Lesson 2.7.",
        "- **HQ's design.** Unit 5 builds on it: state goes in, new state comes out, then the screen redraws.",
        "",
        "Some code has to be impure: saving, printing, timers, changing the page. Keep that at the edges, and keep the logic pure."
      )
    },
    tryIt: {
      prompt: L(
        '- Use `addItemImpure(groceries, "eggs")` instead. Log `groceries` after.',
        "- Call `addItemPure(groceries, \"jam\")` twice. Is `groceries` still `['milk']`?",
        "- Write `removeItem(list, name)` that returns `list.filter(...)`. Is it pure?"
      )
    },
    bug: {
      story: "Claude's `withItem` is meant to build a **preview** of the list without changing the real one. But the real list changes too. Fix the function.",
      code: L(
        'function withItem(list, name) {',
        '  const updated = list;',
        '  updated.push(name);',
        '  return updated;',
        '}',
        '',
        'const groceries = ["milk", "bread"];',
        'const preview = withItem(groceries, "eggs");  // preview only',
        '',
        'console.log("Preview:", preview);',
        'console.log("Real list:", groceries);'
      ),
      tests: [
        NO_ERRORS,
        { name: "Preview: milk, bread, eggs", check: same("preview", ["milk", "bread", "eggs"], "preview") },
        { name: "Real list unchanged: milk, bread", check: same("groceries", ["milk", "bread"], "groceries") },
        { name: "withItem never changes its input", check: R`const input = ["a"]; const r = captureLogs(() => withItem(input, "b")); return (JSON.stringify(input) === '["a"]' && JSON.stringify(r.value) === '["a","b"]') || "input became " + fmt(input) + ", result " + fmt(r.value);` }
      ],
      hints: [
        "Line 2 looks like a copy. Is it? (Lesson 2.7.)",
        "`const updated = list;` shares the same array. Make a real copy: `const updated = [...list];`, or just `return [...list, name];`"
      ],
      fix: L(
        'function withItem(list, name) {',
        '  return [...list, name];',
        '}',
        '',
        'const groceries = ["milk", "bread"];',
        'const preview = withItem(groceries, "eggs");  // preview only',
        '',
        'console.log("Preview:", preview);',
        'console.log("Real list:", groceries);'
      ),
      explain: "A new name for an array isn't a copy. When a function receives an array or object and calls `push`, `splice`, `sort`, or sets a property on it, it changes the caller's data. In review, ask of every function: *does it change its inputs?*"
    },
    write: {
      task: L(
        "HQ's \"out of\" button. Write a **pure** function `moveOutOfItem(pantry, groceries, name)` that returns `{ pantry, groceries }` with:",
        "- the item called `name` **removed** from the pantry",
        "- `{ name, qty: 1, done: false }` **added** to the grocery list, unless it's already there",
        "- if `name` isn't in the pantry: both lists unchanged",
        "",
        "Don't change the arrays you're given. Return new ones. Don't print inside the function."
      ),
      starter: L(
        'const pantry = [{ name: "rice", qty: 2 }, { name: "eggs", qty: 1 }];',
        'const groceries = [{ name: "milk", qty: 1, done: false }];',
        '',
        'function moveOutOfItem(pantry, groceries, name) {',
        '  // Your code here',
        '}',
        '',
        'console.log(moveOutOfItem(pantry, groceries, "eggs"));',
        ''
      ),
      tests: [
        { name: "Moves eggs: gone from the pantry, added to groceries", check: returns('moveOutOfItem([{ name: "rice", qty: 2 }, { name: "eggs", qty: 1 }], [{ name: "milk", qty: 1, done: false }], "eggs")', { pantry: [{ name: "rice", qty: 2 }], groceries: [{ name: "milk", qty: 1, done: false }, { name: "eggs", qty: 1, done: false }] }) },
        { name: "Doesn't change the arrays it's given", check: R`const p = [{ name: "rice", qty: 2 }, { name: "eggs", qty: 1 }]; const g = [{ name: "milk", qty: 1, done: false }]; const before = JSON.stringify([p, g]); const r = captureLogs(() => moveOutOfItem(p, g, "eggs")); if (r.error) return r.error.name + ": " + r.error.message; return (JSON.stringify([p, g]) === before && r.value.pantry !== p && r.value.groceries !== g) || "The input lists changed, or the same arrays came back";` },
        { name: "Not in the pantry: both lists unchanged", check: returns('moveOutOfItem([{ name: "rice", qty: 2 }], [], "jam")', { pantry: [{ name: "rice", qty: 2 }], groceries: [] }) },
        { name: "Already on the grocery list: not added twice", check: returns('moveOutOfItem([{ name: "milk", qty: 1 }], [{ name: "milk", qty: 2, done: false }], "milk")', { pantry: [], groceries: [{ name: "milk", qty: 2, done: false }] }) },
        { name: "Doesn't print", check: R`const r = captureLogs(() => moveOutOfItem([{ name: "a", qty: 1 }], [], "a")); return r.logs.length === 0 || "It printed: " + JSON.stringify(r.logs);` }
      ],
      hints: [
        "Three steps. 1: `find` the item in the pantry, and if it's not there, return copies of both lists. 2: `filter` it out of the pantry. 3: check the grocery list with `find` before adding.",
        L(
          "```",
          "const newPantry = pantry.filter(item => item.name !== name);",
          "const onList = groceries.find(item => item.name === name);",
          "const newGroceries = onList ? [...groceries] : [...groceries, { name, qty: 1, done: false }];",
          "return { pantry: newPantry, groceries: newGroceries };",
          "```"
        )
      ],
      solution: L(
        'const pantry = [{ name: "rice", qty: 2 }, { name: "eggs", qty: 1 }];',
        'const groceries = [{ name: "milk", qty: 1, done: false }];',
        '',
        'function moveOutOfItem(pantry, groceries, name) {',
        '  const inPantry = pantry.find(item => item.name === name);',
        '  if (!inPantry) {',
        '    return { pantry: [...pantry], groceries: [...groceries] };',
        '  }',
        '',
        '  const newPantry = pantry.filter(item => item.name !== name);',
        '  const onList = groceries.find(item => item.name === name);',
        '  const newGroceries = onList',
        '    ? [...groceries]',
        '    : [...groceries, { name, qty: 1, done: false }];',
        '',
        '  return { pantry: newPantry, groceries: newGroceries };',
        '}',
        '',
        'console.log(moveOutOfItem(pantry, groceries, "eggs"));'
      ),
      after: "This is the real logic behind HQ's \"out of\" button. In Unit 4 a click will call it. In Unit 5 its result becomes the new state.",
      wrong: [
        { label: "splice and push (changes the inputs)", code: L('function moveOutOfItem(pantry, groceries, name) {', '  const i = pantry.findIndex(item => item.name === name);', '  if (i === -1) return { pantry, groceries };', '  pantry.splice(i, 1);', '  if (!groceries.find(item => item.name === name)) groceries.push({ name, qty: 1, done: false });', '  return { pantry, groceries };', '}') },
        { label: "adds even if already on the list", code: L('function moveOutOfItem(pantry, groceries, name) {', '  if (!pantry.find(item => item.name === name)) return { pantry: [...pantry], groceries: [...groceries] };', '  return {', '    pantry: pantry.filter(item => item.name !== name),', '    groceries: [...groceries, { name, qty: 1, done: false }]', '  };', '}') },
        { label: "adds even if not in the pantry", code: L('function moveOutOfItem(pantry, groceries, name) {', '  const onList = groceries.find(item => item.name === name);', '  return {', '    pantry: pantry.filter(item => item.name !== name),', '    groceries: onList ? [...groceries] : [...groceries, { name, qty: 1, done: false }]', '  };', '}') },
        { label: "returns an array instead of an object", code: L('function moveOutOfItem(pantry, groceries, name) {', '  if (!pantry.find(item => item.name === name)) return [[...pantry], [...groceries]];', '  const onList = groceries.find(item => item.name === name);', '  return [pantry.filter(item => item.name !== name), onList ? [...groceries] : [...groceries, { name, qty: 1, done: false }]];', '}') },
        { label: "prints instead of returning", code: L('function moveOutOfItem(pantry, groceries, name) {', '  const onList = groceries.find(item => item.name === name);', '  console.log({ pantry: pantry.filter(item => item.name !== name), groceries: onList ? [...groceries] : [...groceries, { name, qty: 1, done: false }] });', '}') }
      ]
    },
    quiz: [
      {
        q: "Which function is pure?",
        options: ["`(list, x) => [...list, x]`", "`(list, x) => { list.push(x); return list; }`", "`(x) => { console.log(x); return x; }`", "`(x) => { total = total + x; return total; }`"], answer: 0,
        explain: "The others change their input, print, or change an outside variable."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('function addOne(list) {', '  list.push(1);', '  return list.length;', '}', 'const a = [];', 'addOne(a);', 'addOne(a);', 'console.log(a.length);'),
        options: ["2", "0", "1", "undefined"], answer: 0,
        explain: "`addOne` changes the array it's given. Both calls pushed into `a`."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const doubleAll = list => list.map(n => n * 2);', 'const nums = [1, 2];', 'doubleAll(nums);', 'console.log(nums);'),
        options: ["[1, 2]", "[2, 4]", "undefined", "[1, 2, 2, 4]"], answer: 0,
        explain: "`map` makes a new array, so `doubleAll` is pure. `nums` is untouched, and the result wasn't stored."
      },
      {
        q: "Why are pure functions easier to check?",
        options: ["You call them with inputs and compare the output. Nothing else can change.", "They run faster", "They can't have bugs", "They don't need tests"], answer: 0,
        explain: "That's how every checker in this course works. Impure code needs you to inspect everything it might have touched."
      }
    ],
    keyIdeas: [
      "Pure: same input, same output, and nothing outside changes. It only returns.",
      "A function that `push`es, `splice`s, `sort`s or sets properties on its arguments changes the caller's data.",
      "Keep logic pure. Put printing, saving and page changes at the edges."
    ]
  });
})();
