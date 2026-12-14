/* Cheat sheets, one per unit. Each section: { title, body (markdown) }. */
window.JSC = window.JSC || {};

(function () {
  const L = JSC.lines;
  JSC.cheatsheets = {
    1: [
      {
        title: "Running code",
        body: L(
          "```",
          '<script src="app.js" defer></script>   <!-- runs after the HTML is ready -->',
          "```",
          "- Code runs top to bottom. An error stops everything after it.",
          "- `console.log(a, b)` prints. `console.warn()` is yellow, `console.error()` is red.",
          "- `//` comments out one line. `/* ... */` comments out several.",
          "- DevTools Console: `Cmd` + `Option` + `J` (Chrome, Mac)."
        )
      },
      {
        title: "Variables",
        body: L(
          "```",
          'const appName = "Nitecki HQ";  // never gets a new value',
          "let itemCount = 0;             // can change",
          "itemCount = itemCount + 1;     // same as itemCount += 1",
          "```",
          "- Default to `const`. Read old `var` like `let`.",
          "- camelCase names: `itemCount`."
        )
      },
      {
        title: "Strings",
        body: L(
          "```",
          'const s = "  Milk ";',
          's.trim()          // "Milk"',
          's.toLowerCase()   // "  milk "',
          "s.length          // 7 (no parentheses)",
          "s[0]              // first character",
          "s[s.length - 1]   // last character",
          's.includes("il")  // true',
          "```",
          "- Methods return a **new** string. Store the result."
        )
      },
      {
        title: "Numbers",
        body: L(
          "```",
          'Number("2")      // 2       (form values are strings!)',
          '"2" + 1          // "21"    (+ glues strings)',
          '"6" * 2          // 12      (other math converts)',
          'Number("two")    // NaN',
          "Math.floor(3.7)  // 3",
          "Math.round(3.5)  // 4",
          "7 % 2            // 1 (remainder)",
          "```"
        )
      },
      {
        title: "Booleans and comparisons",
        body: L(
          "```",
          "a === b   a !== b   a > b   a <= b",
          "x && y    // and",
          "x || y    // or",
          "!x        // not",
          "```",
          "- Use `===`, not `==`. `\"\" == 0` is `true`.",
          "- One `=` stores. Three `===` compare."
        )
      },
      {
        title: "Template literals",
        body: L(
          "```",
          "`${qty} x ${item}`          // backticks only",
          "`Total: ${qty * price}`     // any expression",
          '"${qty}"                    // plain text: wrong quotes!',
          "```"
        )
      },
      {
        title: "if / else, truthy and falsy",
        body: L(
          "```",
          "if (count === 0) {",
          "  // ...",
          "} else if (count === 1) {",
          "  // ...",
          "} else {",
          "  // ...",
          "}",
          "```",
          "- Falsy: `false`, `0`, `\"\"`, `null`, `undefined`, `NaN`. Everything else is truthy.",
          "- `undefined` = never set. `null` = empty on purpose.",
          "- If 0 is a real value, don't write `if (x)`. Compare exactly."
        )
      },
      {
        title: "Errors",
        body: L(
          "- Read: **type**, then **message**, then **line**. If the line looks fine, look one line up.",
          "- `ReferenceError`: name doesn't exist (typo? renamed?).",
          "- `TypeError`: wrong use of a real thing (method on `undefined`, changing a `const`).",
          "- `SyntaxError`: code can't be read, nothing runs (missing `)` `}` or quote)."
        )
      }
    ],
    2: [
      {
        title: "Arrays",
        body: L(
          "```",
          'const list = ["milk", "eggs"];',
          "list[0]                  // first",
          "list[list.length - 1]    // last",
          "list.length              // count",
          'list.push("bread")       // add to end (gives back the new length!)',
          "list.pop()               // remove last, gives it back",
          "list[9]                  // undefined, no error",
          "```"
        )
      },
      {
        title: "Objects",
        body: L(
          "```",
          'const item = { name: "milk", qty: 2, done: false };',
          "item.qty                 // known name",
          "item[field]              // name stored in a variable",
          "item.done = true;        // change",
          "item.aisle = 4;          // add",
          "item.price               // undefined, no error",
          "```",
          "- Array of objects: `groceries[1].name`. Keep property names the same on every object."
        )
      },
      {
        title: "Loops",
        body: L(
          "```",
          "for (const item of list) { ... }              // each item",
          "for (let i = 0; i < list.length; i++) { ... } // with index: < not <=",
          "list.forEach(item => { ... });                // same idea, AI loves it",
          "",
          "let total = 0;",
          "for (const item of list) { total = total + item.qty; }",
          "```",
          "- `for...in` gives indexes, not items."
        )
      },
      {
        title: "Searching and transforming",
        body: L(
          "```",
          'names.includes("milk")                  // true / false, exact match',
          'list.find(i => i.name === "milk")       // first match or undefined',
          'list.findIndex(i => i.name === "milk")  // position or -1',
          "list.filter(i => !i.done)               // new array, some items",
          "list.map(i => i.name)                   // new array, every item changed",
          'names.join(", ")                        // one string',
          "```",
          "- One item: `find`. Some: `filter`. Every, changed: `map`. Yes/no: `includes`.",
          "- Store the result. `list.filter(...)` alone does nothing.",
          "- Check `find` results: `if (found) { ... }`."
        )
      },
      {
        title: "Copy vs change",
        body: L(
          "```",
          "const b = a;                 // NOT a copy: same thing, two names",
          "const copy = [...list];      // array copy",
          "const more = [...list, x];   // copy plus one",
          "const done = { ...item, done: true };  // object copy with a change",
          "[...list].sort()             // sort without wrecking the original",
          "```",
          "- Change the original: `push`, `pop`, `splice`, `sort`, `reverse`.",
          "- Make new: `map`, `filter`, `slice`, spread, `toSorted`.",
          "- Spread copies one level only."
        )
      },
      {
        title: "AI shorthand",
        body: L(
          "```",
          "const { name, qty } = item;     // destructuring",
          "const [first, second] = list;",
          'item.store?.aisle               // undefined instead of a crash',
          'value ?? "default"              // fallback for null/undefined only',
          'value || "default"              // fallback for ANY falsy (0, "" too!)',
          'qty === 1 ? "bag" : "bags"      // ternary',
          "```"
        )
      }
    ],
    3: [
      {
        title: "Declaring and calling",
        body: L(
          "```",
          "function showHeader() {    // declare: runs nothing yet",
          '  console.log("HQ");',
          "}",
          "showHeader();              // call: runs it",
          "showHeader;                // does NOTHING (no error either)",
          "```",
          "- `function` declarations are hoisted: callable above where they're written."
        )
      },
      {
        title: "Parameters and return",
        body: L(
          "```",
          "function formatItem(name, qty) {",
          "  return `${qty} x ${name}`;   // hands the value back, ends the function",
          "}",
          'const label = formatItem("milk", 2);',
          "```",
          "- Arguments match by **position**. Missing ones are `undefined`.",
          "- No `return` gives `undefined`. `console.log` is not `return`."
        )
      },
      {
        title: "Arrow functions",
        body: L(
          "```",
          "item => item.done                  // returns item.done",
          "(a, b) => a + b                    // 2+ params need ( )",
          "() => console.log(\"hi\")           // 0 params need ( )",
          "item => { return item.done; }      // braces need return!",
          "item => ({ ...item, done: true })  // object: wrap in ( )",
          "```",
          "- Pass callbacks without `()`: `list.filter(isDone)`."
        )
      },
      {
        title: "Default and object parameters",
        body: L(
          "```",
          "function addItem(name, qty = 1) { ... }            // default for undefined only",
          "function makeTimer({ label, minutes = 10 } = {}) { ... }",
          'makeTimer({ label: "Pizza", minutes: 12 });         // named, any order',
          "const item = { name, qty };                         // shorthand",
          "```",
          "- `Cannot destructure property ... of undefined`: add `= {}`."
        )
      },
      {
        title: "Scope",
        body: L(
          "- `let` / `const` live in the nearest `{ }`. Inside sees out, outside can't see in.",
          "- Same name declared again inside = **shadowing**: a different variable.",
          "- Counters for a function go **inside** the function.",
          "- `var` ignores blocks. Read it carefully."
        )
      },
      {
        title: "Pure functions",
        body: L(
          "```",
          "const withItem = (list, x) => [...list, x];   // pure: new array",
          "function bad(list, x) { list.push(x); }       // impure: changes the caller's list",
          "```",
          "- Pure: same input, same output, changes nothing, only returns.",
          "- Review question for every function: **does it change its inputs?**"
        )
      }
    ],
    4: [
      {
        title: "Finding elements",
        body: L(
          "```",
          'document.querySelector("#grocery-list li")     // first match, or null',
          'document.querySelectorAll("#grocery-list li")  // every match (NodeList)',
          'document.getElementById("grocery-list")        // no # here',
          'list.querySelector(".done")                    // search inside one element',
          "```",
          "- `Cannot read properties of null`: a selector one line up found nothing. Check it against the HTML."
        )
      },
      {
        title: "Changing elements",
        body: L(
          "```",
          'el.textContent = "milk";          // text: safe for anything typed',
          'el.innerHTML = "<b>milk</b>";     // HTML: never with typed text (XSS)',
          'el.classList.add("done");         // also remove, toggle, contains',
          'el.classList.toggle("done", item.done);   // on if true, off if false',
          'el.dataset.name = "milk";         // data-name="milk"',
          "```"
        )
      },
      {
        title: "Creating and rendering",
        body: L(
          "```",
          "function render() {",
          "  list.replaceChildren();                    // 1. clear",
          "  for (const item of groceries) {",
          '    const li = document.createElement("li");  // 2. make',
          "    li.textContent = item.name;               // 3. fill",
          "    list.append(li);                          // 4. add",
          "  }",
          "}",
          "```",
          "- No `append`: nothing shows, and no error. No clear: duplicates."
        )
      },
      {
        title: "Events",
        body: L(
          "```",
          'button.addEventListener("click", handleClick);   // no () after handleClick',
          'list.addEventListener("click", (event) => {       // delegation',
          '  const btn = event.target.closest("button");',
          "  if (!btn) return;",
          "  console.log(btn.dataset.name);",
          "});",
          "```",
          "- Add listeners once, never inside render.",
          "- A click changes the data, then calls render."
        )
      },
      {
        title: "Forms",
        body: L(
          "```",
          'form.addEventListener("submit", (event) => {',
          "  event.preventDefault();               // or the page reloads",
          "  const name = input.value.trim();      // read it here; always a string",
          '  if (name === "") return;',
          "  // ...change data, render, clear the input",
          "});",
          "```"
        )
      }
    ],
    5: [
      {
        title: "State and render",
        body: L(
          "```",
          'const state = { items: ["milk", "eggs"] };   // the truth, in one place',
          "",
          "function render() {                          // the picture",
          '  const list = document.querySelector("#list");',
          '  list.innerHTML = "";',
          "  for (const name of state.items) { /* build and append */ }",
          "}",
          "```",
          "- Never read the truth back from the page.",
          "- Counts, totals and filtered lists are worked out in `render`, not stored."
        )
      },
      {
        title: "Every handler",
        body: L(
          "```",
          'button.addEventListener("click", () => {',
          "  state.qty = state.qty + 1;   // 1. update",
          "  saveState();                 // 2. save",
          "  render();                    // 3. render",
          "});",
          "```",
          "- Page one step behind: render ran before the update.",
          "- Page doesn't change: render wasn't called.",
          "- Gone after a reload: save wasn't called, or ran before the update."
        )
      },
      {
        title: "Finding one item",
        body: L(
          "```",
          "const item = state.pantry.find((p) => p.name === button.dataset.name);",
          "item.inStock = !item.inStock;",
          "",
          "const kid = state.kids.find((k) => k.name === kidName);",
          "if (!kid) return;                        // find gives undefined for no match",
          "kid.chores[Number(li.dataset.index)].done = true;",
          "```",
          "- `dataset` values are strings.",
          "- Copy a list of objects: `list.map((x) => ({ ...x }))`."
        )
      },
      {
        title: "JSON",
        body: L(
          "```",
          "const text = JSON.stringify(state);     // object to text",
          "const copy = JSON.parse(text);          // text to a new object",
          "JSON.stringify(state, null, 2);         // easy to read",
          "```",
          "- Double quotes on keys and strings. No trailing commas, no comments.",
          "- `undefined` and functions are left out.",
          "- Bad text makes `JSON.parse` throw a `SyntaxError`."
        )
      },
      {
        title: "localStorage",
        body: L(
          "```",
          'const KEY = "hq-menu";                  // write the key once',
          "",
          "function loadState() {",
          "  const text = localStorage.getItem(KEY);          // null when nothing is saved",
          '  return text === null ? { dinner: "not planned" } : JSON.parse(text);',
          "}",
          "function saveState() {",
          "  localStorage.setItem(KEY, JSON.stringify(state));",
          "}",
          "```",
          "- Strings only. `\"false\"` is truthy: compare with `=== \"true\"`.",
          "- Start: load, then render. Not for passwords or keys."
        )
      }
    ],
    6: [
      {
        title: "Timers",
        body: L(
          "```",
          "const id = setTimeout(() => remind(\"Zoe\"), 1000);   // once, later",
          "clearTimeout(id);",
          "",
          "const timerId = setInterval(tick, 1000);            // again and again",
          "clearInterval(timerId);",
          "```",
          "- Pass a function. `setTimeout(remind(\"Zoe\"), 1000)` runs it now.",
          "- A callback runs after the current code is finished, even with 0 ms.",
          "- Never start a second interval while one runs. Faster and faster means doubled timers."
        )
      },
      {
        title: "Countdown math",
        body: L(
          "```",
          "const endTime = Date.now() + 5 * 60 * 1000;      // store when it ends",
          "const msLeft = Math.max(0, endTime - Date.now());",
          "",
          "const totalSeconds = Math.ceil(msLeft / 1000);",
          "const minutes = Math.floor(totalSeconds / 60);",
          "const seconds = totalSeconds % 60;",
          'const text = `${minutes}:${String(seconds).padStart(2, "0")}`;',
          "```",
          "- Don't count ticks. Ask the clock.",
          "- Compare times with `<=` or `>=`, never `===`.",
          "- `bar.style.width = `${percent}%`;` needs the unit."
        )
      },
      {
        title: "Promises",
        body: L(
          "```",
          "loadMenu()",
          "  .then((menu) => loadCook(menu.dinner))     // return what the next step needs",
          "  .then((info) => console.log(info.cook))",
          "  .catch((error) => console.log(error.message));",
          "```",
          "- Pending, then fulfilled or rejected.",
          "- `undefined` or `Promise` where you wanted data: the code read it too early."
        )
      },
      {
        title: "async and await",
        body: L(
          "```",
          "async function showMenu() {",
          "  try {",
          "    const menu = await loadMenu();",
          "    console.log(menu.dinner);",
          "  } catch (error) {",
          "    console.log(\"Could not load:\", error.message);",
          "  } finally {",
          "    // runs either way",
          "  }",
          "}",
          "```",
          "- An `async` function returns a promise.",
          "- `try/catch` only catches what is awaited inside the `try`.",
          "- A missing `await` is not an error."
        )
      },
      {
        title: "fetch",
        body: L(
          "```",
          "const response = await fetch(url);",
          "if (!response.ok) {",
          "  throw new Error(`Server said ${response.status}`);",
          "}",
          "const data = await response.json();",
          "```",
          "- A 404 or 500 does not reject. Only no answer at all does (`TypeError`).",
          "- Three looks: loading, loaded, failed."
        )
      }
    ],
    7: [
      {
        title: "Layout of a script",
        body: L(
          "```",
          "// ----- State -----      the data",
          "// ----- Helpers -----    take values, return values",
          "// ----- Render -----     draw the page from the state",
          "// ----- Updates -----    change the state, save, render",
          "// ----- Events -----     listeners: they only call updates",
          "// ----- Start -----      first render",
          "```",
          "- Write each rule once. Two blocks that look alike should be one function.",
          "- Wrong value in the state: look at updates. Right state, wrong page: look at render."
        )
      },
      {
        title: "Modules",
        body: L(
          "```",
          "// groceries.js",
          "export const LIST_NAME = \"Groceries\";",
          "export function addItem(name) { ... }",
          "",
          "// main.js",
          'import { addItem, LIST_NAME } from "./groceries.js";',
          "```",
          "```",
          '<script type="module" src="main.js"></script>',
          "```",
          "- Names must match the exports exactly. One wrong name stops the whole file.",
          "- The path needs `./` and `.js`. Modules need a web server.",
          "- What is not exported is private to its file."
        )
      },
      {
        title: "File layout",
        body: L(
          "- `state.js`: the state and its update functions. No page.",
          "- `render.js`: draws from the state. Changes nothing.",
          "- `main.js`: entry point. Listeners and the first render.",
          "- Imports point one way, toward the state. One state object, imported by all.",
          "- A `const state = ...` outside `state.js` is a second truth. Remove it."
        )
      },
      {
        title: "Classes",
        body: L(
          "```",
          "class Timer {",
          "  constructor(label, minutes) {",
          "    this.label = label;",
          "    this.msLeft = minutes * 60 * 1000;",
          "  }",
          "  tick(ms) {",
          "    this.msLeft = Math.max(0, this.msLeft - ms);",
          "  }",
          "}",
          'const dinner = new Timer("Dinner", 30);',
          "dinner.tick(1000);",
          "```",
          "- `this` is what stands before the dot when the method is called.",
          "- As a callback: `() => counter.add()`, not `counter.add`."
        )
      },
      {
        title: "Reading code you didn't write",
        body: L(
          "1. The start: the bottom of the file, or the entry point.",
          "2. The state: what does the data look like?",
          "3. The names: every `function` line, bodies skipped.",
          "4. One path: a click, its listener, the update, the render.",
          "5. Run it. `console.log` where unsure.",
          "",
          "For a bug: start at the wrong thing on the page and walk back."
        )
      }
    ],
    8: [
      {
        title: "Reading an error",
        body: L(
          "```",
          "Uncaught TypeError: Cannot read properties of undefined (reading 'name')",
          "    at formatItem (app.js:2:18)      <- where it fell over",
          "    at showList (app.js:7:17)        <- who called that",
          "    at app.js:14:1",
          "```",
          "- Line 1: what. First `at`: where. Lines below: the callers.",
          "- `(reading 'x')`: the thing before `.x` is undefined or null. Where did it come from?",
          "- `null` after `querySelector`: no element matches. Check the name in Elements.",
          "- Throw your own: `throw new Error(`No kid named ${name}`);`"
        )
      },
      {
        title: "DevTools tabs",
        body: L(
          "`Cmd` + `Option` + `I` (Chrome, Mac), or right-click and Inspect.",
          "",
          "- **Elements**: the live page.",
          "- **Console**: output and errors. Type code to try it.",
          "- **Sources**: files and breakpoints.",
          "- **Network**: requests, status codes, responses, throttling.",
          "- **Application**: Local Storage."
        )
      },
      {
        title: "Breakpoints",
        body: L(
          "- Click a line number in Sources, or write `debugger;`.",
          "- Resume: on to the next breakpoint.",
          "- Step over: next line. Step into: inside the call. Step out: back to the caller.",
          "- Scope: every variable now. Call Stack: how the code got here.",
          "- Right-click a line number: conditional breakpoint, e.g. `item.qty < 0`."
        )
      },
      {
        title: "console.log with a plan",
        body: L(
          "```",
          'console.log("after parse:", names);     // label, then the value as its own argument',
          "console.log({ qty });                    // quick label",
          "console.log(typeof qty, qty);            // looks right, acts wrong? print the type",
          "console.log(JSON.stringify(state));      // freeze a moment",
          "```",
          "- Print at the borders between steps. Cut the chain in half.",
          "- The mistake is often in an early step. Take the logs out afterwards."
        )
      },
      {
        title: "Async bugs",
        body: L(
          "- `undefined` or `Promise`: a missing `await`.",
          "- `undefined` fields after a fetch: no `response.ok` check.",
          "- Stuck on Loading, clean console: an empty `catch`.",
          "- Old data shows after a newer request: a race. Let only the latest call touch the page:",
          "```",
          "latest = latest + 1;",
          "const mine = latest;",
          "const data = await (await fetch(url)).json();",
          "if (mine !== latest) return;",
          "```"
        )
      },
      {
        title: "Reviewing AI code",
        body: L(
          "1. Run it: normal case, then empty, one item, missing value, text for a number.",
          "2. Read the diff. More changed than was asked?",
          "3. Traps: changes its input (`sort`, `push`), reads state from the page, listeners in render, no `ok` check, missing `await`, empty `catch`, a rule written twice, guessed names, `===` on times.",
          "4. Send back: the function, the input, the expected result."
        )
      }
    ],
    9: [
      {
        title: "The plan for a feature",
        body: L(
          "1. **State**: the facts. One object. Nothing that can be worked out.",
          "2. **Derived values**: functions that compute from the state.",
          "3. **Actions**: the functions that change the state. They clean their input.",
          "4. **Render**: clears and redraws the page from the state.",
          "5. **Events**: read the event, call an action.",
          "6. **Saving**: `load()` once at the start, `save()` in every action."
        )
      },
      {
        title: "The skeleton",
        body: L(
          "```",
          'const KEY = "hq-thing";',
          "",
          "function load() {",
          "  const saved = localStorage.getItem(KEY);",
          "  return saved === null ? { items: [] } : JSON.parse(saved);",
          "}",
          "const state = load();",
          "",
          "function save() { localStorage.setItem(KEY, JSON.stringify(state)); }",
          "",
          "function addItem(text) {            // action",
          "  const name = text.trim().toLowerCase();",
          '  if (name === "" || state.items.includes(name)) return;',
          "  state.items.push(name);",
          "  save();",
          "  render();",
          "}",
          "",
          "function render() { /* clear, then draw from state */ }",
          "",
          'list.addEventListener("click", (event) => {       // one listener on the parent',
          '  if (event.target.matches(".remove")) {',
          "    removeItem(Number(event.target.dataset.index));",
          "  }",
          "});",
          "",
          "render();",
          "```"
        )
      },
      {
        title: "Checks before you accept",
        body: L(
          "- Remove the **first** item of several. (`splice(index)` with no count.)",
          "- Use the **second** kid, list or tab. (Hardcoded names and index 0.)",
          "- Empty input, doubles, capitals, spaces.",
          "- Reload after **each** action. (A forgotten `save()`.)",
          "- Click Start twice. (Two intervals.)",
          "- Names that cross a file border: data attributes, ids, keys, exports.",
          "- Run to the last line after every fix."
        )
      },
      {
        title: "Reading a project",
        body: L(
          "1. Entry point: the script the HTML loads.",
          "2. Its imports: the map of the files.",
          "3. Follow one click: listener, action, state, render, page.",
          "4. Skip what the change does not touch. Functions without `export` are private to their file."
        )
      }
    ]
  };
})();
