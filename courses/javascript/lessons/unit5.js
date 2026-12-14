/* Unit 5: State
   Same authoring rules as earlier units, plus:
   - localStorage here is the runner's stand-in (see runner.js). It starts empty for every
     check run and every self-test run. In the lesson page, Run again keeps what was saved.
   - reload() in a check puts the page's HTML back and runs the learner's code again, with
     storage kept. It returns { logs, error }. Use it for "still there after a reload".
   - Checks can read and change the learner's top-level `state` directly.
   - Write "\x24{" for a literal ${ inside a check.
*/
(function () {
  const L = JSC.lines;
  const R = String.raw;
  const add = JSC.course.addLesson;

  const NO_ERRORS = { name: "No errors", check: R`return errors.length === 0 || "There's still an error: " + errors[0].name + ": " + errors[0].message;` };
  // Pieces of check code.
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
  const RELOAD = R`{ const r = reload(); if (r.error) return "After a reload: " + r.error.name + ": " + r.error.message; } `;

  /* ===================================================================== 5.1 */
  const HTML_51 = L(
    '<h2>Groceries</h2>',
    '<p id="count" class="msg"></p>',
    '<ul id="list" class="list"></ul>',
    '<button id="add-btn">Add bread</button>'
  );
  const RENDER_51 = [
    'function render() {',
    '  document.querySelector("#count").textContent = `${state.items.length} items`;',
    '  const list = document.querySelector("#list");',
    '  list.innerHTML = "";',
    '  for (const name of state.items) {',
    '    const li = document.createElement("li");',
    '    li.textContent = name;',
    '    list.append(li);',
    '  }',
    '}'
  ];

  add({
    id: "5.1",
    title: "State vs screen",
    building: "HQ gets one place that holds the truth about the grocery list. The page only shows it.",
    idea: {
      text: L(
        "[[state]] is the data your app remembers: the items, the counts, who did which chore. It lives in variables.",
        "",
        "The screen is a **picture** of the state. `render()` draws that picture. The page never holds the truth."
      ),
      html: HTML_51,
      example: L.apply(null, [
        'const state = { items: ["milk", "eggs"] };   // the truth',
        ''
      ].concat(RENDER_51, [
        '',
        'render();                                    // the picture',
        'console.log(state.items);'
      ])),
      after: L(
        "- One object named `state` holds everything the app knows. This is the [[single source of truth]].",
        "- To learn something (how many items?), read the state. Never read it back from the page.",
        "- To change something, change the state, then draw again. The next lesson is about that order.",
        "",
        "Why: text on a page is for people. It gets reworded, translated and restyled. Code that reads `\"2 items\"` back and does math with it breaks the day the wording changes."
      )
    },
    tryIt: {
      prompt: L(
        "- Add `state.items.push(\"rice\");` as the last line and run. The console shows 3 items. What does the page show?",
        "- Add `render();` after it. Now the picture matches the truth.",
        "- Change the first line so the list starts empty. What does the page say?"
      )
    },
    bug: {
      story: L(
        "Claude's egg counter keeps the number **on the page** and reads it back on every click. Click the button: `Eggs: NaN`.",
        "",
        "Keep the count in a variable. Three clicks should show `Eggs: 3`."
      ),
      html: L(
        '<h2>Groceries</h2>',
        '<p id="eggs" class="msg">Eggs: 0</p>',
        '<button id="add-btn">Add egg</button>'
      ),
      code: L(
        'const label = document.querySelector("#eggs");',
        '',
        'document.querySelector("#add-btn").addEventListener("click", () => {',
        '  const current = Number(label.textContent);',
        '  label.textContent = `Eggs: ${current + 1}`;',
        '});'
      ),
      tests: [
        NO_ERRORS,
        { name: "Three clicks show Eggs: 3", check: click("#add-btn") + click("#add-btn") + click("#add-btn") + textIs("#eggs", "Eggs: 3", "After 3 clicks it says") + R`return true;` },
        { name: "The count is not read back from the page", check: R`document.querySelector("#eggs").textContent = "Eggs: lots"; ` + click("#add-btn") + textIs("#eggs", "Eggs: 4", "The page text was changed by hand. After one more click it says") + R`return true;` }
      ],
      hints: [
        "`Number(\"Eggs: 0\")` is `NaN`. The page text is a sentence for people, not a number.",
        "Add `let eggs = 0;` at the top. In the click: `eggs = eggs + 1;` then set the label from `eggs`."
      ],
      fix: L(
        'let eggs = 0;',
        'const label = document.querySelector("#eggs");',
        '',
        'function render() {',
        '  label.textContent = `Eggs: ${eggs}`;',
        '}',
        '',
        'document.querySelector("#add-btn").addEventListener("click", () => {',
        '  eggs = eggs + 1;',
        '  render();',
        '});',
        '',
        'render();'
      ),
      explain: "The page was being used as the variable. That works only while the text is a bare number, and nobody promises that. When AI code calls `Number(...)` or `parseInt(...)` on `textContent`, ask where the real value lives. It should be in a variable, with the page drawn from it."
    },
    write: {
      task: L(
        "The state is given. Write the rest.",
        "1. A function `render()` that sets `#count` to text like `2 items`, and fills `#list` with one `<li>` per item.",
        "2. Call `render()` once at the start.",
        "3. A click on `#add-btn` adds `\"bread\"` to `state.items`, then draws again."
      ),
      html: HTML_51,
      starter: L(
        'const state = { items: ["milk", "eggs"] };',
        '',
        '// Write render(), call it, and add the click listener',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "Starts with 2 items: milk, eggs", check: textIs("#count", "2 items", "The count says") + textsAre("#list li", ["milk", "eggs"], "The list shows") + R`return true;` },
        { name: "A click adds bread to the state and the page", check: click("#add-btn") + R`if (state.items.length !== 3 || state.items[2] !== "bread") return "state.items is " + fmt(state.items); ` + textIs("#count", "3 items", "The count says") + textsAre("#list li", ["milk", "eggs", "bread"], "The list shows") + R`return true;` },
        { name: "render() draws whatever is in the state", check: R`if (typeof render !== "function") return "There is no function named render"; state.items.push("rice"); render(); ` + textIs("#count", "4 items", "With rice added to the state, the count says") + textsAre("#list li", ["milk", "eggs", "bread", "rice"], "The list shows") + R`return true;` },
        { name: "Calling render() twice gives no duplicates", check: R`render(); render(); const n = document.querySelectorAll("#list li").length; return n === 4 || "After two more render() calls there are " + n + " list items";` }
      ],
      hints: [
        "`render` is the function from the idea step: set the count text, clear the list with `innerHTML = \"\"`, then loop over `state.items`.",
        "The click handler has two lines: `state.items.push(\"bread\");` and `render();`."
      ],
      solution: L.apply(null, [
        'const state = { items: ["milk", "eggs"] };',
        ''
      ].concat(RENDER_51, [
        '',
        'document.querySelector("#add-btn").addEventListener("click", () => {',
        '  state.items.push("bread");',
        '  render();',
        '});',
        '',
        'render();'
      ])),
      wrong: [
        { label: "adds the <li> by hand, state never changes", code: L.apply(null, ['const state = { items: ["milk", "eggs"] };'].concat(RENDER_51, ['document.querySelector("#add-btn").addEventListener("click", () => {', '  const li = document.createElement("li");', '  li.textContent = "bread";', '  document.querySelector("#list").append(li);', '  document.querySelector("#count").textContent = "3 items";', '});', 'render();'])) },
        { label: "render doesn't clear the list first", code: L('const state = { items: ["milk", "eggs"] };', 'function render() {', '  document.querySelector("#count").textContent = `${state.items.length} items`;', '  for (const name of state.items) {', '    const li = document.createElement("li");', '    li.textContent = name;', '    document.querySelector("#list").append(li);', '  }', '}', 'document.querySelector("#add-btn").addEventListener("click", () => {', '  state.items.push("bread");', '  render();', '});', 'render();') },
        { label: "count is typed in", code: L('const state = { items: ["milk", "eggs"] };', 'function render() {', '  document.querySelector("#count").textContent = "2 items";', '  const list = document.querySelector("#list");', '  list.innerHTML = "";', '  for (const name of state.items) {', '    const li = document.createElement("li");', '    li.textContent = name;', '    list.append(li);', '  }', '}', 'document.querySelector("#add-btn").addEventListener("click", () => {', '  state.items.push("bread");', '  render();', '});', 'render();') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const state = { count: 1 };', 'const shown = `Count: ${state.count}`;', 'state.count = 5;', 'console.log(shown);'),
        options: ["Count: 1", "Count: 5", "Count: undefined", "an error"], answer: 0,
        explain: "`shown` is a picture taken when the count was 1. Changing the state later doesn't change old pictures. You have to draw again."
      },
      {
        type: "predict", q: "What will this print?",
        html: '<p id="n">0</p>',
        code: L('let n = 0;', 'n = n + 2;', 'console.log(document.querySelector("#n").textContent);'),
        options: ["0", "2", "n", "undefined"], answer: 0,
        explain: "The variable changed. Nobody drew the page again, so the page still shows the old picture."
      },
      {
        q: "Your code needs to know how many groceries there are. Where does it look?",
        options: ["In the state: `state.items.length`", "It counts the `<li>` elements on the page", "It reads the number out of the `2 items` text", "Any of these, they are always the same"], answer: 0,
        explain: "The state is the truth. The page is only a picture of it, and a picture can be out of date or reworded."
      },
      {
        q: "What is the job of `render()`?",
        options: ["Draw the page from the state", "Change the state", "Save the state", "Listen for clicks"], answer: 0,
        explain: "Render reads the state and builds the page. It never changes the state."
      }
    ],
    keyIdeas: [
      "State is the data the app remembers. It lives in variables, in one place.",
      "The screen is a picture of the state. `render()` draws it.",
      "Never read the truth back from the page."
    ]
  });

  /* ===================================================================== 5.2 */
  const HTML_52 = L(
    '<h2>Groceries</h2>',
    '<p id="qty" class="msg"></p>',
    '<button id="minus">-</button>',
    '<button id="plus">+</button>'
  );

  add({
    id: "5.2",
    title: "Update, then render",
    building: "HQ's plus and minus buttons for eggs, built with one rule that every later feature follows.",
    idea: {
      text: L(
        "Every event handler does the same two steps, in this order:",
        "",
        "1. **Update** the state.",
        "2. **Render**.",
        "",
        "The handler never touches the page itself. That is `render`'s job."
      ),
      html: HTML_52,
      example: L(
        'const state = { qty: 6 };',
        '',
        'function render() {',
        '  document.querySelector("#qty").textContent = `Eggs: ${state.qty}`;',
        '}',
        '',
        'document.querySelector("#plus").addEventListener("click", () => {',
        '  state.qty = state.qty + 1;   // 1. update',
        '  render();                    // 2. render',
        '});',
        '',
        'render();',
        'console.log("Ready. Click + in the preview.");'
      ),
      after: L(
        "Data moves in one direction, round and round:",
        "",
        "**event** (a click) → **update** the state → **render** the page → wait for the next event.",
        "",
        "This is called [[one-way data flow]]. It makes bugs easy to place:",
        "- Wrong value in the state: look at the update.",
        "- Right state, wrong page: look at `render`.",
        "- Right state, page didn't change: `render()` was not called."
      )
    },
    tryIt: {
      prompt: L(
        "- Click **+** in the preview a few times.",
        "- Delete the `render();` line inside the click handler. Run and click. Is the state changing? Add `console.log(state.qty);` there to find out.",
        "- Put `render();` back. Add a listener for `#minus` that takes 1 off."
      )
    },
    bug: {
      story: L(
        "Claude's **+** button is always one click behind. Click once: still `Eggs: 6`. Click again: `Eggs: 7`.",
        "",
        "One click should show `Eggs: 7`."
      ),
      html: HTML_52,
      code: L(
        'const state = { qty: 6 };',
        '',
        'function render() {',
        '  document.querySelector("#qty").textContent = `Eggs: ${state.qty}`;',
        '}',
        '',
        'document.querySelector("#plus").addEventListener("click", () => {',
        '  render();',
        '  state.qty = state.qty + 1;',
        '});',
        '',
        'render();'
      ),
      tests: [
        NO_ERRORS,
        { name: "Starts at Eggs: 6", check: textIs("#qty", "Eggs: 6", "Before any click it says") + R`return true;` },
        { name: "One click shows Eggs: 7", check: click("#plus") + textIs("#qty", "Eggs: 7", "After one click it says") + R`return true;` },
        { name: "The page matches the state after every click", check: click("#plus") + click("#plus") + R`const t = document.querySelector("#qty").textContent; return t === "Eggs: " + state.qty || "The state says " + state.qty + ", the page says " + JSON.stringify(t);` }
      ],
      hints: [
        "Read the two lines inside the click handler. Which picture does `render()` draw: before the change, or after?",
        "Swap them: update first, then `render();`."
      ],
      fix: L(
        'const state = { qty: 6 };',
        '',
        'function render() {',
        '  document.querySelector("#qty").textContent = `Eggs: ${state.qty}`;',
        '}',
        '',
        'document.querySelector("#plus").addEventListener("click", () => {',
        '  state.qty = state.qty + 1;',
        '  render();',
        '});',
        '',
        'render();'
      ),
      explain: "Render drew the old state, and then the state changed with nobody looking. *One step behind* is the sign of render-before-update. *Nothing changes at all* is the sign of a missing render. Both live in the handler, so check there first."
    },
    write: {
      task: L(
        "1. Write a function `changeQty(amount)`. It adds `amount` to `state.qty`, never lets it go below `0`, then renders.",
        "2. A click on `#plus` calls it with `1`. A click on `#minus` calls it with `-1`.",
        "",
        "The state and `render` are given."
      ),
      html: HTML_52,
      starter: L(
        'const state = { qty: 1 };',
        '',
        'function render() {',
        '  document.querySelector("#qty").textContent = `Eggs: ${state.qty}`;',
        '}',
        '',
        '// Write changeQty(amount) and the two click listeners here',
        '',
        '',
        'render();'
      ),
      tests: [
        NO_ERRORS,
        { name: "Starts at Eggs: 1", check: textIs("#qty", "Eggs: 1", "Before any click it says") + R`return true;` },
        { name: "Two clicks on + show Eggs: 3", check: click("#plus") + click("#plus") + textIs("#qty", "Eggs: 3", "After two clicks on + it says") + R`return true;` },
        { name: "The count never goes below 0", check: click("#minus").repeat(5) + R`if (state.qty !== 0) return "After five clicks on -, state.qty is " + state.qty; ` + textIs("#qty", "Eggs: 0", "The page says") + R`return true;` },
        { name: "changeQty(12) updates the state and the page", check: R`if (typeof changeQty !== "function") return "There is no function named changeQty"; const e = tryEvent(() => changeQty(12)); if (e) return e.name + ": " + e.message; if (state.qty !== 12) return "state.qty is " + state.qty; ` + textIs("#qty", "Eggs: 12", "The page says") + R`return true;` }
      ],
      hints: [
        "Inside `changeQty`: `state.qty = state.qty + amount;` then `if (state.qty < 0) state.qty = 0;` then `render();`.",
        "A listener needs a function to call later: `() => changeQty(1)`. Writing `changeQty(1)` alone would run it right away."
      ],
      solution: L(
        'const state = { qty: 1 };',
        '',
        'function render() {',
        '  document.querySelector("#qty").textContent = `Eggs: ${state.qty}`;',
        '}',
        '',
        'function changeQty(amount) {',
        '  state.qty = state.qty + amount;',
        '  if (state.qty < 0) {',
        '    state.qty = 0;',
        '  }',
        '  render();',
        '}',
        '',
        'document.querySelector("#plus").addEventListener("click", () => changeQty(1));',
        'document.querySelector("#minus").addEventListener("click", () => changeQty(-1));',
        '',
        'render();'
      ),
      wrong: [
        { label: "can go below 0", code: L('const state = { qty: 1 };', 'function render() {', '  document.querySelector("#qty").textContent = `Eggs: ${state.qty}`;', '}', 'function changeQty(amount) {', '  state.qty = state.qty + amount;', '  render();', '}', 'document.querySelector("#plus").addEventListener("click", () => changeQty(1));', 'document.querySelector("#minus").addEventListener("click", () => changeQty(-1));', 'render();') },
        { label: "changeQty forgets to render", code: L('const state = { qty: 1 };', 'function render() {', '  document.querySelector("#qty").textContent = `Eggs: ${state.qty}`;', '}', 'function changeQty(amount) {', '  state.qty = Math.max(0, state.qty + amount);', '}', 'document.querySelector("#plus").addEventListener("click", () => changeQty(1));', 'document.querySelector("#minus").addEventListener("click", () => changeQty(-1));', 'render();') },
        { label: "calls changeQty instead of passing a function", code: L('const state = { qty: 1 };', 'function render() {', '  document.querySelector("#qty").textContent = `Eggs: ${state.qty}`;', '}', 'function changeQty(amount) {', '  state.qty = Math.max(0, state.qty + amount);', '  render();', '}', 'document.querySelector("#plus").addEventListener("click", changeQty(1));', 'document.querySelector("#minus").addEventListener("click", changeQty(-1));', 'render();') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "`render` here records what it would draw. What will this print?",
        code: L('const state = { qty: 2 };', 'const drawn = [];', '', 'function render() {', '  drawn.push(`qty ${state.qty}`);', '}', '', 'render();', 'state.qty = 3;', 'state.qty = 4;', 'render();', 'console.log(drawn.join(", "));'),
        options: ["qty 2, qty 4", "qty 2, qty 3, qty 4", "qty 4, qty 4", "qty 2"], answer: 0,
        explain: "The page only changes when `render()` runs. The value 3 was never drawn."
      },
      {
        q: "A click changes the state correctly, but the page stays the same. What is the most likely cause?",
        options: ["The handler doesn't call `render()` after the update", "`render` has a bug in its loop", "The state is a `const`", "The button needs a second listener"], answer: 0,
        explain: "Right state and an unchanged page means nobody drew again."
      },
      {
        q: "The page is always one click behind the state. What do you check?",
        options: ["Whether the handler calls `render()` before the update", "Whether `render` clears the page", "Whether the listener was added twice", "Whether the state starts at 0"], answer: 0,
        explain: "Render-then-update draws the old picture every time."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const state = { qty: 0 };', '', 'function changeQty(amount) {', '  state.qty = Math.max(0, state.qty + amount);', '}', '', 'changeQty(-1);', 'changeQty(3);', 'changeQty(-1);', 'console.log(state.qty);'),
        options: ["2", "1", "3", "-1"], answer: 0,
        explain: "`Math.max(0, ...)` stops the first call at 0. Then 0 + 3 is 3, and 3 - 1 is 2."
      }
    ],
    keyIdeas: [
      "Every handler: update the state, then call `render()`. In that order.",
      "Handlers don't touch the page. Only `render` does.",
      "One step behind means render-before-update. No change means no render."
    ]
  });

  /* ===================================================================== 5.3 */
  const HTML_53 = L(
    '<h2>Pantry</h2>',
    '<ul id="pantry" class="list"></ul>',
    '<p id="summary" class="msg"></p>'
  );
  const STATE_53 = [
    'const state = {',
    '  pantry: [',
    '    { name: "rice", inStock: true },',
    '    { name: "eggs", inStock: false },',
    '    { name: "pasta", inStock: true }',
    '  ]',
    '};'
  ];
  // The list part of render() and the click listener are the same in every version.
  const LIST_53 = [
    '  const list = document.querySelector("#pantry");',
    '  list.innerHTML = "";',
    '  for (const item of state.pantry) {',
    '    const li = document.createElement("li");',
    '    li.classList.toggle("done", !item.inStock);',
    '    const button = document.createElement("button");',
    '    button.dataset.name = item.name;',
    '    button.textContent = item.name;',
    '    li.append(button);',
    '    list.append(li);',
    '  }'
  ];
  const TOGGLE_53 = [
    'document.querySelector("#pantry").addEventListener("click", (event) => {',
    '  const button = event.target.closest("button");',
    '  if (!button) return;',
    '  const item = state.pantry.find((p) => p.name === button.dataset.name);',
    '  item.inStock = !item.inStock;',
    '  render();',
    '});'
  ];
  const pantryCode = function (summaryLines, extraState, listener) {
    return L.apply(null, (extraState || STATE_53).concat(['', 'function render() {'], LIST_53, summaryLines, ['}', ''], listener || TOGGLE_53, ['', 'render();']));
  };
  const SUMMARY_OUT = [
    '  const out = state.pantry.filter((p) => !p.inStock);   // worked out, never stored',
    '  document.querySelector("#summary").textContent = `Out: ${out.length}`;'
  ];
  const NEED_OK = [
    '  const names = state.pantry.filter((p) => !p.inStock).map((p) => p.name);',
    '  const text = names.length === 0 ? "nothing" : names.join(", ");',
    '  document.querySelector("#summary").textContent = `Need: ${text}`;'
  ];

  add({
    id: "5.3",
    title: "The pantry",
    building: "HQ's pantry: click an item to mark it out of stock, and a line that always knows how many are out.",
    idea: {
      text: L(
        "Real state is usually a list of objects. Each click finds **one** object, changes it, and renders.",
        "",
        "Some values can be worked out from the state: how many items are out. These are [[derived state]]. Work them out when you need them. Don't store them."
      ),
      html: HTML_53,
      example: pantryCode(SUMMARY_OUT),
      after: L(
        "- The button carries the item's name in `data-name`. The handler uses it to `find` the object in the state.",
        "- `item.inStock = !item.inStock` flips a boolean. `!` means *not*.",
        "- `Out: 1` is not stored anywhere. `render` counts it from the list every time, so it can't be wrong.",
        "",
        "Rule of thumb: if you can work a value out from the state with `filter`, `map` or `length`, it does not belong **in** the state."
      )
    },
    tryIt: {
      prompt: L(
        "- Click the items in the preview. Out-of-stock items get crossed out, and the count follows.",
        "- Add a fourth item to the state. Nothing else needs to change. Why?",
        "- In `render`, also show the total: `Out: 1 of 3`."
      )
    },
    bug: {
      story: L(
        "Claude stored the out-of-stock count in the state and adds 1 on every click. Click **rice** twice: it's back in stock, and the line says `Out: 3`.",
        "",
        "It should say `Out: 1` again. Make the count something `render` works out."
      ),
      html: HTML_53,
      code: pantryCode(
        ['  document.querySelector("#summary").textContent = `Out: ${state.outCount}`;'],
        STATE_53.slice(0, 5).concat(['  ],', '  outCount: 1', '};']),
        TOGGLE_53.slice(0, 5).concat(['  state.outCount = state.outCount + 1;', '  render();', '});'])
      ),
      tests: [
        NO_ERRORS,
        { name: "Starts at Out: 1", check: textIs("#summary", "Out: 1", "Before any click it says") + R`return true;` },
        { name: "Click rice: Out: 2. Click rice again: Out: 1", check: click('#pantry button[data-name="rice"]') + textIs("#summary", "Out: 2", "After one click on rice it says") + click('#pantry button[data-name="rice"]') + textIs("#summary", "Out: 1", "After a second click on rice it says") + R`return true;` },
        { name: "The count comes from the list", check: R`state.pantry.forEach((p) => { p.inStock = false; }); render(); ` + textIs("#summary", "Out: 3", "With every item set to out of stock in the state, it says") + R`return true;` }
      ],
      hints: [
        "There are two sources for the same fact: the `inStock` flags and `outCount`. The click keeps only one of them right.",
        "Delete `outCount` from the state and the line that adds to it. In `render`, count: `state.pantry.filter((p) => !p.inStock).length`."
      ],
      fix: pantryCode(SUMMARY_OUT),
      explain: "A stored count is a second copy of something the list already says. Two copies drift apart: here the count went up on every click, in both directions. You could patch the handler to add or subtract, and the next feature would break it again. Deleting the copy removes the whole class of bug. In AI code, be wary of state fields named `count`, `total` or `isEmpty` next to the list they describe."
    },
    write: {
      task: L(
        "The pantry works. Add the shopping line to `render`.",
        "",
        "Set `#summary` to `Need:` and the names of the out-of-stock items, joined with a comma and a space: `Need: rice, eggs`.",
        "",
        "When nothing is out, it says `Need: nothing`.",
        "",
        "Work it out from `state.pantry` inside `render`. Store nothing new."
      ),
      html: HTML_53,
      starter: pantryCode(['  // Set #summary here']),
      tests: [
        NO_ERRORS,
        { name: "Starts with Need: eggs", check: textIs("#summary", "Need: eggs", "Before any click it says") + R`return true;` },
        { name: "Click rice: Need: rice, eggs", check: click('#pantry button[data-name="rice"]') + textIs("#summary", "Need: rice, eggs", "After a click on rice it says") + R`return true;` },
        { name: "Everything back in stock: Need: nothing", check: click('#pantry button[data-name="rice"]') + click('#pantry button[data-name="eggs"]') + textIs("#summary", "Need: nothing", "With everything in stock it says") + R`return true;` },
        { name: "Worked out from the state", check: R`state.pantry[2].inStock = false; render(); ` + textIs("#summary", "Need: pasta", "With pasta set to out of stock in the state, it says") + R`return true;` }
      ],
      hints: [
        "Two steps from Unit 2: `filter` keeps the items that are not in stock, `map` turns them into names.",
        "`names.join(\", \")` makes the text. Use `names.length === 0` to choose `\"nothing\"`."
      ],
      solution: pantryCode(NEED_OK),
      wrong: [
        { label: "lists the items that are in stock", code: pantryCode(['  const names = state.pantry.filter((p) => p.inStock).map((p) => p.name);', '  const text = names.length === 0 ? "nothing" : names.join(", ");', '  document.querySelector("#summary").textContent = `Need: ${text}`;']) },
        { label: "no case for nothing", code: pantryCode(['  const names = state.pantry.filter((p) => !p.inStock).map((p) => p.name);', '  document.querySelector("#summary").textContent = `Need: ${names.join(", ")}`;']) },
        { label: "keeps its own list, and only ever adds to it", code: pantryCode(
          ['  document.querySelector("#summary").textContent = `Need: ${state.need.length === 0 ? "nothing" : state.need.join(", ")}`;'],
          STATE_53.slice(0, 5).concat(['  ],', '  need: ["eggs"]', '};']),
          TOGGLE_53.slice(0, 5).concat(['  if (!item.inStock) state.need.unshift(item.name);', '  render();', '});'])
        ) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const pantry = [', '  { name: "rice", inStock: true },', '  { name: "eggs", inStock: false }', '];', 'const out = pantry.filter((p) => !p.inStock).length;', 'pantry[0].inStock = false;', 'console.log(out, pantry.filter((p) => !p.inStock).length);'),
        options: ["1 2", "2 2", "1 1", "0 2"], answer: 0,
        explain: "`out` was counted before the change and is now stale. Counting again gives the truth. This is why a derived value is worked out fresh in `render`."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const item = { name: "rice", inStock: true };', 'item.inStock = !item.inStock;', 'item.inStock = !item.inStock;', 'item.inStock = !item.inStock;', 'console.log(item.inStock);'),
        options: ["false", "true", "undefined", "an error"], answer: 0,
        explain: "Each line flips the value. Three flips from `true` end at `false`."
      },
      {
        q: "Which of these does **not** belong in the state?",
        options: ["`outCount`, the number of items that are out", "The list of pantry items", "Whether each item is in stock", "The name of each item"], answer: 0,
        explain: "The count can be worked out from the list. Storing it makes a second copy that can go wrong."
      },
      {
        q: "A click handler knows which button was clicked. How does it find the matching object in the state?",
        options: ["It reads `button.dataset.name` and uses `find` on the list", "It reads the button's color", "It searches the page for the same text", "It can't. Each button needs its own handler."], answer: 0,
        explain: "The page element carries an id or name in a `data-` attribute. The handler uses it to look the object up in the state."
      }
    ],
    keyIdeas: [
      "A click finds one object in the state, changes it, then renders.",
      "Derived state (counts, totals, filtered lists) is worked out in `render`, never stored.",
      "Two copies of one fact drift apart. Keep one."
    ]
  });

  /* ===================================================================== 5.4 */
  const HTML_54 = '<div id="kids"></div>';
  const RENDER_54 = [
    'function render() {',
    '  const box = document.querySelector("#kids");',
    '  box.innerHTML = "";',
    '  for (const kid of state.kids) {',
    '    const doneCount = kid.chores.filter((c) => c.done).length;',
    '    const heading = document.createElement("h2");',
    '    heading.className = kid.name.toLowerCase();',
    '    heading.textContent = `${kid.name}: ${doneCount} of ${kid.chores.length}`;',
    '    const list = document.createElement("ul");',
    '    list.className = "list";',
    '    kid.chores.forEach((chore, index) => {',
    '      const li = document.createElement("li");',
    '      li.textContent = chore.text;',
    '      li.classList.toggle("done", chore.done);',
    '      li.dataset.kid = kid.name;',
    '      li.dataset.index = index;',
    '      list.append(li);',
    '    });',
    '    box.append(heading, list);',
    '  }',
    '}'
  ];
  const TOGGLE_54 = [
    'function toggleChore(kidName, index) {',
    '  const kid = state.kids.find((k) => k.name === kidName);',
    '  const chore = kid.chores[index];',
    '  chore.done = !chore.done;',
    '  render();',
    '}',
    '',
    'document.querySelector("#kids").addEventListener("click", (event) => {',
    '  const li = event.target.closest("li");',
    '  if (!li) return;',
    '  toggleChore(li.dataset.kid, Number(li.dataset.index));',
    '});'
  ];
  const STATE_54 = [
    'const state = {',
    '  kids: [',
    '    { name: "Zoe", chores: [{ text: "make bed", done: true }, { text: "pack bag", done: false }] },',
    '    { name: "Evan", chores: [{ text: "make bed", done: false }, { text: "feed Yoshi", done: false }] }',
    '  ]',
    '};'
  ];
  const STATE_54_WRITE = [
    'const state = {',
    '  kids: [',
    '    { name: "Zoe", chores: [{ text: "make bed", done: true }, { text: "pack bag", done: true }] },',
    '    { name: "Evan", chores: [{ text: "make bed", done: true }, { text: "feed Yoshi", done: false }] }',
    '  ]',
    '};'
  ];
  const kidsCode = function (stateLines, extra) {
    return L.apply(null, stateLines.concat([''], RENDER_54, [''], TOGGLE_54, extra || [], ['', 'render();']));
  };
  const headings = R`[...document.querySelectorAll("#kids h2")].map(h => h.textContent)`;
  const headingsAre = function (want, label) {
    return R`{ const got = JSON.stringify(` + headings + R`); if (got !== ` + JSON.stringify(JSON.stringify(want)) + R`) return "` + label + R`: " + got; } `;
  };

  add({
    id: "5.4",
    title: "Kids' checklists",
    building: "HQ's morning checklists: each kid has their own chores, and a click ticks one off.",
    idea: {
      text: L(
        "State can be [[nested state|nested]]: a list of kids, and each kid has a list of chores.",
        "",
        "To change one chore, walk down to it step by step: find the kid, then the chore, then change it."
      ),
      html: HTML_54,
      example: kidsCode(STATE_54),
      after: L(
        "- `toggleChore(\"Zoe\", 1)` reads as a sentence. The handler only works out *which* kid and chore, then calls it.",
        "- `render` puts the path on each `<li>`: `data-kid` and `data-index`. The click reads it back.",
        "- `dataset` values are always **strings**. `Number(li.dataset.index)` turns `\"1\"` into `1`.",
        "- `Zoe: 1 of 2` is derived. `render` counts it."
      )
    },
    tryIt: {
      prompt: L(
        "- Click chores in the preview. Each heading keeps count.",
        "- Add a third chore for Evan in the state. Does anything else need to change?",
        "- Add `console.log(kidName, index, typeof index);` as the first line of `toggleChore`, and click."
      )
    },
    bug: {
      story: L(
        "Claude gave both kids the same morning chores. Click Zoe's **make bed**: Evan's gets ticked too.",
        "",
        "After that one click it should say `Zoe: 1 of 2` and `Evan: 0 of 2`."
      ),
      html: HTML_54,
      code: kidsCode([
        'const morning = [',
        '  { text: "make bed", done: false },',
        '  { text: "pack bag", done: false }',
        '];',
        '',
        'const state = {',
        '  kids: [',
        '    { name: "Zoe", chores: morning },',
        '    { name: "Evan", chores: morning }',
        '  ]',
        '};'
      ]),
      tests: [
        NO_ERRORS,
        { name: "Both start at 0 of 2", check: headingsAre(["Zoe: 0 of 2", "Evan: 0 of 2"], "Before any click the headings say") + R`return true;` },
        { name: "A click on Zoe's make bed changes only Zoe", check: click('#kids li[data-kid="Zoe"][data-index="0"]') + headingsAre(["Zoe: 1 of 2", "Evan: 0 of 2"], "After the click the headings say") + R`return true;` },
        { name: "Each kid has their own chore objects", check: R`const z = state.kids[0].chores, e = state.kids[1].chores; return (z !== e && z[0] !== e[0] && z[1] !== e[1]) || "Zoe and Evan still share chore objects";` }
      ],
      hints: [
        "`chores: morning` does not copy the list. Both kids point at the **same** array, with the same objects in it (lesson 2.7).",
        "Give each kid a real copy: `chores: morning.map((c) => ({ ...c }))`. A plain `[...morning]` is not enough: it makes a new array that still holds the same objects."
      ],
      fix: kidsCode([
        'const morning = [',
        '  { text: "make bed", done: false },',
        '  { text: "pack bag", done: false }',
        '];',
        '',
        'const state = {',
        '  kids: [',
        '    { name: "Zoe", chores: morning.map((c) => ({ ...c })) },',
        '    { name: "Evan", chores: morning.map((c) => ({ ...c })) }',
        '  ]',
        '};'
      ]),
      explain: "One list of chore objects, used in two places. Changing it through Zoe changed it for Evan, because there was only ever one. Nested state makes this easy to do by accident: a template or default list gets reused instead of copied. `[...list]` copies one level (a [[shallow copy]]). For a list of objects, copy each object too."
    },
    write: {
      task: L(
        "Write a function `resetKid(kidName)` for the start of a new day.",
        "- It sets `done` to `false` for every chore of that kid.",
        "- It leaves the other kids alone.",
        "- If no kid has that name, it does nothing.",
        "- Then it renders.",
        "",
        "Everything else is given."
      ),
      html: HTML_54,
      starter: kidsCode(STATE_54_WRITE, ['', '// Write resetKid(kidName) here', '']),
      tests: [
        NO_ERRORS,
        { name: "Starts with Zoe: 2 of 2 and Evan: 1 of 2", check: headingsAre(["Zoe: 2 of 2", "Evan: 1 of 2"], "At the start the headings say") + R`return true;` },
        { name: "resetKid(\"Zoe\") clears Zoe and leaves Evan", check: R`if (typeof resetKid !== "function") return "There is no function named resetKid"; const e = tryEvent(() => resetKid("Zoe")); if (e) return e.name + ": " + e.message; ` + headingsAre(["Zoe: 0 of 2", "Evan: 1 of 2"], "After resetKid(\\\"Zoe\\\") the headings say") + R`return state.kids[0].chores.length === 2 || "Zoe should still have 2 chores";` },
        { name: "An unknown name changes nothing, with no error", check: R`const e = tryEvent(() => resetKid("Yoshi")); if (e) return "resetKid(\"Yoshi\") threw " + e.name + ": " + e.message; ` + headingsAre(["Zoe: 0 of 2", "Evan: 1 of 2"], "After resetKid(\\\"Yoshi\\\") the headings say") + R`return true;` },
        { name: "Clicking still works after a reset", check: click('#kids li[data-kid="Zoe"][data-index="1"]') + headingsAre(["Zoe: 1 of 2", "Evan: 1 of 2"], "After a click on Zoe's pack bag the headings say") + R`return true;` }
      ],
      hints: [
        "Find the kid as `toggleChore` does. `find` gives `undefined` when there is no match: `if (!kid) return;`.",
        "Then `for (const chore of kid.chores) { chore.done = false; }` and `render();`."
      ],
      solution: kidsCode(STATE_54_WRITE, [
        '',
        'function resetKid(kidName) {',
        '  const kid = state.kids.find((k) => k.name === kidName);',
        '  if (!kid) return;',
        '  for (const chore of kid.chores) {',
        '    chore.done = false;',
        '  }',
        '  render();',
        '}'
      ]),
      wrong: [
        { label: "resets every kid", code: kidsCode(STATE_54_WRITE, ['', 'function resetKid(kidName) {', '  for (const kid of state.kids) {', '    for (const chore of kid.chores) chore.done = false;', '  }', '  render();', '}']) },
        { label: "empties the chore list", code: kidsCode(STATE_54_WRITE, ['', 'function resetKid(kidName) {', '  const kid = state.kids.find((k) => k.name === kidName);', '  if (!kid) return;', '  kid.chores = [];', '  render();', '}']) },
        { label: "crashes on an unknown name", code: kidsCode(STATE_54_WRITE, ['', 'function resetKid(kidName) {', '  const kid = state.kids.find((k) => k.name === kidName);', '  for (const chore of kid.chores) chore.done = false;', '  render();', '}']) },
        { label: "forgets to render", code: kidsCode(STATE_54_WRITE, ['', 'function resetKid(kidName) {', '  const kid = state.kids.find((k) => k.name === kidName);', '  if (!kid) return;', '  for (const chore of kid.chores) chore.done = false;', '}']) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const chores = [{ text: "make bed", done: false }];', 'const zoe = { chores: chores };', 'const evan = { chores: [...chores] };', 'zoe.chores[0].done = true;', 'console.log(evan.chores[0].done);'),
        options: ["true", "false", "undefined", "an error"], answer: 0,
        explain: "`[...chores]` makes a new array, but it holds the **same** chore object. A shallow copy shares what is inside."
      },
      {
        type: "predict", q: "What will this print?",
        html: '<ul><li id="chore" data-index="1">pack bag</li></ul>',
        code: L('const li = document.querySelector("#chore");', 'console.log(li.dataset.index + 1, Number(li.dataset.index) + 1);'),
        options: ["11 2", "2 2", "11 11", "2 11"], answer: 0,
        explain: "`dataset` values are strings. `\"1\" + 1` glues text together. `Number(\"1\") + 1` does math."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const state = {', '  kids: [', '    { name: "Zoe", chores: [{ text: "make bed", done: true }, { text: "pack bag", done: false }] }', '  ]', '};', 'const kid = state.kids.find((k) => k.name === "Zoe");', 'console.log(kid.chores[1].text, kid.chores.filter((c) => c.done).length);'),
        options: ["pack bag 1", "make bed 1", "pack bag 2", "make bed 2"], answer: 0,
        explain: "Walk down: the kid, then chore number 1 (the second one). One chore has `done: true`."
      },
      {
        q: "`state.kids.find((k) => k.name === \"Yoshi\")` finds no match. What does it give back?",
        options: ["`undefined`", "`null`", "An empty object", "An error"], answer: 0,
        explain: "`find` returns `undefined` for no match. Reading `.chores` from that crashes, so check first."
      }
    ],
    keyIdeas: [
      "Reach nested state step by step: find the kid, then the chore, then change it.",
      "`dataset` values are strings. Use `Number(...)` for an index.",
      "Copy a list of objects with `list.map((x) => ({ ...x }))`. `[...list]` still shares the objects."
    ]
  });

  /* ===================================================================== 5.5 */
  add({
    id: "5.5",
    title: "JSON",
    building: "HQ's state gets turned into text and back, ready to be saved in the next lesson.",
    idea: {
      text: L(
        "[[JSON]] is a text format for data. Anything that stores or sends data (a file, a server, the browser's storage) works with text, so objects have to be turned into text and back.",
        "",
        "- `JSON.stringify(value)` makes the text. This is called [[serialize|serializing]].",
        "- `JSON.parse(text)` builds the value back from the text."
      ),
      example: L(
        'const state = { dinner: "tacos", items: ["milk", "eggs"], done: false };',
        '',
        'const text = JSON.stringify(state);',
        'console.log(text);',
        'console.log(typeof text);',
        '',
        'const copy = JSON.parse(text);',
        'console.log(copy.items[1]);',
        'console.log(copy === state);'
      ),
      after: L(
        "- The text looks like an object literal, with stricter rules: **double quotes** around every key and string, no trailing commas, no comments.",
        "- `JSON.parse` gives a brand-new object. `copy === state` is `false`.",
        "- JSON holds strings, numbers, booleans, `null`, arrays and objects. Functions and `undefined` are left out.",
        "- `JSON.parse` on text that is not valid JSON throws a `SyntaxError`.",
        "- `JSON.stringify(state, null, 2)` adds line breaks and 2 spaces of indent. Good for reading."
      )
    },
    tryIt: {
      prompt: L(
        "- Print `text.dinner`. Why is it `undefined`?",
        "- Print `JSON.stringify(state, null, 2)`.",
        "- Add `JSON.parse(\"{dinner: 'tacos'}\");` as the last line and read the error. What two rules does that text break?"
      )
    },
    bug: {
      story: L(
        "The saved menu comes back as text. Claude used it as if it were an object. Run it: `Tonight: undefined, cooked by undefined`.",
        "",
        "It should print `Tonight: tacos, cooked by Nick`."
      ),
      code: L(
        'const saved = \'{"dinner":"tacos","cook":"Nick"}\';',
        '',
        'const menu = saved;',
        'console.log(`Tonight: ${menu.dinner}, cooked by ${menu.cook}`);'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: Tonight: tacos, cooked by Nick", check: R`return (logs.length === 1 && logs[0] === "Tonight: tacos, cooked by Nick") || "Printed: " + JSON.stringify(logs);` },
        { name: "Works for other saved text", check: R`const r = runWith({ saved: '{"dinner":"soup","cook":"Beth"}' }); if (r.error) return r.error.name + ": " + r.error.message; return r.logs[0] === "Tonight: soup, cooked by Beth" || "With soup and Beth saved it printed: " + JSON.stringify(r.logs);` }
      ],
      hints: [
        "`saved` is a string. A string has no `.dinner`, so you get `undefined` and no error.",
        "Build the object from the text: `const menu = JSON.parse(saved);`."
      ],
      fix: L(
        'const saved = \'{"dinner":"tacos","cook":"Nick"}\';',
        '',
        'const menu = JSON.parse(saved);',
        'console.log(`Tonight: ${menu.dinner}, cooked by ${menu.cook}`);'
      ),
      explain: "Text that looks like an object is still text. There was no error, because asking a string for a property it doesn't have gives `undefined`. When data comes from storage, a file or a server and its properties are all `undefined`, print `typeof` it. If it says `string`, it was never parsed."
    },
    write: {
      task: L(
        "Write two small functions.",
        "",
        "`toText(state)` returns the state as JSON text.",
        "",
        "`fromText(text)` returns the state built from JSON text. When `text` is `null` (nothing was saved yet), it returns a fresh starting state: `{ items: [] }`."
      ),
      starter: L(
        '// Write toText(state) and fromText(text) here',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "toText makes JSON text", check: R`if (typeof toText !== "function") return "There is no function named toText"; const r = captureLogs(() => toText({ items: ["milk"] })); if (r.error) return r.error.name + ": " + r.error.message; return r.value === '{"items":["milk"]}' || "toText({ items: [\"milk\"] }) returned " + fmt(r.value);` },
        { name: "fromText builds the state from text", check: R`if (typeof fromText !== "function") return "There is no function named fromText"; const r = captureLogs(() => fromText('{"items":["eggs","rice"]}')); if (r.error) return r.error.name + ": " + r.error.message; return (r.value && Array.isArray(r.value.items) && r.value.items.join() === "eggs,rice") || "It returned " + fmt(r.value);` },
        { name: "fromText(null) gives { items: [] }", check: R`const r = captureLogs(() => fromText(null)); if (r.error) return r.error.name + ": " + r.error.message; return (r.value && Array.isArray(r.value.items) && r.value.items.length === 0) || "fromText(null) returned " + fmt(r.value);` },
        { name: "Each fromText(null) gives a new object", check: R`const a = fromText(null), b = fromText(null); if (!a || !b) return "fromText(null) returned " + fmt(a); a.items.push("milk"); return b.items.length === 0 || "Two calls share one items array";` }
      ],
      hints: [
        "`toText` is one line: `return JSON.stringify(state);`.",
        "In `fromText`, check first: `if (text === null) return { items: [] };` and after that `return JSON.parse(text);`."
      ],
      solution: L(
        'function toText(state) {',
        '  return JSON.stringify(state);',
        '}',
        '',
        'function fromText(text) {',
        '  if (text === null) {',
        '    return { items: [] };',
        '  }',
        '  return JSON.parse(text);',
        '}'
      ),
      wrong: [
        { label: "fromText returns the text", code: L('function toText(state) {', '  return JSON.stringify(state);', '}', 'function fromText(text) {', '  if (text === null) return { items: [] };', '  return text;', '}') },
        { label: "no case for null", code: L('function toText(state) {', '  return JSON.stringify(state);', '}', 'function fromText(text) {', '  return JSON.parse(text);', '}') },
        { label: "String(state) instead of JSON", code: L('function toText(state) {', '  return String(state);', '}', 'function fromText(text) {', '  if (text === null) return { items: [] };', '  return JSON.parse(text);', '}') },
        { label: "one shared starting state", code: L('const EMPTY = { items: [] };', 'function toText(state) {', '  return JSON.stringify(state);', '}', 'function fromText(text) {', '  if (text === null) return EMPTY;', '  return JSON.parse(text);', '}') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('console.log(typeof JSON.stringify({ a: 1 }), typeof JSON.parse("[1, 2]"));'),
        options: ["string object", "object string", "string array", "object object"], answer: 0,
        explain: "`stringify` always gives a string. `parse` gives the value back: here an array, and `typeof` an array is `\"object\"`."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const text = JSON.stringify({ name: "milk", note: undefined, qty: 2 });', 'console.log(text);'),
        options: ['{"name":"milk","qty":2}', '{"name":"milk","note":undefined,"qty":2}', '{name: "milk", qty: 2}', '{"name":"milk","note":null,"qty":2}'], answer: 0,
        explain: "JSON has no `undefined`, so that property is left out. Keys and strings get double quotes."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('console.log("start");', 'const item = JSON.parse("{name: \'milk\'}");', 'console.log(item.name);'),
        options: ["start, then a SyntaxError", "start\nmilk", "start\nundefined", "Just a SyntaxError. Nothing prints."], answer: 0,
        verify: { logs: ["start"], errorName: "SyntaxError" },
        explain: "Valid in JavaScript, not valid JSON: the key has no double quotes and the string uses single quotes. `JSON.parse` throws."
      },
      {
        q: "Which of these is valid JSON?",
        options: ['`{"name": "milk", "qty": 2}`', "`{name: \"milk\", qty: 2}`", "`{'name': 'milk', 'qty': 2}`", '`{"name": "milk", "qty": 2,}`'], answer: 0,
        explain: "Double quotes around keys and strings, and no comma after the last item."
      }
    ],
    keyIdeas: [
      "`JSON.stringify(value)` makes text. `JSON.parse(text)` builds the value back.",
      "JSON text is a string. Parse it before you read properties from it.",
      "JSON needs double quotes, and has no `undefined`, functions or comments."
    ]
  });

  /* ===================================================================== 5.6 */
  const HTML_56 = L(
    '<h2>Groceries</h2>',
    '<p id="qty" class="msg"></p>',
    '<button id="plus">+</button>'
  );
  const HTML_56_LIST = L(
    '<h2>Groceries</h2>',
    '<ul id="list" class="list"></ul>',
    '<button id="add-btn">Add bread</button>'
  );
  const listSaveCode = function (saveLine) {
    return L(
      'const KEY = "hq-groceries";',
      'const state = { items: ["milk"] };',
      '',
      'const saved = localStorage.getItem(KEY);',
      'if (saved !== null) {',
      '  state.items = JSON.parse(saved);',
      '}',
      '',
      'function save() {',
      saveLine,
      '}',
      '',
      'function render() {',
      '  const list = document.querySelector("#list");',
      '  list.innerHTML = "";',
      '  for (const name of state.items) {',
      '    const li = document.createElement("li");',
      '    li.textContent = name;',
      '    list.append(li);',
      '  }',
      '}',
      '',
      'document.querySelector("#add-btn").addEventListener("click", () => {',
      '  state.items.push("bread");',
      '  save();',
      '  render();',
      '});',
      '',
      'render();'
    );
  };
  const HTML_56_YOSHI = L(
    '<h2 class="yoshi">Yoshi</h2>',
    '<p id="status" class="msg"></p>',
    '<button id="toggle">Fed / hungry</button>'
  );
  const yoshiCode = function (loadLines, saveLines) {
    return L.apply(null, ['const KEY = "hq-yoshi-fed";'].concat(loadLines, [
      '',
      'function render() {',
      '  document.querySelector("#status").textContent = state.fed ? "Yoshi: fed" : "Yoshi: hungry";',
      '}',
      '',
      'document.querySelector("#toggle").addEventListener("click", () => {',
      '  state.fed = !state.fed;'
    ], saveLines, [
      '  render();',
      '});',
      '',
      'render();'
    ]));
  };

  add({
    id: "5.6",
    title: "localStorage",
    building: "HQ remembers the egg count after the page is closed and opened again.",
    idea: {
      text: L(
        "Variables are gone when the page reloads. [[localStorage]] is a small store in the browser that stays.",
        "",
        "- `localStorage.setItem(key, text)` saves text under a name.",
        "- `localStorage.getItem(key)` reads it back. It gives `null` when nothing was saved under that name.",
        "",
        "Two moments matter: **load** once at the start, **save** after every update."
      ),
      html: HTML_56,
      example: L(
        'const KEY = "hq-eggs";',
        '',
        'const saved = localStorage.getItem(KEY);              // text, or null the first time',
        'const state = { qty: saved === null ? 0 : Number(saved) };',
        '',
        'function save() {',
        '  localStorage.setItem(KEY, state.qty);',
        '}',
        '',
        'function render() {',
        '  document.querySelector("#qty").textContent = `Eggs: ${state.qty}`;',
        '}',
        '',
        'document.querySelector("#plus").addEventListener("click", () => {',
        '  state.qty = state.qty + 1;   // update',
        '  save();                      // save',
        '  render();                    // render',
        '});',
        '',
        'render();',
        'console.log("Loaded:", saved);'
      ),
      after: L(
        "**In this course, pressing Run again acts like reloading the page.** What your code saved is still there. The Reset button empties the storage.",
        "",
        "- localStorage holds **strings only**. A number comes back as text: `\"3\"`. An object has to go through `JSON.stringify` first.",
        "- Each site has its own storage. Other sites can't read it.",
        "- It is not for secrets: any script on the page can read it, and so can anyone at the computer.",
        "- The user can clear it at any time. Always handle `null`.",
        "",
        "In a real page you can look inside: DevTools, **Application** tab, **Local Storage**."
      )
    },
    tryIt: {
      prompt: L(
        "- Click **+** three times. Press Run again. The count is still 3, and the console shows what was loaded.",
        "- Press Reset. The storage is emptied: `Loaded: null`.",
        "- Remove the `save();` line. Click, then Run again. What happens to your clicks?"
      )
    },
    bug: {
      story: L(
        "Claude's grocery list saves itself. Click **Add bread**, then Run again to reload: a `SyntaxError`, and the list is empty.",
        "",
        "After a reload the list should still show milk and bread."
      ),
      html: HTML_56_LIST,
      code: listSaveCode('  localStorage.setItem(KEY, state.items);'),
      tests: [
        NO_ERRORS,
        { name: "A click adds bread", check: click("#add-btn") + textsAre("#list li", ["milk", "bread"], "After the click the list shows") + R`return true;` },
        { name: "The saved text is JSON", check: R`const t = localStorage.getItem("hq-groceries"); return t === '["milk","bread"]' || "Saved under hq-groceries: " + JSON.stringify(t);` },
        { name: "After a reload the list is still there", check: RELOAD + textsAre("#list li", ["milk", "bread"], "After a reload the list shows") + R`return true;` }
      ],
      hints: [
        "Add `console.log(localStorage.getItem(KEY));` after the save. What does the saved text look like? Can `JSON.parse` read that?",
        "localStorage turned the array into text its own way: `milk,bread`. Save JSON: `localStorage.setItem(KEY, JSON.stringify(state.items));`."
      ],
      fix: listSaveCode('  localStorage.setItem(KEY, JSON.stringify(state.items));'),
      explain: "`setItem` turns whatever it gets into a string. An array becomes `milk,bread`, and an object becomes `[object Object]`. Saving worked without a sound: the error came on the **next** page load, in the parse. Saving and loading are a pair. When one side uses `JSON.parse`, the other must use `JSON.stringify`. Check both when you review storage code."
    },
    write: {
      task: L(
        "Yoshi's bowl. The button flips `state.fed`, and the page says `Yoshi: fed` or `Yoshi: hungry`.",
        "",
        "Make it remember:",
        "1. At the start, load `fed` from localStorage, under the key in `KEY`. With nothing saved, Yoshi is hungry (`false`).",
        "2. After every flip, save it.",
        "",
        "Careful: storage gives back text. `\"false\"` is a non-empty string, and that is truthy."
      ),
      html: HTML_56_YOSHI,
      starter: yoshiCode(['', '// Load here. With nothing saved, fed is false.', 'const state = { fed: false };'], ['  // Save here']),
      tests: [
        NO_ERRORS,
        { name: "Starts hungry", check: textIs("#status", "Yoshi: hungry", "With nothing saved it says") + R`return true;` },
        { name: "A click feeds Yoshi, and it's still so after a reload", check: click("#toggle") + textIs("#status", "Yoshi: fed", "After one click it says") + RELOAD + textIs("#status", "Yoshi: fed", "After a reload it says") + R`return true;` },
        { name: "A second click makes Yoshi hungry, also after a reload", check: click("#toggle") + textIs("#status", "Yoshi: hungry", "After the second click it says") + RELOAD + textIs("#status", "Yoshi: hungry", "After a reload it says") + R`return true;` },
        { name: "Saved under the key hq-yoshi-fed", check: R`const t = localStorage.getItem("hq-yoshi-fed"); return t !== null || "Nothing is saved under hq-yoshi-fed";` }
      ],
      hints: [
        "Load: `const saved = localStorage.getItem(KEY);` then `const state = { fed: saved === \"true\" };`. That is `false` for `null` and for `\"false\"`.",
        "Save, inside the click, after the flip: `localStorage.setItem(KEY, state.fed);`."
      ],
      solution: yoshiCode(['', 'const saved = localStorage.getItem(KEY);', 'const state = { fed: saved === "true" };'], ['  localStorage.setItem(KEY, state.fed);']),
      wrong: [
        { label: "Boolean(\"false\") is true", code: yoshiCode(['', 'const saved = localStorage.getItem(KEY);', 'const state = { fed: Boolean(saved) };'], ['  localStorage.setItem(KEY, state.fed);']) },
        { label: "loads, never saves", code: yoshiCode(['', 'const saved = localStorage.getItem(KEY);', 'const state = { fed: saved === "true" };'], []) },
        { label: "saves, never loads", code: yoshiCode(['', 'const state = { fed: false };'], ['  localStorage.setItem(KEY, state.fed);']) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('localStorage.setItem("qty", 12);', 'const qty = localStorage.getItem("qty");', 'console.log(qty + 1, typeof qty);'),
        options: ["121 string", "13 number", "13 string", "121 number"], answer: 0,
        explain: "Storage keeps text. `\"12\" + 1` glues, giving `\"121\"`. Use `Number(...)` after loading."
      },
      {
        type: "predict", q: "Nothing was ever saved under this name. What will this print?",
        code: L('console.log(localStorage.getItem("nothing-here"));'),
        options: ["null", "undefined", "an empty line", "an error"], answer: 0,
        explain: "A missing key gives `null`, with no error. Code that loads must handle it."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('localStorage.setItem("item", { name: "milk" });', 'console.log(localStorage.getItem("item"));'),
        options: ["[object Object]", "{name: 'milk'}", '{"name":"milk"}', "null"], answer: 0,
        explain: "Without `JSON.stringify`, the object is turned into the useless text `[object Object]`. The data is lost."
      },
      {
        q: "What should you **not** keep in localStorage?",
        options: ["Passwords and API keys", "A grocery list", "Which chores are done", "The chosen color theme"], answer: 0,
        explain: "Any script on the page can read localStorage, and it sits on disk as plain text. It is for convenience data."
      }
    ],
    keyIdeas: [
      "`setItem(key, text)` saves, `getItem(key)` loads. A missing key gives `null`.",
      "Strings only: `JSON.stringify` before saving, `JSON.parse` or `Number` after loading.",
      "Load once at the start. Save after every update."
    ]
  });

  /* ===================================================================== 5.7 */
  const HTML_57 = L(
    '<h2>Tonight\'s menu</h2>',
    '<p id="menu" class="msg"></p>',
    '<form id="menu-form">',
    '  <label for="dinner">Dinner</label>',
    '  <input id="dinner">',
    '  <button>Set</button>',
    '</form>',
    '<button id="clear-btn">Clear menu</button>'
  );
  const menuCode = function (loadKey, saveKey, extra) {
    return L.apply(null, [
      'const KEY = "hq-menu";',
      '',
      'function loadState() {',
      '  const text = localStorage.getItem(' + loadKey + ');',
      '  return text === null ? { dinner: "not planned" } : JSON.parse(text);',
      '}',
      '',
      'function saveState() {',
      '  localStorage.setItem(' + saveKey + ', JSON.stringify(state));',
      '}',
      '',
      'const state = loadState();',
      '',
      'function render() {',
      '  document.querySelector("#menu").textContent = `Tonight: ${state.dinner}`;',
      '}',
      '',
      'document.querySelector("#menu-form").addEventListener("submit", (event) => {',
      '  event.preventDefault();',
      '  const input = document.querySelector("#dinner");',
      '  const dinner = input.value.trim();',
      '  if (dinner === "") return;',
      '  state.dinner = dinner;   // update',
      '  saveState();             // save',
      '  render();                // render',
      '  input.value = "";',
      '});'
    ].concat(extra || [], ['', 'render();']));
  };
  const setDinner = function (name) {
    return R`{ document.querySelector("#dinner").value = "` + name + R`"; const s = submitForm(document.querySelector("#menu-form")); if (s.error) return s.error.name + ": " + s.error.message; } `;
  };

  add({
    id: "5.7",
    title: "Tonight's menu",
    building: "HQ's dinner board: type tonight's dinner, and it's still there tomorrow morning.",
    idea: {
      text: L(
        "Everything from this unit, in one small feature. The whole life of the app is two sequences:",
        "",
        "- **At the start:** load the state, then render.",
        "- **On every event:** update the state, save, then render.",
        "",
        "Loading and saving each get one small function, and both use the same key."
      ),
      html: HTML_57,
      example: menuCode("KEY", "KEY"),
      after: L(
        "- `loadState()` returns the saved state, or a starting state when nothing is saved. The rest of the code never sees `null`.",
        "- `saveState()` saves the **whole** state as JSON. No picking out single fields.",
        "- The key is written once, in `KEY`. Both functions use the constant.",
        "",
        "This shape scales. HQ's lists, pantry and checklists can all live in one `state` object, saved under one key."
      )
    },
    tryIt: {
      prompt: L(
        "- Type a dinner in the preview and press Enter. Press Run again: it's still there.",
        "- Add `console.log(localStorage.getItem(KEY));` as the last line. That is the JSON text in storage.",
        "- Add a second field: `cook`. Give the starting state a cook, and show it in `render`. What happens with a state that was saved **before** `cook` existed?"
      )
    },
    bug: {
      story: L(
        "Claude's menu saves on every change, and after a reload it's back to `not planned`. There is no error anywhere.",
        "",
        "Set dinner to tacos, reload: it should still say `Tonight: tacos`."
      ),
      html: HTML_57,
      code: menuCode('"hqMenu"', '"hq-menu"').replace('const KEY = "hq-menu";\n\n', ''),
      tests: [
        NO_ERRORS,
        { name: "Setting dinner shows it", check: setDinner("tacos") + textIs("#menu", "Tonight: tacos", "After setting tacos it says") + R`return true;` },
        { name: "After a reload it still says tacos", check: RELOAD + textIs("#menu", "Tonight: tacos", "After a reload it says") + R`return true;` },
        { name: "Loads and saves under one key", check: R`const keys = []; for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i)); return keys.length === 1 || "Keys in storage: " + JSON.stringify(keys);` }
      ],
      hints: [
        "Saving works: check with `console.log(localStorage.getItem(\"hq-menu\"))`. So look at the other half. Which name does `loadState` ask for?",
        "`\"hqMenu\"` and `\"hq-menu\"` are different keys. Put `const KEY = \"hq-menu\";` at the top and use `KEY` in both functions."
      ],
      fix: menuCode("KEY", "KEY"),
      explain: "A key is only a string, so a typo is not an error: `getItem` gives `null` for the unknown key, and `loadState` answers with the starting state, as designed. Each half looks right when you read it alone. Write the key once, as a constant. When saved data *never comes back*, compare the two key names before anything else."
    },
    write: {
      task: L(
        "Make the **Clear menu** button work. A click on `#clear-btn`:",
        "1. sets `state.dinner` back to `\"not planned\"`,",
        "2. saves,",
        "3. renders.",
        "",
        "After a reload it must still say `Tonight: not planned`."
      ),
      html: HTML_57,
      starter: menuCode("KEY", "KEY", ['', '// Add the click listener for #clear-btn here', '']),
      tests: [
        NO_ERRORS,
        { name: "Setting dinner still works", check: setDinner("soup") + textIs("#menu", "Tonight: soup", "After setting soup it says") + R`return true;` },
        { name: "Clear menu shows: Tonight: not planned", check: click("#clear-btn") + textIs("#menu", "Tonight: not planned", "After Clear menu it says") + R`return state.dinner === "not planned" || "state.dinner is " + fmt(state.dinner);` },
        { name: "Still cleared after a reload", check: RELOAD + textIs("#menu", "Tonight: not planned", "After a reload it says") + R`return true;` },
        { name: "Setting dinner works after a clear", check: setDinner("pizza") + textIs("#menu", "Tonight: pizza", "After setting pizza it says") + RELOAD + textIs("#menu", "Tonight: pizza", "After a reload it says") + R`return true;` }
      ],
      hints: [
        "It is the same three steps as the form handler: update, save, render.",
        "`state.dinner = \"not planned\";` then `saveState();` then `render();`, inside a click listener on `#clear-btn`."
      ],
      solution: menuCode("KEY", "KEY", [
        '',
        'document.querySelector("#clear-btn").addEventListener("click", () => {',
        '  state.dinner = "not planned";',
        '  saveState();',
        '  render();',
        '});'
      ]),
      wrong: [
        { label: "doesn't save", code: menuCode("KEY", "KEY", ['', 'document.querySelector("#clear-btn").addEventListener("click", () => {', '  state.dinner = "not planned";', '  render();', '});']) },
        { label: "changes only the page text", code: menuCode("KEY", "KEY", ['', 'document.querySelector("#clear-btn").addEventListener("click", () => {', '  document.querySelector("#menu").textContent = "Tonight: not planned";', '});']) },
        { label: "empties storage, leaves state and page", code: menuCode("KEY", "KEY", ['', 'document.querySelector("#clear-btn").addEventListener("click", () => {', '  localStorage.removeItem(KEY);', '});']) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "`save` and `render` here record what they see. What will this print?",
        code: L('const steps = [];', 'const state = { dinner: "soup" };', '', 'function save() {', '  steps.push(`save ${state.dinner}`);', '}', 'function render() {', '  steps.push(`render ${state.dinner}`);', '}', '', 'save();', 'state.dinner = "tacos";', 'render();', 'console.log(steps.join(", "));'),
        options: ["save soup, render tacos", "save tacos, render tacos", "save soup, render soup", "render tacos, save tacos"], answer: 0,
        explain: "The save ran before the update, so storage has the old value. The page looks right until the next reload. Order: update, save, render."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('localStorage.setItem("hq-menu", JSON.stringify({ dinner: "tacos" }));', 'const text = localStorage.getItem("hqMenu");', 'const state = text === null ? { dinner: "not planned" } : JSON.parse(text);', 'console.log(state.dinner);'),
        options: ["not planned", "tacos", "null", "an error"], answer: 0,
        explain: "Saved under `hq-menu`, loaded from `hqMenu`. An unknown key gives `null`, so the starting state is used."
      },
      {
        q: "What happens at the start of the app, in order?",
        options: ["Load the state, then render", "Render, then load the state", "Save the state, then render", "Render, then save the state"], answer: 0,
        explain: "First get the truth back from storage, then draw it. Rendering first would show the starting state for a moment."
      },
      {
        q: "Why does `saveState()` save the whole state object, and not single fields?",
        options: ["One save and one load cover every field, including ones added later", "localStorage can hold only one key", "It is faster", "JSON can't hold single values"], answer: 0,
        explain: "With one key for the whole state, a new field needs no new saving code. Fewer places to forget."
      }
    ],
    keyIdeas: [
      "At the start: load, then render. On every event: update, save, render.",
      "`loadState()` returns a starting state when nothing is saved.",
      "Write the storage key once, as a constant."
    ]
  });
})();
