/* Unit 7: Organizing code
   Same authoring rules as earlier units, plus:
   - A section (idea, tryIt, bug, write, or a quiz question) can have `files`:
     { "name.js": code }. The learner's code then runs as an ES module and can import from
     "./name.js". A file can import from files listed before it.
   - In a module nothing is global, so checks for those sections can only look at what was
     printed (logs) and at the page. They can't call the learner's functions.
   - The lesson page shows a section's files under "Show name.js". The idea step and quiz
     questions don't, so their text shows the file.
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
  const click = function (selector) {
    return R`{ const el = document.querySelector('` + selector + R`'); if (!el) return ` + JSON.stringify("Can't find " + selector + " on the page") + R`; const e = tryEvent(() => el.click()); if (e) return e.name + ": " + e.message; } `;
  };
  const textIs = function (selector, want, label) {
    return R`{ const t = document.querySelector('` + selector + R`').textContent; if (t !== ` + JSON.stringify(want) + R`) return "` + label + R`: " + JSON.stringify(t); } `;
  };
  const textsAre = function (selector, want, label) {
    return R`{ const got = JSON.stringify([...document.querySelectorAll('` + selector + R`')].map(el => el.textContent)); if (got !== ` +
      JSON.stringify(JSON.stringify(want)) + R`) return "` + label + R`: " + got; } `;
  };
  const callIs = function (call, want) {
    return R`{ const r = captureLogs(() => ` + call + R`); if (r.error) return r.error.name + ": " + r.error.message; if (JSON.stringify(r.value) !== ` + JSON.stringify(JSON.stringify(want)) + R`) return ` + JSON.stringify(call + " returned ") + R` + fmt(r.value); } `;
  };
  const addByForm = function (name) {
    return R`{ document.querySelector("#name").value = ` + JSON.stringify(name) + R`; const s = submitForm(document.querySelector("#add-form")); if (s.error) return s.error.name + ": " + s.error.message; } `;
  };
  // A file shown inside lesson text.
  const fileBlock = function (name, code) {
    return ["**" + name + "**", "```"].concat(code.split("\n"), ["```"]);
  };

  /* ===================================================================== 7.1 */
  const HTML_71 = L(
    '<h2>Groceries</h2>',
    '<ul id="list" class="list"></ul>',
    '<form id="add-form">',
    '  <label for="name">Item</label>',
    '  <input id="name">',
    '  <button>Add</button>',
    '</form>',
    '<button id="quick-milk">Quick add: milk</button>'
  );
  const RENDER_71 = [
    'function render() {',
    '  const list = document.querySelector("#list");',
    '  list.innerHTML = "";',
    '  for (const name of state.items) {',
    '    const li = document.createElement("li");',
    '    li.textContent = name;',
    '    list.append(li);',
    '  }',
    '}'
  ];
  const ONE_PLACE = [
    '// ----- State -----',
    'const state = { items: ["eggs"] };',
    '',
    '// ----- Updates -----',
    'function addItem(name) {',
    '  const clean = name.trim();',
    '  if (clean === "") return;',
    '  if (state.items.includes(clean)) return;',
    '  state.items.push(clean);',
    '  render();',
    '}',
    '',
    '// ----- Render -----'
  ].concat(RENDER_71, [
    '',
    '// ----- Events -----',
    'document.querySelector("#add-form").addEventListener("submit", (event) => {',
    '  event.preventDefault();',
    '  const input = document.querySelector("#name");',
    '  addItem(input.value);',
    '  input.value = "";',
    '});',
    '',
    'document.querySelector("#quick-milk").addEventListener("click", () => {',
    '  addItem("milk");',
    '});',
    '',
    '// ----- Start -----',
    'render();'
  ]);
  const inlineForm = function (ruleLines) {
    return L.apply(null, [
      'const state = { items: ["eggs"] };',
      ''
    ].concat(RENDER_71, [''], ruleLines, [
      'document.querySelector("#add-form").addEventListener("submit", (event) => {',
      '  event.preventDefault();',
      '  const input = document.querySelector("#name");'
    ], arguments[1], [
      '  input.value = "";',
      '});',
      '',
      'render();'
    ]));
  };
  const CAN_ADD_OK = [
    'function canAdd(items, name) {',
    '  const clean = name.trim();',
    '  return clean !== "" && !items.includes(clean);',
    '}',
    ''
  ];
  const USE_CAN_ADD = [
    '  if (canAdd(state.items, input.value)) {',
    '    state.items.push(input.value.trim());',
    '    render();',
    '  }'
  ];

  add({
    id: "7.1",
    title: "Why split code",
    building: "HQ's script gets an order: every piece of code has one job and one place.",
    idea: {
      text: L(
        "As a script grows, the question changes from *does it work* to *where is the code that does this?*",
        "",
        "Group code by **job**. This unit's layout, which you have been using since Unit 5:",
        "1. **State**: the data.",
        "2. **Updates**: functions that change the state.",
        "3. **Render**: draws the page from the state.",
        "4. **Events**: listeners. They only call update functions.",
        "5. **Start**: the first render.",
        "",
        "Keeping jobs apart is called [[separation of concerns]]."
      ),
      html: HTML_71,
      example: L.apply(null, ONE_PLACE),
      after: L(
        "- The rules for adding (trim, no empty names, no doubles) are written **once**, in `addItem`. Both the form and the button call it.",
        "- Writing a rule once has a name: [[DRY]], *don't repeat yourself*. A rule that exists twice will be changed in one place and forgotten in the other.",
        "- Each part can be read alone. A wrong list on the page: look at render. A wrong item in the state: look at updates.",
        "",
        "This is still one file. The next lesson moves the parts into files of their own."
      )
    },
    tryIt: {
      prompt: L(
        "- Add an item by the form. Press the quick button twice. One milk.",
        "- New rule: names are saved in lower case. How many lines do you change? (`clean.toLowerCase()`)",
        "- Add a second quick button in your head: *Quick add: bread*. How many lines would it need?"
      )
    },
    bug: {
      story: L(
        "Claude wrote the form first, with all the rules inside its handler. For the quick button it copied the code and left a rule out. Press **Quick add: milk** twice: milk is on the list twice.",
        "",
        "Put the rules in one function, `addItem(name)`, and make both handlers call it."
      ),
      html: HTML_71,
      code: L.apply(null, [
        'const state = { items: ["eggs"] };',
        ''
      ].concat(RENDER_71, [
        '',
        'document.querySelector("#add-form").addEventListener("submit", (event) => {',
        '  event.preventDefault();',
        '  const input = document.querySelector("#name");',
        '  const clean = input.value.trim();',
        '  if (clean !== "" && !state.items.includes(clean)) {',
        '    state.items.push(clean);',
        '    render();',
        '  }',
        '  input.value = "";',
        '});',
        '',
        'document.querySelector("#quick-milk").addEventListener("click", () => {',
        '  state.items.push("milk");',
        '  render();',
        '});',
        '',
        'render();'
      ])),
      tests: [
        NO_ERRORS,
        { name: "Quick add twice gives one milk", check: click("#quick-milk") + click("#quick-milk") + textsAre("#list li", ["eggs", "milk"], "After two clicks on the quick button the list shows") + R`return true;` },
        { name: "The form still adds, and still refuses doubles and empty names", check: addByForm("  bread ") + addByForm("bread") + addByForm("   ") + textsAre("#list li", ["eggs", "milk", "bread"], "After adding bread twice and an empty name, the list shows") + R`return true;` },
        { name: "One function, addItem, holds the rules", check: R`if (typeof addItem !== "function") return "There is no function named addItem"; const pushes = (src.match(/\.push\s*\(/g) || []).length; if (pushes !== 1) return "state.items.push appears " + pushes + " times. It should be in one place."; addItem("milk"); addItem(" rice "); ` + textsAre("#list li", ["eggs", "milk", "bread", "rice"], "After addItem(\\\"milk\\\") and addItem(\\\" rice \\\") the list shows") + R`return true;` }
      ],
      hints: [
        "The quick button's handler pushes without asking if milk is already there. You could copy the check into it. What happens at the next rule change?",
        "Write `function addItem(name)` with the trim, the two checks, the push and the render. Each handler then has one line that matters: `addItem(input.value);` and `addItem(\"milk\");`."
      ],
      fix: L.apply(null, ONE_PLACE),
      explain: "The same job was written twice, and the copies had already drifted apart. Patching the second copy would fix today's bug and keep the cause. AI tools produce this often: asked for a feature, they add new code next to the old instead of reusing it. In a review, look for two blocks that look alike, and ask for one function."
    },
    write: {
      task: L(
        "The rule *may this name be added?* sits inside the form handler. Pull it out.",
        "",
        "1. Write `canAdd(items, name)`. It returns `true` when the trimmed name is not empty and not already in `items`. Otherwise `false`. It changes nothing and touches no page.",
        "2. Make the form handler use it.",
        "",
        "The page must work as before."
      ),
      html: HTML_71,
      starter: inlineForm(['// Write canAdd(items, name) here', '', ''], [
        '  const clean = input.value.trim();',
        '  if (clean !== "" && !state.items.includes(clean)) {',
        '    state.items.push(clean);',
        '    render();',
        '  }'
      ]),
      tests: [
        NO_ERRORS,
        { name: "canAdd says yes to a new name", check: R`if (typeof canAdd !== "function") return "There is no function named canAdd"; ` + callIs('canAdd(["milk"], "eggs")', true) + callIs('canAdd([], " rice ")', true) + R`return true;` },
        { name: "canAdd says no to doubles and empty names", check: callIs('canAdd(["milk"], "milk")', false) + callIs('canAdd(["milk"], " milk ")', false) + callIs('canAdd(["milk"], "   ")', false) + R`return true;` },
        { name: "canAdd changes nothing", check: R`const items = ["milk"]; const before = document.querySelectorAll("#list li").length; canAdd(items, "eggs"); return (items.length === 1 && state.items.length === 1 && document.querySelectorAll("#list li").length === before) || "canAdd should only answer true or false";` },
        { name: "The form uses it, and works as before", check: R`if (!/canAdd\s*\(/.test(src.replace(/function\s+canAdd\s*\(/, ""))) return "The form handler should call canAdd"; ` + addByForm(" bread ") + addByForm("bread") + addByForm("") + textsAre("#list li", ["eggs", "bread"], "After adding bread twice and an empty name, the list shows") + R`return true;` }
      ],
      hints: [
        "`canAdd` is two lines: `const clean = name.trim();` and `return clean !== \"\" && !items.includes(clean);`.",
        "In the handler: `if (canAdd(state.items, input.value)) { state.items.push(input.value.trim()); render(); }`"
      ],
      solution: inlineForm(CAN_ADD_OK, USE_CAN_ADD),
      wrong: [
        { label: "canAdd also adds the item", code: inlineForm(['function canAdd(items, name) {', '  const clean = name.trim();', '  if (clean === "" || items.includes(clean)) return false;', '  items.push(clean);', '  return true;', '}', ''], ['  if (canAdd(state.items, input.value)) {', '    render();', '  }']) },
        { label: "no trim", code: inlineForm(['function canAdd(items, name) {', '  return name !== "" && !items.includes(name);', '}', ''], USE_CAN_ADD) },
        { label: "written, never used", code: inlineForm(CAN_ADD_OK, ['  const clean = input.value.trim();', '  if (clean !== "" && !state.items.includes(clean)) {', '    state.items.push(clean);', '    render();', '  }']) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const state = { items: ["milk"] };', '', 'function canAdd(items, name) {', '  return name !== "" && !items.includes(name);', '}', '', 'console.log(canAdd(state.items, "milk"), canAdd(state.items, "eggs"), state.items.length);'),
        options: ["false true 1", "true false 1", "false true 2", "false false 1"], answer: 0,
        explain: "`canAdd` only answers a question. It doesn't add anything, so the list still has 1 item."
      },
      {
        q: "The same five lines appear in two click handlers. What is the risk?",
        options: ["A later change gets made in one copy and forgotten in the other", "The page loads slower", "The browser refuses to run duplicated code", "There is no risk"], answer: 0,
        explain: "Two copies of a rule drift apart. One function, called from both places, can't."
      },
      {
        q: "An item shows up on the page with spaces around its name. In a script laid out as state, updates, render, events: where do you look first?",
        options: ["Updates: the function that adds the item", "Render", "Start", "The HTML"], answer: 0,
        explain: "The bad value is **in the state**, so the fault is where the state gets changed. Render only draws what it is given."
      },
      {
        q: "Which function is easiest to check by itself?",
        options: ["`canAdd(items, name)`, which returns true or false", "A click handler that reads an input and changes the page", "`render()`", "They are all the same"], answer: 0,
        explain: "A function that takes values and returns a value needs no page and no clicks. Call it with a few inputs and look at the answers."
      }
    ],
    keyIdeas: [
      "Group code by job: state, updates, render, events, start.",
      "Write each rule once (DRY). Handlers call update functions.",
      "Pull decisions into small functions that return a value. They are easy to check."
    ]
  });

  /* ===================================================================== 7.2 */
  const GROCERIES_JS = L(
    'const items = ["milk", "eggs"];      // not exported: private to this file',
    '',
    'export const LIST_NAME = "Groceries";',
    '',
    'export function addItem(name) {',
    '  items.push(name);',
    '}',
    '',
    'export function countItems() {',
    '  return items.length;',
    '}'
  );
  const PANTRY_JS = L(
    'const stock = { rice: true, eggs: true };',
    '',
    'export const PANTRY_NAME = "Pantry";',
    '',
    'export function inStock(name) {',
    '  return stock[name] === true;',
    '}',
    '',
    'export function markOut(name) {',
    '  stock[name] = false;',
    '}'
  );
  const TOOLS_JS = L('export const SIZE = 3;', '', 'export function double(n) {', '  return n * 2;', '}');
  const COUNTER_JS = L('let count = 0;', '', 'export function add() {', '  count = count + 1;', '  return count;', '}');

  add({
    id: "7.2",
    title: "Modules",
    building: "HQ's grocery code moves into its own file, and the main script imports what it needs.",
    idea: {
      text: L.apply(null, [
        "A [[module]] is a JavaScript file that says what it shares.",
        "",
        "- `export` in front of a function or `const` makes it available to other files.",
        "- `import { name } from \"./file.js\";` brings it into this file.",
        "- Everything else stays private to its file. Nothing is global.",
        "",
        "Next to your script is this file:",
        ""
      ].concat(fileBlock("groceries.js", GROCERIES_JS))),
      files: { "groceries.js": GROCERIES_JS },
      example: L(
        'import { addItem, countItems, LIST_NAME } from "./groceries.js";',
        '',
        'addItem("bread");',
        'console.log(LIST_NAME, countItems());',
        'console.log(typeof items);'
      ),
      after: L(
        "- The names in the braces must match the exported names exactly.",
        "- In the browser the path needs both the `./` and the `.js`.",
        "- `items` is not exported, so this file can't see it: `typeof items` is `\"undefined\"`. Other files can only change the list through `addItem`.",
        "- The page loads the main file with `<script type=\"module\" src=\"main.js\"></script>`. Modules always run after the HTML is ready.",
        "- Modules need a web server. A page opened straight from disk can't import.",
        "",
        "You will also see a [[default export]]: `export default function ...` in the file, and `import anyName from \"./file.js\"` with no braces. One per file."
      )
    },
    tryIt: {
      prompt: L(
        "- Change `addItem` in the import line to `addItems`. Read the error: it names the file and the missing export.",
        "- Fix it. Change the path to `\"groceries.js\"`, without `./`. Read that error too.",
        "- Fix it. Rename on import: `import { countItems as count } from \"./groceries.js\";` and use `count()`."
      )
    },
    bug: {
      story: L(
        "Claude split the pantry code into `pantry.js` and wrote this main script. Run it: a `SyntaxError`, and nothing prints at all.",
        "",
        "It should print:",
        "```",
        "Pantry",
        "eggs in stock: false",
        "```"
      ),
      files: { "pantry.js": PANTRY_JS },
      code: L(
        'import { PANTRY_NAME, isInStock, markOut } from "./pantry.js";',
        '',
        'console.log(PANTRY_NAME);',
        'markOut("eggs");',
        'console.log("eggs in stock:", isInStock("eggs"));'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints Pantry, then eggs in stock: false", check: logsAre(["Pantry", "eggs in stock: false"]) },
        { name: "Imports from pantry.js", check: R`return /from\s*["']\.\/pantry\.js["']/.test(src) || "Keep the import from \"./pantry.js\"";` }
      ],
      hints: [
        "Read the error message to the end: it names one export that `pantry.js` does not have. Open the file with **Show pantry.js** and compare the names.",
        "The file exports `inStock`. Use that name in the import line and in the last line."
      ],
      fix: L(
        'import { PANTRY_NAME, inStock, markOut } from "./pantry.js";',
        '',
        'console.log(PANTRY_NAME);',
        'markOut("eggs");',
        'console.log("eggs in stock:", inStock("eggs"));'
      ),
      explain: "Imports are checked before any line runs. One wrong name stops the whole file, which is why not even `Pantry` was printed. That is a feature: a typo is caught at once, and the message names the file and the export. AI often guesses export names (`isInStock`, `getItems`) from what would be usual. The file is the authority: open it and read its `export` lines."
    },
    write: {
      task: L(
        "Use `pantry.js`. Open it with **Show pantry.js** to see what it exports. Don't copy its code.",
        "",
        "1. Import what you need.",
        "2. Mark `rice` as out.",
        "3. Print one line with the pantry's name and both items:",
        "```",
        "Pantry: rice false, eggs true",
        "```"
      ),
      files: { "pantry.js": PANTRY_JS },
      starter: L(
        '// Your import line, then the code',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: Pantry: rice false, eggs true", check: logsAre(["Pantry: rice false, eggs true"]) },
        { name: "Imports from pantry.js", check: R`return /import\s*\{[^}]*\}\s*from\s*["']\.\/pantry\.js["']/.test(src) || "Start with: import { ... } from \"./pantry.js\";";` },
        { name: "Uses the file's functions, and no copies", check: R`if (/function\s+(inStock|markOut)\b|const\s+stock\b/.test(src)) return "Don't copy the code from pantry.js. Import it."; return (/markOut\s*\(/.test(src) && /inStock\s*\(/.test(src) && /PANTRY_NAME/.test(src)) || "Use markOut, inStock and PANTRY_NAME from the file";` }
      ],
      hints: [
        "`import { PANTRY_NAME, inStock, markOut } from \"./pantry.js\";`",
        L("After `markOut(\"rice\");` one template literal does it:", "```", "console.log(`${PANTRY_NAME}: rice ${inStock(\"rice\")}, eggs ${inStock(\"eggs\")}`);", "```")
      ],
      solution: L(
        'import { PANTRY_NAME, inStock, markOut } from "./pantry.js";',
        '',
        'markOut("rice");',
        'console.log(`${PANTRY_NAME}: rice ${inStock("rice")}, eggs ${inStock("eggs")}`);'
      ),
      wrong: [
        { label: "no import line", code: L('markOut("rice");', 'console.log(`${PANTRY_NAME}: rice ${inStock("rice")}, eggs ${inStock("eggs")}`);') },
        { label: "copied the code instead of importing", code: L('const stock = { rice: true, eggs: true };', 'const PANTRY_NAME = "Pantry";', 'function inStock(name) {', '  return stock[name] === true;', '}', 'function markOut(name) {', '  stock[name] = false;', '}', 'markOut("rice");', 'console.log(`${PANTRY_NAME}: rice ${inStock("rice")}, eggs ${inStock("eggs")}`);') },
        { label: "path without ./", code: L('import { PANTRY_NAME, inStock, markOut } from "pantry.js";', '', 'markOut("rice");', 'console.log(`${PANTRY_NAME}: rice ${inStock("rice")}, eggs ${inStock("eggs")}`);') },
        { label: "typed the answer", code: L('import { PANTRY_NAME } from "./pantry.js";', '', 'console.log("Pantry: rice false, eggs true");') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: L.apply(null, ["The file `tools.js` holds:", ""].concat(fileBlock("tools.js", TOOLS_JS), ["", "What will this print?"])),
        files: { "tools.js": TOOLS_JS },
        code: L('import { double, SIZE } from "./tools.js";', '', 'console.log(double(SIZE));'),
        options: ["6", "3", "undefined", "an error"], answer: 0,
        explain: "Both names are exported, so both can be imported. `double(3)` is 6."
      },
      {
        type: "predict",
        q: L.apply(null, ["The file `counter.js` holds:", ""].concat(fileBlock("counter.js", COUNTER_JS), ["", "What will this print?"])),
        files: { "counter.js": COUNTER_JS },
        code: L('import { add } from "./counter.js";', '', 'add();', 'add();', 'console.log(add());', 'console.log(typeof count);'),
        options: ["3\nundefined", "3\nnumber", "1\nundefined", "an error"], answer: 0,
        explain: "`count` lives on inside its module, and each `add()` changes it. It was not exported, so this file can't see it at all."
      },
      {
        type: "predict",
        q: L.apply(null, ["The file `tools.js` holds:", ""].concat(fileBlock("tools.js", TOOLS_JS), ["", "What will this print?"])),
        files: { "tools.js": TOOLS_JS },
        code: L('import { triple } from "./tools.js";', '', 'console.log("start");', 'console.log(triple(2));'),
        options: ["Nothing prints. A SyntaxError: no export named triple.", "start, then a TypeError", "start\nundefined", "start\n6"], answer: 0,
        verify: { logs: [], errorName: "SyntaxError" },
        explain: "Imports are checked before the first line runs. One missing export stops the whole file."
      },
      {
        q: "Which import line works in a browser, for a file `groceries.js` in the same folder?",
        options: ['`import { addItem } from "./groceries.js";`', '`import { addItem } from "groceries.js";`', '`import { addItem } from "./groceries";`', '`import addItem from groceries.js;`'], answer: 0,
        explain: "The browser needs the `./` in front and the `.js` at the end, and the path in quotes."
      }
    ],
    keyIdeas: [
      "`export` shares a name. `import { name } from \"./file.js\"` uses it. The rest of a file is private.",
      "Imports are checked first. One wrong name stops the whole file.",
      "In the browser: `./` and `.js` in the path, `type=\"module\"` on the script tag, and a web server."
    ]
  });

  /* ===================================================================== 7.3 */
  const STATE_JS = L(
    'export const state = { items: ["milk", "eggs"] };',
    '',
    'export function addItem(name) {',
    '  state.items.push(name);',
    '}',
    '',
    'export function clearItems() {',
    '  state.items = [];',
    '}'
  );
  const RENDER_JS = L(
    'import { state } from "./state.js";',
    '',
    'export function render() {',
    '  document.querySelector("#count").textContent = `${state.items.length} items`;',
    '  const list = document.querySelector("#list");',
    '  list.innerHTML = "";',
    '  for (const name of state.items) {',
    '    const li = document.createElement("li");',
    '    li.textContent = name;',
    '    list.append(li);',
    '  }',
    '}'
  );
  const HQ_FILES = { "state.js": STATE_JS, "render.js": RENDER_JS };
  const HTML_73 = L(
    '<h2>Groceries</h2>',
    '<p id="count" class="msg"></p>',
    '<ul id="list" class="list"></ul>',
    '<button id="add-btn">Add bread</button>',
    '<button id="clear-btn">Clear list</button>'
  );
  const MAIN_OK = L(
    'import { addItem } from "./state.js";',
    'import { render } from "./render.js";',
    '',
    'document.querySelector("#add-btn").addEventListener("click", () => {',
    '  addItem("bread");',
    '  render();',
    '});',
    '',
    'render();'
  );

  add({
    id: "7.3",
    title: "HQ file layout",
    building: "HQ becomes three files: one for the state, one for drawing, one that starts everything.",
    idea: {
      text: L.apply(null, [
        "The jobs from lesson 7.1 become files. A common small layout:",
        "",
        "- `state.js`: the state and the functions that change it. Never touches the page.",
        "- `render.js`: draws the page from the state. Never changes the state.",
        "- `main.js`: the [[entry point]]. It adds the listeners and does the first render. The HTML loads only this file.",
        "",
        "Here `main.js` is the code in the editor. The other two files:",
        ""
      ].concat(fileBlock("state.js", STATE_JS), [""], fileBlock("render.js", RENDER_JS))),
      html: HTML_73,
      files: HQ_FILES,
      example: MAIN_OK,
      after: L(
        "Who imports whom:",
        "",
        "`main.js` imports from `render.js` and `state.js`. `render.js` imports from `state.js`. `state.js` imports nothing.",
        "",
        "- Imports point one way, down toward the state. `state.js` never imports `render.js`.",
        "- There is **one** state object. Every file that imports `state` gets that same object, not a copy.",
        "- To find your way in a project like this: open the entry point, read its imports, follow them.",
        "",
        "A bigger project has more files of each kind (`storage.js`, `timers.js`, a folder per feature). The directions stay the same."
      )
    },
    tryIt: {
      prompt: L(
        "- Click **Add bread** in the preview. The click goes: `main.js`, then `addItem` in `state.js`, then `render` in `render.js`.",
        "- Remove the `render();` inside the click handler. The state still changes. How could you prove it? (Import `state` too, and print `state.items`.)",
        "- A new function `formatCount(n)` that returns `\"3 items\"`: which file would you put it in, and who would import it?"
      )
    },
    bug: {
      story: L(
        "Claude wrote `main.js`. Click **Add bread**: nothing happens. No error either.",
        "",
        "After a click, the list should show milk, eggs and bread, and the count `3 items`."
      ),
      html: HTML_73,
      files: HQ_FILES,
      code: L(
        'import { render } from "./render.js";',
        '',
        'const state = { items: ["milk", "eggs"] };',
        '',
        'document.querySelector("#add-btn").addEventListener("click", () => {',
        '  state.items.push("bread");',
        '  render();',
        '});',
        '',
        'render();'
      ),
      tests: [
        NO_ERRORS,
        { name: "Starts with milk and eggs", check: textsAre("#list li", ["milk", "eggs"], "At the start the list shows") + R`return true;` },
        { name: "A click adds bread to the page", check: click("#add-btn") + textsAre("#list li", ["milk", "eggs", "bread"], "After a click the list shows") + textIs("#count", "3 items", "The count says") + R`return true;` },
        { name: "main.js has no state of its own", check: R`return !/(const|let|var)\s+state\s*=/.test(src) || "main.js still makes its own state object";` }
      ],
      hints: [
        "There are two objects named `state` now: this one, and the one in `state.js`. Which one does the click change? Which one does `render` draw?",
        "Delete the `const state = ...` line here. Import `addItem` from `\"./state.js\"` and call `addItem(\"bread\");` in the handler."
      ],
      fix: MAIN_OK,
      explain: "A second `state` object, made in the wrong file. The click changed the local copy, and `render` drew the real one, which never changed. Each file looked fine when read alone. With several files, check that there is still a single source of truth: one state, in one file, and everyone else imports it. A `const state = ...` outside `state.js` is the thing to look for."
    },
    write: {
      task: L(
        "Write `main.js`. The files `state.js` and `render.js` are done: open them with the **Show** links.",
        "",
        "1. Import what you need from both.",
        "2. A click on `#add-btn` adds `\"bread\"`.",
        "3. A click on `#clear-btn` clears the list.",
        "4. After every change, and once at the start, the page is drawn.",
        "",
        "Use the functions the files export. Don't change the state or the page yourself."
      ),
      html: HTML_73,
      files: HQ_FILES,
      starter: L(
        '// main.js: imports, two click listeners, first render',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Starts with milk and eggs, 2 items", check: textsAre("#list li", ["milk", "eggs"], "At the start the list shows") + textIs("#count", "2 items", "The count says") + R`return true;` },
        { name: "Add bread works", check: click("#add-btn") + textsAre("#list li", ["milk", "eggs", "bread"], "After Add bread the list shows") + R`return true;` },
        { name: "Clear list empties the page", check: click("#clear-btn") + textsAre("#list li", [], "After Clear list the list shows") + textIs("#count", "0 items", "The count says") + R`return true;` },
        { name: "Adding works after a clear", check: click("#add-btn") + textsAre("#list li", ["bread"], "After a clear and one Add bread the list shows") + R`return true;` },
        { name: "Uses the files' functions", check: R`return (/addItem\s*\(/.test(src) && /clearItems\s*\(/.test(src) && !/innerHTML|createElement|\.push\s*\(/.test(src)) || "Call addItem, clearItems and render. Leave the state and the page to the other files.";` }
      ],
      hints: [
        "Two import lines: `import { addItem, clearItems } from \"./state.js\";` and `import { render } from \"./render.js\";`.",
        "Each handler is update, then render: `() => { clearItems(); render(); }`. End the file with `render();`."
      ],
      solution: L(
        'import { addItem, clearItems } from "./state.js";',
        'import { render } from "./render.js";',
        '',
        'document.querySelector("#add-btn").addEventListener("click", () => {',
        '  addItem("bread");',
        '  render();',
        '});',
        '',
        'document.querySelector("#clear-btn").addEventListener("click", () => {',
        '  clearItems();',
        '  render();',
        '});',
        '',
        'render();'
      ),
      wrong: [
        { label: "no render after clear", code: L('import { addItem, clearItems } from "./state.js";', 'import { render } from "./render.js";', 'document.querySelector("#add-btn").addEventListener("click", () => {', '  addItem("bread");', '  render();', '});', 'document.querySelector("#clear-btn").addEventListener("click", () => {', '  clearItems();', '});', 'render();') },
        { label: "render imported from the wrong file", code: L('import { addItem, clearItems, render } from "./state.js";', 'document.querySelector("#add-btn").addEventListener("click", () => {', '  addItem("bread");', '  render();', '});', 'document.querySelector("#clear-btn").addEventListener("click", () => {', '  clearItems();', '  render();', '});', 'render();') },
        { label: "clears the page by hand, state untouched", code: L('import { addItem, clearItems } from "./state.js";', 'import { render } from "./render.js";', 'document.querySelector("#add-btn").addEventListener("click", () => {', '  addItem("bread");', '  render();', '});', 'document.querySelector("#clear-btn").addEventListener("click", () => {', '  document.querySelector("#list").innerHTML = "";', '  document.querySelector("#count").textContent = "0 items";', '});', 'render();') },
        { label: "no first render", code: L('import { addItem, clearItems } from "./state.js";', 'import { render } from "./render.js";', 'document.querySelector("#add-btn").addEventListener("click", () => {', '  addItem("bread");', '  render();', '});', 'document.querySelector("#clear-btn").addEventListener("click", () => {', '  clearItems();', '  render();', '});') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: L.apply(null, ["The file `state.js` holds:", ""].concat(fileBlock("state.js", STATE_JS), ["", "What will this print?"])),
        files: { "state.js": STATE_JS },
        code: L('import { state, addItem } from "./state.js";', '', 'addItem("bread");', 'console.log(state.items.length);'),
        options: ["3", "2", "1", "an error"], answer: 0,
        explain: "`addItem` changes the one state object inside `state.js`. The imported `state` is that same object, so this file sees the change."
      },
      {
        q: "In the layout `state.js`, `render.js`, `main.js`: which file may call `document.querySelector` to build list items?",
        options: ["`render.js`", "`state.js`", "All three", "None of them"], answer: 0,
        explain: "Drawing is render's job. `main.js` also touches the page, but only to add listeners."
      },
      {
        q: "You open a project you have never seen. Which file do you read first?",
        options: ["The entry point: the file the HTML loads", "The longest file", "The files in alphabetical order", "The newest file"], answer: 0,
        explain: "The entry point's imports are a map of the project. Follow them from there."
      },
      {
        q: "`state.js` imports `render.js`, and `render.js` imports `state.js`. What is this called, and is it a problem?",
        options: ["A circular import. Yes: the files can't be understood or loaded one after the other.", "A double import. No, it is normal.", "A default import. No.", "A private import. Yes, it is a syntax error."], answer: 0,
        explain: "Imports should point one way. When the state file needs to draw, the design has gone wrong: let `main.js` call both."
      }
    ],
    keyIdeas: [
      "`state.js` holds data and updates. `render.js` draws. `main.js` wires events and starts.",
      "Imports point one way, toward the state. One state object, imported by all.",
      "To read a project: start at the entry point and follow its imports."
    ]
  });

  /* ===================================================================== 7.4 */
  const HTML_74 = L(
    '<h2>Eggs</h2>',
    '<p id="count" class="msg">0</p>',
    '<button id="add">Add</button>'
  );
  const counterCode = function (listenerLine) {
    return L(
      'class Counter {',
      '  constructor() {',
      '    this.count = 0;',
      '  }',
      '',
      '  add() {',
      '    this.count = this.count + 1;',
      '    document.querySelector("#count").textContent = this.count;',
      '  }',
      '}',
      '',
      'const counter = new Counter();',
      listenerLine
    );
  };
  const CHORE_TAIL = [
    '',
    '// Leave these lines as they are',
    'const bed = new Chore("make bed");',
    'const bag = new Chore("pack bag");',
    'bed.toggle();',
    'console.log(bed.label());',
    'console.log(bag.label());'
  ];
  const choreCode = function (classLines) { return L.apply(null, classLines.concat(CHORE_TAIL)); };

  add({
    id: "7.4",
    title: "Classes, just enough",
    building: "A timer becomes its own kind of object, so HQ can have as many as it needs.",
    idea: {
      text: L(
        "A [[class]] is a plan for objects that carry their data **and** their functions together.",
        "",
        "- `new Timer(...)` makes one object from the plan: an [[instance]].",
        "- `constructor` runs once for each new instance. It sets the starting data.",
        "- `this` is the instance the code is working on. `this.msLeft` is *this timer's* time.",
        "- A function inside a class is a method: `dinner.tick(1000)`."
      ),
      example: L(
        'class Timer {',
        '  constructor(label, minutes) {',
        '    this.label = label;',
        '    this.msLeft = minutes * 60 * 1000;',
        '  }',
        '',
        '  tick(ms) {',
        '    this.msLeft = Math.max(0, this.msLeft - ms);',
        '  }',
        '',
        '  isDone() {',
        '    return this.msLeft === 0;',
        '  }',
        '}',
        '',
        'const school = new Timer("Leave for school", 5);',
        'const dinner = new Timer("Dinner", 1);',
        '',
        'dinner.tick(60000);',
        'console.log(school.label, school.msLeft, school.isDone());',
        'console.log(dinner.label, dinner.msLeft, dinner.isDone());'
      ),
      after: L(
        "- Each instance has its own data. Ticking `dinner` does nothing to `school`.",
        "- Methods have no `function` keyword and no commas between them.",
        "- Class names start with a capital letter. That is how you spot one: `new Date()`, `new Error(\"...\")`, `new Promise(...)`, `new URL(...)`.",
        "",
        "You have used instances all along: every `Date`, `Error` and promise. For HQ, plain objects and functions are enough. You need to **read** classes, because libraries are full of them."
      )
    },
    tryIt: {
      prompt: L(
        "- Add `school.tick(30000);` and print `school.msLeft`.",
        "- Print `school.minutes`. Why is it `undefined`? (Look at what the constructor stores.)",
        "- Remove the word `new` from one line and read the error."
      )
    },
    bug: {
      story: L(
        "Claude's counter class. Click **Add**: the page says `NaN`.",
        "",
        "Two clicks should show `2`."
      ),
      html: HTML_74,
      code: counterCode('document.querySelector("#add").addEventListener("click", counter.add);'),
      tests: [
        NO_ERRORS,
        { name: "Two clicks show 2", check: click("#add") + click("#add") + textIs("#count", "2", "After two clicks the page says") + R`return true;` },
        { name: "The counter object holds the count", check: R`return counter.count === 2 || "counter.count is " + fmt(counter.count);` }
      ],
      hints: [
        "Add `console.log(this);` as the first line of `add()` and click. `this` is not the counter. What is it?",
        "Passing `counter.add` hands over the bare function, cut loose from `counter`. Keep them together: `() => counter.add()`."
      ],
      fix: counterCode('document.querySelector("#add").addEventListener("click", () => counter.add());'),
      explain: "`this` is decided at the moment a method is **called**, by what stands before the dot. `counter.add()` has `counter` before the dot. A listener that was handed only `counter.add` calls it with no `counter` in front, and the browser sets `this` to the button. The button has no `count`, so the math gave `NaN`. When a method works when called directly and breaks as a callback, this is why. Wrap it in an arrow function."
    },
    write: {
      task: L(
        "Write a class `Chore`.",
        "- `new Chore(\"make bed\")` stores the text, and starts with `done` set to `false`.",
        "- `toggle()` flips `done`.",
        "- `label()` returns `[x] make bed` when done, and `[ ] make bed` when not.",
        "",
        "Leave the lines under the comment as they are. They should print:",
        "```",
        "[x] make bed",
        "[ ] pack bag",
        "```"
      ),
      starter: choreCode(['// Write the class Chore here', '']),
      tests: [
        NO_ERRORS,
        { name: "Prints [x] make bed, then [ ] pack bag", check: logsAre(["[x] make bed", "[ ] pack bag"]) },
        { name: "A new chore has its text and is not done", check: R`const c = new Chore("feed Yoshi"); return (c.text === "feed Yoshi" && c.done === false) || "new Chore(\"feed Yoshi\") has text " + fmt(c.text) + " and done " + fmt(c.done);` },
        { name: "toggle() flips done, back and forth", check: R`const c = new Chore("feed Yoshi"); c.toggle(); if (c.done !== true || c.label() !== "[x] feed Yoshi") return "After one toggle: done is " + fmt(c.done) + ", label is " + fmt(c.label()); c.toggle(); return (c.done === false && c.label() === "[ ] feed Yoshi") || "After two toggles: done is " + fmt(c.done) + ", label is " + fmt(c.label());` },
        { name: "Each chore is its own", check: R`const a = new Chore("a"), b = new Chore("b"); a.toggle(); return b.done === false || "Toggling one chore changed another";` }
      ],
      hints: [
        "The constructor takes `text` and stores two things: `this.text = text;` and `this.done = false;`.",
        "`toggle() { this.done = !this.done; }`. In `label`, pick the box with `this.done ? \"[x]\" : \"[ ]\"`."
      ],
      solution: choreCode([
        'class Chore {',
        '  constructor(text) {',
        '    this.text = text;',
        '    this.done = false;',
        '  }',
        '',
        '  toggle() {',
        '    this.done = !this.done;',
        '  }',
        '',
        '  label() {',
        '    const box = this.done ? "[x]" : "[ ]";',
        '    return `${box} ${this.text}`;',
        '  }',
        '}'
      ]),
      wrong: [
        { label: "toggle only ever sets true", code: choreCode(['class Chore {', '  constructor(text) {', '    this.text = text;', '    this.done = false;', '  }', '  toggle() {', '    this.done = true;', '  }', '  label() {', '    return `${this.done ? "[x]" : "[ ]"} ${this.text}`;', '  }', '}']) },
        { label: "done is never set in the constructor", code: choreCode(['class Chore {', '  constructor(text) {', '    this.text = text;', '  }', '  toggle() {', '    this.done = !this.done;', '  }', '  label() {', '    return `${this.done ? "[x]" : "[ ]"} ${this.text}`;', '  }', '}']) },
        { label: "label prints instead of returning", code: choreCode(['class Chore {', '  constructor(text) {', '    this.text = text;', '    this.done = false;', '  }', '  toggle() {', '    this.done = !this.done;', '  }', '  label() {', '    console.log(`${this.done ? "[x]" : "[ ]"} ${this.text}`);', '  }', '}']) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('class Counter {', '  constructor() {', '    this.count = 0;', '  }', '  add() {', '    this.count = this.count + 1;', '  }', '}', '', 'const eggs = new Counter();', 'const milk = new Counter();', 'eggs.add();', 'eggs.add();', 'milk.add();', 'console.log(eggs.count, milk.count);'),
        options: ["2 1", "3 3", "2 2", "1 1"], answer: 0,
        explain: "Two instances, each with its own `count`."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('class Greeter {', '  constructor(name) {', '    this.name = name;', '  }', '  hello() {', '    return `Hi ${this.name}`;', '  }', '}', '', 'const greeter = new Greeter("Zoe");', 'console.log(greeter.hello());', '', 'const hello = greeter.hello;', 'console.log("next");', 'console.log(hello());'),
        options: ["Hi Zoe\nnext, then a TypeError", "Hi Zoe\nnext\nHi Zoe", "Hi Zoe\nnext\nHi undefined", "Just a TypeError. Nothing prints."], answer: 0,
        verify: { logs: ["Hi Zoe", "next"], errorName: "TypeError" },
        explain: "`hello()` is called with nothing before the dot, so `this` is `undefined` inside it, and reading `.name` from that throws."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const now = new Date();', 'const problem = new Error("no milk");', 'console.log(now instanceof Date, problem.message);'),
        options: ["true no milk", "false no milk", "true undefined", "an error"], answer: 0,
        explain: "`Date` and `Error` are classes that come with JavaScript. `new` makes an instance, and `instanceof` asks which class it came from."
      },
      {
        q: "Inside a method, what is `this`?",
        options: ["The instance the method was called on: what stands before the dot", "The class", "The file", "Always the first instance that was made"], answer: 0,
        explain: "`dinner.tick(1000)` runs `tick` with `this` set to `dinner`."
      }
    ],
    keyIdeas: [
      "A class is a plan. `new` makes an instance. The constructor sets its data on `this`.",
      "`this` is what stands before the dot when the method is called.",
      "Pass a method as a callback wrapped in an arrow function: `() => counter.add()`."
    ]
  });

  /* ===================================================================== 7.5 */
  const HTML_75 = L(
    '<h2>Groceries</h2>',
    '<ul id="list" class="list"></ul>',
    '<p id="summary" class="msg"></p>',
    '<button id="clear-done">Clear done</button>'
  );
  const miniHq = function (opts) {
    return L.apply(null, [
      '/* Mini HQ: a grocery list that remembers. */',
      'const KEY = "hq-mini";',
      '',
      '// ----- State -----',
      'function loadState() {',
      '  const text = localStorage.getItem(KEY);',
      '  if (text !== null) return JSON.parse(text);',
      '  return {',
      '    items: [',
      '      { name: "milk", done: false },',
      '      { name: "eggs", done: true },',
      '      { name: "bread", done: false }',
      '    ]',
      '  };',
      '}',
      '',
      'function saveState() {',
      '  localStorage.setItem(KEY, JSON.stringify(state));',
      '}',
      '',
      'const state = loadState();',
      '',
      '// ----- Helpers: take values, return values -----',
      'function leftToBuy(items) {',
      '  return items.filter((item) => ' + (opts.filter || '!item.done') + ');',
      '}',
      '',
      'function summary(items) {',
      '  const left = leftToBuy(items).length;',
      '  return left === 0 ? "All done!" : `${left} left to buy`;',
      '}',
      '',
      '// ----- Render -----',
      'function render() {',
      '  const list = document.querySelector("#list");',
      '  list.innerHTML = "";',
      '  for (const item of state.items) {',
      '    const li = document.createElement("li");',
      '    li.textContent = item.name;',
      '    li.dataset.name = item.name;',
      '    li.classList.toggle("done", item.done);',
      '    list.append(li);',
      '  }',
      '  document.querySelector("#summary").textContent = summary(state.items);',
      '}',
      '',
      '// ----- Updates: change the state, save, render -----',
      'function toggleItem(name) {',
      '  const item = state.items.find((i) => i.name === name);',
      '  if (!item) return;',
      '  item.done = !item.done;',
      '  saveState();',
      '  render();',
      '}'
    ].concat(opts.update || [], [
      '',
      '// ----- Events -----',
      'document.querySelector("#list").addEventListener("click", (event) => {',
      '  const li = event.target.closest("li");',
      '  if (!li) return;',
      '  toggleItem(li.dataset.name);',
      '});'
    ], opts.event || [], [
      '',
      '// ----- Start -----',
      'render();'
    ]));
  };
  const CLEAR_EVENT = [
    '',
    'document.querySelector("#clear-done").addEventListener("click", () => {',
    '  clearDone();',
    '});'
  ];
  const RELOAD = R`{ const r = reload(); if (r.error) return "After a reload: " + r.error.name + ": " + r.error.message; } `;

  add({
    id: "7.5",
    title: "Reading someone else's code",
    building: "A whole small HQ app you did not write. You find your way around it, fix it, and add to it.",
    idea: {
      text: L(
        "Most of your time with AI-written code goes into reading it. Use a fixed route. Don't start at line 1.",
        "",
        "1. **The start.** In one file: the bottom. In a project: the entry point. What runs first?",
        "2. **The state.** What does the data look like? Read the starting state.",
        "3. **The names.** Read each `function` line and skip the bodies. You now know what exists.",
        "4. **One path.** Pick one click. Follow it: listener, update function, render.",
        "5. **Run it.** Where you are unsure, add a `console.log`. Guessing is slower.",
        "",
        "Read the app below by that route before you run it."
      ),
      html: HTML_75,
      example: miniHq({}),
      after: L(
        "What the route gives you here:",
        "- Start: one line, `render()`. Before it, `loadState()` ran.",
        "- State: `items`, each with a `name` and a `done` flag.",
        "- Seven functions, in sections that say what kind they are.",
        "- A click on an item: the listener finds the `<li>`, calls `toggleItem`, which flips `done`, saves and renders.",
        "",
        "Things to check in any file like this:",
        "- Is there one state? Do handlers change the page directly? (Unit 5)",
        "- Does every update save and render, in that order? (5.7)",
        "- Are listeners added once, outside render? (4.5)",
        "- Is every `fetch` followed by a check of `response.ok`? (6.7)"
      )
    },
    tryIt: {
      prompt: L(
        "- Before you run it: what will the summary line say? Work it out from the starting state and `summary`.",
        "- Click **milk**. Then press Run again: is it still crossed out? Which function made that happen?",
        "- The **Clear done** button does nothing. Find out why without running anything."
      )
    },
    bug: {
      story: L(
        "The same app, with one line changed. Two items are not crossed out, and the summary says `1 left to buy`.",
        "",
        "It should say `2 left to buy`. Don't read from the top. Start at the wrong text on the page: which line writes it?"
      ),
      html: HTML_75,
      code: miniHq({ filter: 'item.done' }),
      tests: [
        NO_ERRORS,
        { name: "Starts with: 2 left to buy", check: textIs("#summary", "2 left to buy", "At the start the summary says") + R`return true;` },
        { name: "Click milk: 1 left. Click bread: All done!", check: click('#list li[data-name="milk"]') + textIs("#summary", "1 left to buy", "After a click on milk it says") + click('#list li[data-name="bread"]') + textIs("#summary", "All done!", "After a click on bread too it says") + R`return true;` },
        { name: "`leftToBuy` returns the items that are not done", check: R`const r = leftToBuy([{ name: "a", done: true }, { name: "b", done: false }, { name: "c", done: false }]); return (Array.isArray(r) && r.map((i) => i.name).join() === "b,c") || "For a done, b and c not done, it returned " + fmt(r);` }
      ],
      hints: [
        "The summary text is set at the end of `render`, from `summary(state.items)`. `summary` gets its number from `leftToBuy`. Read that one.",
        "`leftToBuy` keeps the items that **are** done. It should keep the ones that are not: `!item.done`."
      ],
      fix: miniHq({}),
      explain: "Sixty lines, and you had to read three functions, each a few lines long. The route was: the wrong text on the page, the line in `render` that sets it, the helper that line calls, the helper **that** one calls. Walking back from the symptom beats reading from the top every time. When you hand a bug to AI, give it the same thing: the symptom and the function, not the whole file."
    },
    write: {
      task: L(
        "Make the **Clear done** button work, in the style of the file.",
        "",
        "1. In the Updates section, write `clearDone()`. It removes every done item from `state.items`, then saves and renders, as `toggleItem` does.",
        "2. In the Events section, a click on `#clear-done` calls it.",
        "",
        "Change nothing else."
      ),
      html: HTML_75,
      starter: miniHq({ update: ['', '// Write clearDone() here', ''], event: ['', '// Add the click listener for #clear-done here'] }),
      tests: [
        NO_ERRORS,
        { name: "Clear done removes eggs", check: click("#clear-done") + textsAre("#list li", ["milk", "bread"], "After Clear done the list shows") + textIs("#summary", "2 left to buy", "The summary says") + R`return true;` },
        { name: "Still gone after a reload", check: RELOAD + textsAre("#list li", ["milk", "bread"], "After a reload the list shows") + R`return true;` },
        { name: "Cross out milk, clear again: only bread is left", check: click('#list li[data-name="milk"]') + click("#clear-done") + textsAre("#list li", ["bread"], "The list shows") + textIs("#summary", "1 left to buy", "The summary says") + R`return true;` },
        { name: "There is a function named clearDone", check: R`return /function\s+clearDone\s*\(/.test(src) || "Put the work in a function named clearDone, as the file does for toggleItem";` }
      ],
      hints: [
        "`state` is a `const`, but its `items` can be replaced: `state.items = state.items.filter((item) => !item.done);`. There is already a helper that does this filtering.",
        "After that line: `saveState();` and `render();`. The listener is one line: `clearDone();`."
      ],
      solution: miniHq({
        update: ['', 'function clearDone() {', '  state.items = leftToBuy(state.items);', '  saveState();', '  render();', '}'],
        event: CLEAR_EVENT
      }),
      after: "You read a file by a route, found a bug from its symptom, and added a feature that looks like the code around it. With AI writing the first draft, those three are most of the job.",
      wrong: [
        { label: "doesn't save", code: miniHq({ update: ['', 'function clearDone() {', '  state.items = leftToBuy(state.items);', '  render();', '}'], event: CLEAR_EVENT }) },
        { label: "doesn't render", code: miniHq({ update: ['', 'function clearDone() {', '  state.items = leftToBuy(state.items);', '  saveState();', '}'], event: CLEAR_EVENT }) },
        { label: "removes the items that are not done", code: miniHq({ update: ['', 'function clearDone() {', '  state.items = state.items.filter((item) => item.done);', '  saveState();', '  render();', '}'], event: CLEAR_EVENT }) },
        { label: "all the work inside the listener", code: miniHq({ event: ['', 'document.querySelector("#clear-done").addEventListener("click", () => {', '  state.items = leftToBuy(state.items);', '  saveState();', '  render();', '});'] }) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('function summary(items) {', '  const left = items.filter((item) => !item.done).length;', '  return left === 0 ? "All done!" : `${left} left to buy`;', '}', '', 'console.log(summary([{ done: true }, { done: true }]));', 'console.log(summary([{ done: false }, { done: true }]));'),
        options: ["All done!\n1 left to buy", "2 left to buy\n1 left to buy", "All done!\nAll done!", "0 left to buy\n1 left to buy"], answer: 0,
        explain: "First call: nothing is left, so the first branch. Second call: one item is not done."
      },
      {
        q: "You open a single-file script you have never seen. Where do you look first?",
        options: ["At the bottom: what runs at the start", "At line 1, then every line in order", "At the longest function", "At the comments only"], answer: 0,
        explain: "The start tells you what the script does first. From there you follow calls, instead of reading definitions with no idea who uses them."
      },
      {
        q: "A click on an item does the wrong thing. What is the shortest route to the cause?",
        options: ["Find the listener for that element, then read the function it calls", "Read every function from the top", "Ask AI to rewrite the file", "Add `try/catch` around everything"], answer: 0,
        explain: "Follow the one path the click takes. A rewrite swaps code you partly understand for code you don't understand at all."
      },
      {
        q: "You add a feature to someone else's file. What makes it a good change?",
        options: ["It follows the file's own patterns and is as small as the task allows", "It uses the newest syntax you know", "It reorganizes the file on the way", "It is written in your own style, so you can find it"], answer: 0,
        explain: "Code that matches its surroundings is easy to review and hard to get wrong. Tidying up belongs in a separate change."
      }
    ],
    keyIdeas: [
      "Read by a route: the start, the state, the function names, then one path.",
      "Walk back from the symptom: the wrong text, the line that sets it, the function behind it.",
      "Change code in its own style, and as little as the task needs."
    ]
  });
})();
