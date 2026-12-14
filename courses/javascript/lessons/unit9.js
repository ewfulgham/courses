/* Unit 9: Capstone (mini HQ)
   Same authoring rules as earlier units. Nothing new for authors here: the unit reuses
   the stand-ins from Units 5 to 7 (localStorage, timers with `speed`, fetch, `files`).
   - Checks work through the page (clicks, form submits, reload()) wherever they can, so a
     learner is free to structure the code their own way.
   - Write "\x24{" for a literal ${ inside a check.
*/
(function () {
  const L = JSC.lines;
  const R = String.raw;
  const add = JSC.course.addLesson;

  const NO_ERRORS = { name: "No errors", check: R`return errors.length === 0 || "There's still an error: " + errors[0].name + ": " + errors[0].message;` };
  const click = function (selector) {
    return R`{ const el = document.querySelector('` + selector + R`'); if (!el) return ` + JSON.stringify("Can't find " + selector + " on the page") + R`; const e = tryEvent(() => el.click()); if (e) return e.name + ": " + e.message; } `;
  };
  const textIs = function (selector, want, label) {
    return R`{ const el = document.querySelector('` + selector + R`'); const t = el ? el.textContent : null; if (t !== ` + JSON.stringify(want) + R`) return "` + label + R`: " + JSON.stringify(t); } `;
  };
  const textsAre = function (selector, want, label) {
    return R`{ const got = JSON.stringify([...document.querySelectorAll('` + selector + R`')].map(el => el.textContent)); if (got !== ` +
      JSON.stringify(JSON.stringify(want)) + R`) return "` + label + R`: " + got; } `;
  };
  const callIs = function (call, want) {
    return R`{ const r = captureLogs(() => ` + call + R`); if (r.error) return ` + JSON.stringify(call + " threw ") + R` + r.error.name + ": " + r.error.message; if (JSON.stringify(r.value) !== ` + JSON.stringify(JSON.stringify(want)) + R`) return ` + JSON.stringify(call + " returned ") + R` + fmt(r.value); } `;
  };
  const lastLogIs = function (want) {
    return R`return logs[logs.length - 1] === ` + JSON.stringify(want) + R` || "The last line printed is: " + JSON.stringify(logs[logs.length - 1]);`;
  };
  const RELOAD = R`{ const r = reload(); if (r.error) return "After a reload: " + r.error.name + ": " + r.error.message; } `;
  const SLEEP = function (ms) { return R`await new Promise(r => setTimeout(r, ` + ms + R`)); `; };
  // Type into the add form and submit it.
  const submit = function (text) {
    return R`{ const input = document.querySelector("#new-item"); const form = document.querySelector("#add-form"); input.value = ` + JSON.stringify(text) + R`; const r = submitForm(form); if (r.error) return r.error.name + ": " + r.error.message; if (!r.prevented) return "The form would reload the page. Call event.preventDefault() in the submit listener."; } `;
  };
  const fileBlock = function (name, code) {
    return ["**" + name + "**", "```"].concat(code.split("\n"), ["```"]);
  };

  /* ===================================================================== 9.1 */
  const PLAN_STATE = [
    'const state = {',
    '  groceries: ["milk", "eggs", "bread"],',
    '  pantry: ["eggs", "rice"],',
    '  chores: {',
    '    Zoe: [{ text: "make bed", done: true }, { text: "pack bag", done: false }],',
    '    Evan: [{ text: "make bed", done: false }, { text: "feed Yoshi", done: false }]',
    '  },',
    '  dinner: "tacos"',
    '};'
  ];
  const planBug = function (stateLine, body) {
    return L.apply(null, [
      'const state = {',
      '  groceries: ["milk", "eggs"],',
      '  pantry: ["eggs"]' + stateLine,
      '};',
      '',
      'function addGrocery(name) {',
      '  state.groceries.push(name);',
      '}',
      ''
    ].concat(body, [
      '',
      'addGrocery("bread");',
      'console.log(summary());'
    ]));
  };
  const choresCode = function (lines) {
    return L.apply(null, [
      'const state = {',
      '  chores: {',
      '    Zoe: [{ text: "make bed", done: true }, { text: "pack bag", done: false }],',
      '    Evan: [{ text: "make bed", done: false }, { text: "feed Yoshi", done: false }]',
      '  }',
      '};',
      ''
    ].concat(lines, [
      '',
      '// Leave this line as it is',
      'console.log(choresLeft("Zoe"), choresLeft("Evan"));'
    ]));
  };

  add({
    id: "9.1",
    title: "Plan mini HQ",
    building: "Before any code: the plan for mini HQ. One state object, the values worked out from it, and the actions that change it.",
    idea: {
      text: L(
        "The capstone is **mini HQ**: groceries with a pantry check, the kids' chore lists, tonight's dinner, a bedtime timer, and all of it saved. You know every part. This unit puts them together.",
        "",
        "A plan for a page like this has six parts. Write them down before asking AI for anything: the plan is what you check its code against.",
        "",
        "1. **State**: the facts the page has to remember. One object.",
        "2. **Derived values**: what can be worked out from the state. Functions, never stored.",
        "3. **Actions**: the few functions that change the state. `addGrocery`, `toggleChore`.",
        "4. **Render**: draws the page from the state.",
        "5. **Events**: each one calls an action, and the action ends with a render.",
        "6. **Saving**: where the state is written, and where it is read back.",
        "",
        "Parts 1 and 2 need no page at all. Here they are for mini HQ."
      ),
      example: L.apply(null, PLAN_STATE.concat([
        '',
        '// Derived: worked out from the state when asked for',
        'function toBuy() {',
        '  return state.groceries.filter((name) => !state.pantry.includes(name));',
        '}',
        '',
        'function choresLeft(kid) {',
        '  return state.chores[kid].filter((chore) => !chore.done).length;',
        '}',
        '',
        'console.log("To buy:", toBuy());',
        'console.log("Zoe has", choresLeft("Zoe"), "left");',
        'console.log("Kids:", Object.keys(state.chores));'
      ])),
      after: L(
        "- `Object.keys(state.chores)` gives the property names of an object as a list: the kids. A new kid in the state shows up everywhere with no other change.",
        "- The state holds only what can't be worked out: no `toBuyCount`, no `allDone`.",
        "- Every list of things is a list in the state. Every *how many* and *which ones* is a function.",
        "",
        "A test for a state shape: can you answer each question the page asks from this one object? *What is left to buy? Is Evan done? What is for dinner?* If yes, the shape is good enough to start."
      )
    },
    tryIt: {
      prompt: L(
        "- Run it. Then add `\"soap\"` to the groceries and run again.",
        "- Add a kid: `Yoshi: [{ text: \"nap\", done: true }]`. What does the last line print?",
        "- The page will get a bedtime timer. What would you add to the state for it: the seconds left, the timer id, or both? (Lesson 9.4 answers it.)"
      )
    },
    bug: {
      story: L(
        "Claude planned a `toBuyCount` in the state. After bread is added, the summary still says `To buy: 1`.",
        "",
        "It should say `To buy: 2`, and it should stay right when the pantry changes too."
      ),
      code: planBug(',\n  toBuyCount: 1', ['function summary() {', '  return `To buy: ${state.toBuyCount}`;', '}']),
      tests: [
        NO_ERRORS,
        { name: "Prints To buy: 2", check: lastLogIs("To buy: 2") },
        { name: "Right after another item is added", check: R`addGrocery("soap"); ` + callIs("summary()", "To buy: 3") + R`return true;` },
        { name: "Right after the pantry changes", check: R`state.pantry.push("soap"); ` + callIs("summary()", "To buy: 2") + R`return true;` }
      ],
      hints: [
        "`toBuyCount` was right once, when it was typed. Nothing updates it. Could it be worked out from `groceries` and `pantry` each time it is needed?",
        "Take `toBuyCount` out of the state. Add `function toBuy() { return state.groceries.filter((name) => !state.pantry.includes(name)); }` and use `toBuy().length` in `summary`."
      ],
      fix: planBug('', [
        'function toBuy() {',
        '  return state.groceries.filter((name) => !state.pantry.includes(name));',
        '}',
        '',
        'function summary() {',
        '  return `To buy: ${toBuy().length}`;',
        '}'
      ]),
      explain: "A stored count is a second copy of a fact, and copies drift apart. Adding `state.toBuyCount++` to `addGrocery` would have fixed the first check and broken at the next action that forgot to do the same. That is why the plan has a *derived values* part: catch these in the plan, where the fix costs nothing. In a state shape from AI, look for any property that could be computed from the others."
    },
    write: {
      task: L(
        "Write the derived value for the chore lists: `choresLeft(kid)`.",
        "",
        "- It returns how many of that kid's chores are **not** done.",
        "- For a name that is not in `state.chores`, it returns `0`.",
        "",
        "It reads `state` each time it is called. Leave the last line as it is."
      ),
      starter: choresCode(['// Write choresLeft(kid) here', '']),
      tests: [
        NO_ERRORS,
        { name: "Prints 1 2", check: lastLogIs("1 2") },
        { name: "Follows the state", check: R`state.chores.Zoe[0].done = false; state.chores.Evan[1].done = true; ` + callIs('choresLeft("Zoe")', 2) + callIs('choresLeft("Evan")', 1) + R`return true;` },
        { name: "An unknown name gives 0", check: callIs('choresLeft("Yoshi")', 0) + R`return true;` }
      ],
      hints: [
        "Get the kid's list first: `const chores = state.chores[kid];`. For an unknown name that is `undefined`: return `0` before using it.",
        "`return chores.filter((chore) => !chore.done).length;`"
      ],
      solution: choresCode([
        'function choresLeft(kid) {',
        '  const chores = state.chores[kid];',
        '  if (!chores) {',
        '    return 0;',
        '  }',
        '  return chores.filter((chore) => !chore.done).length;',
        '}'
      ]),
      wrong: [
        { label: "counts the done ones", code: choresCode(['function choresLeft(kid) {', '  const chores = state.chores[kid];', '  if (!chores) return 0;', '  return chores.filter((chore) => chore.done).length;', '}']) },
        { label: "crashes for an unknown name", code: choresCode(['function choresLeft(kid) {', '  return state.chores[kid].filter((chore) => !chore.done).length;', '}']) },
        { label: "answers typed in by hand", code: choresCode(['function choresLeft(kid) {', '  if (kid === "Zoe") return 1;', '  if (kid === "Evan") return 2;', '  return 0;', '}']) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const state = { groceries: ["milk", "eggs"], count: 2 };', 'state.groceries.push("bread");', 'console.log(state.count, state.groceries.length);'),
        options: ["2 3", "3 3", "2 2", "3 2"], answer: 0,
        explain: "Nothing updates `count` when the list grows. A stored count is only as fresh as the last line that remembered to change it."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const state = {', '  chores: {', '    Zoe: [{ done: true }, { done: false }],', '    Evan: [{ done: false }]', '  }', '};', '', 'let left = 0;', 'for (const kid of Object.keys(state.chores)) {', '  left = left + state.chores[kid].filter((chore) => !chore.done).length;', '}', 'console.log(left);'),
        options: ["2", "1", "3", "Zoe,Evan"], answer: 0,
        explain: "`Object.keys` gives `Zoe` and `Evan`. Zoe has one chore left and Evan has one: 2."
      },
      {
        q: "Which of these belongs **in** the state of mini HQ?",
        options: ["The list of groceries", "How many groceries there are", "Whether all chores are done", "The text of the count label"], answer: 0,
        explain: "The list can't be worked out from anything else. The other three can all be computed from the state when needed."
      },
      {
        q: "A click on a chore should cross it out. In which order do things happen?",
        options: ["Event, then an action changes the state, then render draws it", "Event, then the handler changes the page, then the state is read back from the page", "Render, then event, then the state", "The event changes the page, and the state is not needed"], answer: 0,
        explain: "One direction, every time: the event calls an action, the action changes the state, render draws the state."
      }
    ],
    keyIdeas: [
      "Plan six parts: state, derived values, actions, render, events, saving.",
      "The state holds only what can't be worked out. Counts and filters are functions.",
      "The plan is what you check AI's code against."
    ]
  });

  /* ===================================================================== 9.2 */
  const HTML_GROCERIES = L(
    '<h2>Groceries</h2>',
    '<form id="add-form">',
    '  <input id="new-item" placeholder="Add an item">',
    '  <button>Add</button>',
    '</form>',
    '<p id="to-buy" class="msg"></p>',
    '<ul id="list" class="list"></ul>'
  );
  const ADD_OK = [
    'function addGrocery(text) {',
    '  const name = text.trim().toLowerCase();',
    '  if (name === "" || state.groceries.includes(name)) {',
    '    return;',
    '  }',
    '  state.groceries.push(name);',
    '  render();',
    '}'
  ];
  const SUBMIT_OK = [
    'document.querySelector("#add-form").addEventListener("submit", (event) => {',
    '  event.preventDefault();',
    '  const input = document.querySelector("#new-item");',
    '  addGrocery(input.value);',
    '  input.value = "";',
    '});'
  ];
  // The grocery part of mini HQ. opts: save (bool), add (lines), submit (lines),
  // splice (text), removeSaves (bool).
  const groceryApp = function (opts) {
    opts = opts || {};
    const saveLine = opts.save ? ['  save();'] : [];
    const head = opts.save ? [
      'const KEY = "hq-groceries";',
      '',
      'function load() {',
      '  const saved = localStorage.getItem(KEY);',
      '  if (saved === null) {',
      '    return { groceries: ["milk", "eggs", "bread"], pantry: ["eggs", "rice"] };',
      '  }',
      '  return JSON.parse(saved);',
      '}',
      '',
      'function save() {',
      '  localStorage.setItem(KEY, JSON.stringify(state));',
      '}',
      '',
      'const state = load();'
    ] : [
      'const state = {',
      '  groceries: ["milk", "eggs", "bread"],',
      '  pantry: ["eggs", "rice"]',
      '};'
    ];
    const addLines = opts.add || (opts.save ? ADD_OK.slice(0, 6).concat(saveLine, ADD_OK.slice(6)) : ADD_OK);
    return L.apply(null, head.concat([
      '',
      'function toBuy() {',
      '  return state.groceries.filter((name) => !state.pantry.includes(name));',
      '}',
      ''
    ], addLines, [
      '',
      'function removeGrocery(index) {',
      '  state.groceries.splice(' + (opts.splice || 'index, 1') + ');'
    ], opts.removeSaves === false ? [] : saveLine, [
      '  render();',
      '}',
      '',
      'function render() {',
      '  document.querySelector("#to-buy").textContent = `To buy: ${toBuy().length}`;',
      '  const list = document.querySelector("#list");',
      '  list.innerHTML = "";',
      '  state.groceries.forEach((name, index) => {',
      '    const li = document.createElement("li");',
      '    const label = document.createElement("span");',
      '    label.className = "name";',
      '    label.textContent = name;',
      '    if (state.pantry.includes(name)) {',
      '      label.classList.add("done");        // already in the pantry: crossed out',
      '    }',
      '    const button = document.createElement("button");',
      '    button.className = "remove";',
      '    button.textContent = "x";',
      '    button.dataset.index = index;',
      '    li.append(label, button);',
      '    list.append(li);',
      '  });',
      '}',
      ''
    ], opts.submit || SUBMIT_OK, [
      '',
      'document.querySelector("#list").addEventListener("click", (event) => {',
      '  if (event.target.matches(".remove")) {',
      '    removeGrocery(Number(event.target.dataset.index));',
      '  }',
      '});',
      '',
      'render();'
    ]));
  };
  const START_92 = textsAre("#list .name", ["milk", "eggs", "bread"], "At the start the list shows") + textIs("#to-buy", "To buy: 2", "At the start the count says");

  add({
    id: "9.2",
    title: "Build: lists and pantry",
    building: "The first part of mini HQ: a grocery list you can add to and remove from, checked against the pantry.",
    idea: {
      text: L(
        "The first build. Read the example with the plan from 9.1 next to it and find each part:",
        "",
        "- **State**: `groceries` and `pantry`.",
        "- **Derived**: `toBuy()`.",
        "- **Actions**: `addGrocery` and `removeGrocery`. Each ends with `render()`.",
        "- **Render**: clears the list and builds it again from the state.",
        "- **Events**: one `submit` listener on the form, one `click` listener on the whole list.",
        "",
        "Read the page's HTML too. In Try it you can type an item in the preview, and remove one."
      ),
      html: HTML_GROCERIES,
      example: groceryApp(),
      after: L(
        "Things worth a second look:",
        "",
        "- `addGrocery` cleans its input **before** it touches the state: trim, lowercase, no empty names, no doubles. Input is cleaned at the door, in the action.",
        "- Each remove button carries its position in `data-index`. `dataset` values are always **strings**, so the handler converts with `Number(...)`.",
        "- The click listener is on the `<ul>`, not on the buttons. Render makes new buttons every time, and the one listener keeps working for all of them. This is [[event delegation]].",
        "- The handlers hold no logic. They read the event and call an action.",
        "",
        "This shape is what you ask AI for, and what you check for when the code comes back."
      )
    },
    tryIt: {
      prompt: L(
        "- Add `rice`. It is crossed out, and the count stays the same. Why?",
        "- Add `MILK`, then try to add nothing. What happens, and which lines decide that?",
        "- Take out the `event.preventDefault();` line, run, and add an item. What do you see?"
      )
    },
    bug: {
      story: L(
        "Claude's version of the list. Click the **x** next to milk: the whole list is gone.",
        "",
        "One click should remove one item. After removing milk, the list should show eggs and bread, and the count `To buy: 1`."
      ),
      html: HTML_GROCERIES,
      code: groceryApp({ splice: 'index' }),
      tests: [
        NO_ERRORS,
        { name: "Starts with milk, eggs, bread", check: START_92 + R`return true;` },
        { name: "The x next to milk removes only milk", check: click("#list li:nth-child(1) .remove") + textsAre("#list .name", ["eggs", "bread"], "After removing milk the list shows") + textIs("#to-buy", "To buy: 1", "The count says") + R`return true;` },
        { name: "The x next to bread removes only bread", check: click("#list li:nth-child(2) .remove") + textsAre("#list .name", ["eggs"], "After removing bread the list shows") + R`return true;` }
      ],
      hints: [
        "The click arrives and the index is right. Look at the action it calls: `removeGrocery`. What does `splice` do when it gets only one argument?",
        "`splice(index)` removes everything from `index` to the end. Say how many: `state.groceries.splice(index, 1);`"
      ],
      fix: groceryApp(),
      explain: "`splice(index)` and `splice(index, 1)` differ by two characters, and both run without a complaint. The first removes from that position to the end of the list. This bug hides when you test with the **last** item: removing the last one looks right either way. When you check a remove feature, remove the first item of several."
    },
    write: {
      task: L(
        "The list is there, and removing works. Write the adding.",
        "",
        "**`addGrocery(text)`**",
        "- Cleans the text: no spaces around it, all lowercase.",
        "- Does nothing for an empty name, or for a name that is already on the list.",
        "- Otherwise adds the name to `state.groceries` and renders.",
        "",
        "**A `submit` listener on `#add-form`**",
        "- Stops the form from reloading the page.",
        "- Calls `addGrocery` with what is in `#new-item`, then empties the input."
      ),
      html: HTML_GROCERIES,
      starter: groceryApp({ add: ['// Write addGrocery(text) here', ''], submit: ['// Add the submit listener for #add-form here', ''] }),
      tests: [
        NO_ERRORS,
        { name: "Starts with milk, eggs, bread", check: START_92 + R`return true;` },
        { name: "Typing \"  Soap \" and pressing Add puts soap on the list", check: submit("  Soap ") + textsAre("#list .name", ["milk", "eggs", "bread", "soap"], "After adding Soap the list shows") + textIs("#to-buy", "To buy: 3", "The count says") + R`return true;` },
        { name: "The input is empty afterwards", check: R`const v = document.querySelector("#new-item").value; return v === "" || "The input still holds: " + JSON.stringify(v);` },
        { name: "Empty names and doubles are ignored", check: submit("   ") + submit("MILK") + submit("soap") + textsAre("#list .name", ["milk", "eggs", "bread", "soap"], "After adding nothing, MILK and soap again, the list shows") + R`return true;` }
      ],
      hints: [
        "`const name = text.trim().toLowerCase();`. Then one test covers both reasons to stop: `if (name === \"\" || state.groceries.includes(name)) return;`",
        L("The listener:", "```", 'document.querySelector("#add-form").addEventListener("submit", (event) => {', '  event.preventDefault();', '  const input = document.querySelector("#new-item");', '  addGrocery(input.value);', '  input.value = "";', '});', "```")
      ],
      solution: groceryApp(),
      wrong: [
        { label: "no cleaning of the text", code: groceryApp({ add: ['function addGrocery(text) {', '  if (text === "" || state.groceries.includes(text)) return;', '  state.groceries.push(text);', '  render();', '}'] }) },
        { label: "no check for doubles", code: groceryApp({ add: ['function addGrocery(text) {', '  const name = text.trim().toLowerCase();', '  if (name === "") return;', '  state.groceries.push(name);', '  render();', '}'] }) },
        { label: "no preventDefault", code: groceryApp({ submit: ['document.querySelector("#add-form").addEventListener("submit", (event) => {', '  const input = document.querySelector("#new-item");', '  addGrocery(input.value);', '  input.value = "";', '});'] }) },
        { label: "input is not emptied", code: groceryApp({ submit: ['document.querySelector("#add-form").addEventListener("submit", (event) => {', '  event.preventDefault();', '  addGrocery(document.querySelector("#new-item").value);', '});'] }) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const list = ["milk", "eggs", "bread", "rice"];', 'list.splice(1);', 'console.log(list.length);'),
        options: ["1", "3", "4", "0"], answer: 0,
        explain: "With one argument, `splice` removes from that position to the end. Only `milk` is left."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const typed = " Milk ";', 'console.log(typed.trim().toLowerCase() === "milk", ["milk"].includes(typed));'),
        options: ["true false", "true true", "false false", "false true"], answer: 0,
        explain: "Cleaned, the text equals `milk`. Raw, with its spaces and capital, it is a different string, so `includes` says no and a double would get on the list."
      },
      {
        q: "Render builds new remove buttons on every change. Why does one listener on the `<ul>` keep working?",
        options: ["Clicks on the buttons travel up to the list, which is never replaced", "Render copies the listener to each new button", "Buttons remember their listeners by class name", "It only works for the first render"], answer: 0,
        explain: "Events bubble up from the button to its parents. The `<ul>` itself stays on the page: only its contents are rebuilt."
      },
      {
        q: "Where does the cleaning of typed text (trim, lowercase, no doubles) belong?",
        options: ["In the action, `addGrocery`", "In the submit listener", "In `render`", "In the HTML"], answer: 0,
        explain: "The action is the only door into the state. Cleaning there covers every caller: the form today, and a button or a server answer tomorrow."
      }
    ],
    keyIdeas: [
      "Actions clean their input, change the state and end with a render.",
      "One listener on the list handles every button render makes.",
      "Test a remove feature on the first item of several, never the last."
    ]
  });

  /* ===================================================================== 9.3 */
  const HTML_CHORES = L(
    '<h2>Chores</h2>',
    '<p id="banner" class="msg"></p>',
    '<div id="kids"></div>',
    '<button id="reset">New day</button>',
    '<h2>Dinner</h2>',
    '<p id="menu" class="msg"></p>',
    '<select id="dinner">',
    '  <option>tacos</option>',
    '  <option>pasta</option>',
    '  <option>soup</option>',
    '</select>'
  );
  // opts: kidArg (text), banner (bool), extra (lines after setDinner), resetEvent (lines)
  const choreApp = function (opts) {
    opts = opts || {};
    return L.apply(null, [
      'const state = {',
      '  chores: {',
      '    Zoe: [{ text: "make bed", done: true }, { text: "pack bag", done: false }],',
      '    Evan: [{ text: "make bed", done: false }, { text: "feed Yoshi", done: false }]',
      '  },',
      '  dinner: "tacos"',
      '};',
      '',
      'function toggleChore(kid, index) {',
      '  const chore = state.chores[kid][index];',
      '  chore.done = !chore.done;',
      '  render();',
      '}',
      '',
      'function setDinner(dish) {',
      '  state.dinner = dish;',
      '  render();',
      '}'
    ].concat(opts.extra || [], [
      '',
      'function render() {',
      '  document.querySelector("#menu").textContent = `Tonight: ${state.dinner}`;'
    ], opts.banner ? ['  document.querySelector("#banner").textContent = allDone() ? "Everyone is done!" : "";'] : [], [
      '  const box = document.querySelector("#kids");',
      '  box.innerHTML = "";',
      '  for (const kid of Object.keys(state.chores)) {',
      '    const chores = state.chores[kid];',
      '    const doneCount = chores.filter((chore) => chore.done).length;',
      '    const title = document.createElement("h3");',
      '    title.textContent = `${kid}: ${doneCount} of ${chores.length} done`;',
      '    const list = document.createElement("ul");',
      '    list.className = "list";',
      '    chores.forEach((chore, index) => {',
      '      const li = document.createElement("li");',
      '      li.textContent = chore.text;',
      '      li.dataset.kid = kid;',
      '      li.dataset.index = index;',
      '      if (chore.done) {',
      '        li.classList.add("done");',
      '      }',
      '      list.append(li);',
      '    });',
      '    box.append(title, list);',
      '  }',
      '}',
      '',
      'document.querySelector("#kids").addEventListener("click", (event) => {',
      '  const li = event.target.closest("li");',
      '  if (!li) {',
      '    return;',
      '  }',
      '  toggleChore(' + (opts.kidArg || 'li.dataset.kid') + ', Number(li.dataset.index));',
      '});',
      '',
      'document.querySelector("#dinner").addEventListener("change", (event) => {',
      '  setDinner(event.target.value);',
      '});'
    ], opts.resetEvent || [], [
      '',
      'render();'
    ]));
  };
  const ALL_DONE_OK = [
    '',
    'function allDone() {',
    '  for (const kid of Object.keys(state.chores)) {',
    '    if (!state.chores[kid].every((chore) => chore.done)) {',
    '      return false;',
    '    }',
    '  }',
    '  return true;',
    '}'
  ];
  const RESET_OK = [
    '',
    'function resetChores() {',
    '  for (const kid of Object.keys(state.chores)) {',
    '    for (const chore of state.chores[kid]) {',
    '      chore.done = false;',
    '    }',
    '  }',
    '  render();',
    '}'
  ];
  const RESET_EVENT = ['', 'document.querySelector("#reset").addEventListener("click", resetChores);'];
  const SET_ALL_DONE = R`for (const k of Object.keys(state.chores)) { for (const c of state.chores[k]) { c.done = true; } } { const e = tryEvent(() => render()); if (e) return e.name + ": " + e.message; } `;

  add({
    id: "9.3",
    title: "Build: checklists and menu",
    building: "The second part of mini HQ: a chore list per kid that you can tick off, and tonight's dinner.",
    idea: {
      text: L(
        "The same six parts, with a state that is nested one level deeper: `state.chores` is an object with one list per kid.",
        "",
        "- **Actions**: `toggleChore(kid, index)` needs two facts to find one chore: whose list, and which position. `setDinner(dish)`.",
        "- **Render**: one loop over the kids, and inside it a loop over that kid's chores.",
        "- **Events**: each `<li>` carries both facts, in `data-kid` and `data-index`. The click handler reads them back.",
        "",
        "In Try it you can click chores in the preview, and pick another dinner."
      ),
      html: HTML_CHORES,
      example: choreApp(),
      after: L(
        "- `event.target.closest(\"li\")` finds the chore that was clicked, also when the click landed on something inside it. A click between the chores finds no `<li>`, and the handler stops.",
        "- A `<select>` fires a `change` event, and its `value` is the text of the chosen option.",
        "- The title `Zoe: 1 of 2 done` is derived, inside render. No count is stored.",
        "- `chore.done = !chore.done` flips a boolean. A click ticks, the next click unticks.",
        "",
        "The data attributes are the link between the page and the state. What render writes into them has to be exactly what the handler needs to find the right thing."
      )
    },
    tryIt: {
      prompt: L(
        "- Tick all of Evan's chores. Then untick one.",
        "- Add a kid to the state: `Yoshi: [{ text: \"nap\", done: false }]`. Run. What else had to change?",
        "- In the handler, print `li.dataset` with `console.log` and click a chore. What type are the two values?"
      )
    },
    bug: {
      story: L(
        "Claude's checklists. Click Evan's **feed Yoshi**: Zoe's *pack bag* gets ticked.",
        "",
        "A click should tick the chore that was clicked, for the kid it belongs to."
      ),
      html: HTML_CHORES,
      code: choreApp({ kidArg: '"Zoe"' }),
      tests: [
        NO_ERRORS,
        { name: "Starts with Zoe: 1 of 2 done and Evan: 0 of 2 done", check: textsAre("#kids h3", ["Zoe: 1 of 2 done", "Evan: 0 of 2 done"], "At the start the titles say") + R`return true;` },
        { name: "A click on Evan's feed Yoshi ticks Evan's chore", check: click('#kids [data-kid="Evan"][data-index="1"]') + textsAre("#kids h3", ["Zoe: 1 of 2 done", "Evan: 1 of 2 done"], "After the click the titles say") + R`const li = document.querySelector('#kids [data-kid="Evan"][data-index="1"]'); return li.classList.contains("done") || "Evan's feed Yoshi is not crossed out";` },
        { name: "Zoe's chores still work", check: click('#kids [data-kid="Zoe"][data-index="0"]') + textsAre("#kids h3", ["Zoe: 0 of 2 done", "Evan: 1 of 2 done"], "After unticking Zoe's make bed the titles say") + R`return true;` }
      ],
      hints: [
        "Render writes two facts on each chore: `data-kid` and `data-index`. Does the click handler read both?",
        "The handler passes `\"Zoe\"` for every click. Pass the kid from the element: `toggleChore(li.dataset.kid, Number(li.dataset.index));`"
      ],
      fix: choreApp(),
      explain: "A name typed in by hand where a value should have been read. It worked in every test with Zoe, and Zoe is the first kid, so that is who gets tested. Hardcoded values left over from a first try are common in AI code. When a feature has several of something (kids, lists, tabs), test the **second** one."
    },
    write: {
      task: L(
        "Two things are missing: the banner, and the **New day** button. Render already calls `allDone()`, so the page crashes until you write it.",
        "",
        "**`allDone()`**: returns `true` when every chore of every kid is done. Otherwise `false`.",
        "",
        "**`resetChores()`**: sets every chore of every kid to not done, then renders.",
        "",
        "**A click on `#reset`** calls `resetChores`.",
        "",
        "Both functions must work for any kids in `state.chores`, not only Zoe and Evan."
      ),
      html: HTML_CHORES,
      starter: choreApp({ banner: true, extra: ['', '// Write allDone() and resetChores() here', ''], resetEvent: ['', '// Add the click listener for #reset here'] }),
      tests: [
        NO_ERRORS,
        { name: "Not all done at the start: no banner", check: callIs("allDone()", false) + textIs("#banner", "", "At the start the banner says") + R`return true;` },
        { name: "With every chore done, the banner says Everyone is done!", check: SET_ALL_DONE + callIs("allDone()", true) + textIs("#banner", "Everyone is done!", "With all chores done the banner says") + R`return true;` },
        { name: "A new kid with an open chore counts too", check: R`state.chores.Yoshi = [{ text: "nap", done: false }]; const r = captureLogs(() => allDone()); delete state.chores.Yoshi; if (r.error) return r.error.name + ": " + r.error.message; return r.value === false || "With Yoshi's nap not done, allDone() returned " + fmt(r.value);` },
        { name: "New day unticks everything", check: SET_ALL_DONE + click("#reset") + textsAre("#kids h3", ["Zoe: 0 of 2 done", "Evan: 0 of 2 done"], "After New day the titles say") + textIs("#banner", "", "After New day the banner says") + R`return document.querySelectorAll("#kids li").length === 4 || "After New day there are " + document.querySelectorAll("#kids li").length + " chores on the page";` }
      ],
      hints: [
        "Both are a loop over the kids: `for (const kid of Object.keys(state.chores))`. Inside it, `state.chores[kid]` is that kid's list.",
        "`allDone`: inside the loop, `if (!state.chores[kid].every((chore) => chore.done)) return false;`, and `return true;` after the loop. `resetChores`: a second loop over the list, `chore.done = false;`, and `render();` at the end."
      ],
      solution: choreApp({ banner: true, extra: ALL_DONE_OK.concat(RESET_OK), resetEvent: RESET_EVENT }),
      wrong: [
        { label: "allDone looks at Zoe and Evan by name", code: choreApp({ banner: true, extra: ['', 'function allDone() {', '  return state.chores.Zoe.every((chore) => chore.done) && state.chores.Evan.every((chore) => chore.done);', '}'].concat(RESET_OK), resetEvent: RESET_EVENT }) },
        { label: "allDone is true when any chore is done", code: choreApp({ banner: true, extra: ['', 'function allDone() {', '  for (const kid of Object.keys(state.chores)) {', '    if (state.chores[kid].some((chore) => chore.done)) return true;', '  }', '  return false;', '}'].concat(RESET_OK), resetEvent: RESET_EVENT }) },
        { label: "reset forgets to render", code: choreApp({ banner: true, extra: ALL_DONE_OK.concat(['', 'function resetChores() {', '  for (const kid of Object.keys(state.chores)) {', '    for (const chore of state.chores[kid]) {', '      chore.done = false;', '    }', '  }', '}']), resetEvent: RESET_EVENT }) },
        { label: "reset empties the lists", code: choreApp({ banner: true, extra: ALL_DONE_OK.concat(['', 'function resetChores() {', '  for (const kid of Object.keys(state.chores)) {', '    state.chores[kid] = [];', '  }', '  render();', '}']), resetEvent: RESET_EVENT }) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const none = [];', 'const some = [{ done: true }, { done: false }];', 'console.log(none.every((c) => c.done), some.every((c) => c.done), some.some((c) => c.done));'),
        options: ["true false true", "false false true", "true true true", "false false false"], answer: 0,
        explain: "`every` on an empty list is `true`: no item fails the test. A kid with no chores counts as done. Whether that is what you want is a decision for the plan."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const chore = { done: false };', 'chore.done = !chore.done;', 'chore.done = !chore.done;', 'chore.done = !chore.done;', 'console.log(chore.done);'),
        options: ["true", "false", "undefined", "!false"], answer: 0,
        explain: "Each line flips the value. Three flips from `false`: true, false, true."
      },
      {
        q: "Render puts `data-kid` and `data-index` on every chore. What are they for?",
        options: ["They tell the click handler which chore in the state this element stands for", "They style the chore", "They save the chore to localStorage", "They are the state"], answer: 0,
        explain: "The state stays in JavaScript. The attributes are only an address: enough for the handler to find the right chore in the state."
      },
      {
        q: "A feature works for the first kid. What do you test before you accept it?",
        options: ["The same thing for the second kid", "The first kid again", "The page in another color", "Nothing more"], answer: 0,
        explain: "Hardcoded names and index `0` pass every test with the first one. The second one finds them."
      }
    ],
    keyIdeas: [
      "A nested state needs a full address: which kid, and which chore.",
      "Data attributes carry that address from render to the click handler.",
      "Test the second of anything. Write loops over the state, not over names you typed."
    ]
  });

  /* ===================================================================== 9.4 */
  const HTML_TIMER = L(
    '<h2>Bedtime timer</h2>',
    '<p id="left" class="msg"></p>',
    '<button id="start">Start</button>',
    '<button id="stop">Stop</button>'
  );
  const timerApp = function (lines) {
    return L.apply(null, [
      'const state = { secondsLeft: 5 };',
      'let timerId = null;                 // null means: not running',
      '',
      'function render() {',
      '  const text = state.secondsLeft > 0 ? `${state.secondsLeft} s to bedtime` : "Bedtime!";',
      '  document.querySelector("#left").textContent = text;',
      '}',
      ''
    ].concat(lines, [
      '',
      'document.querySelector("#start").addEventListener("click", () => start());',
      'document.querySelector("#stop").addEventListener("click", () => stop());',
      '',
      'render();'
    ]));
  };
  const TICK_OK = ['function tick() {', '  state.secondsLeft = state.secondsLeft - 1;', '  if (state.secondsLeft === 0) {', '    stop();', '  }', '  render();', '}'];
  const START_OK = ['function start() {', '  if (timerId !== null || state.secondsLeft === 0) {', '    return;', '  }', '  timerId = setInterval(tick, 1000);', '}'];
  const STOP_OK = ['function stop() {', '  clearInterval(timerId);', '  timerId = null;', '}'];

  add({
    id: "9.4",
    title: "Build: timers and saving",
    building: "Mini HQ remembers its lists after a reload, and gets a bedtime timer that can't be started twice.",
    idea: {
      text: L(
        "The last two parts of the plan: saving, and time.",
        "",
        "**Saving** (Unit 5). Three rules:",
        "- `load()` runs once, at the start. Nothing saved yet? It returns the starting state.",
        "- `save()` writes the whole state as JSON. It is called by **every action** that changes the state.",
        "- Only facts are saved. No derived values, and no timer ids.",
        "",
        "**Time** (Unit 6). Three rules:",
        "- One interval at most. Its id is kept in a variable, and `null` means *not running*.",
        "- `start` does nothing when the timer already runs.",
        "- The tick is an action like any other: change the state, render.",
        "",
        "The example is the grocery list from 9.2, with saving. In Try it, add an item and press Run again: it is still there."
      ),
      html: HTML_GROCERIES,
      example: groceryApp({ save: true }),
      after: L(
        "- The state is no longer written out at the top. It comes from `load()`, which decides between saved and starting state.",
        "- `save()` sits in the actions, right before `render()`. Handlers and render know nothing about storage.",
        "- A reload ends every timer. A timer id from before a reload is worth nothing afterwards, which is one more reason it stays out of the saved state.",
        "- **Reset** in this course's editor empties the stand-in storage. In a real browser: DevTools, Application, Local Storage.",
        "",
        "To check a save feature: change something, reload, look. Then do it once more for **each** action."
      )
    },
    tryIt: {
      prompt: L(
        "- Add `soap`, remove `milk`, press **Run** again. Both changes are still there.",
        "- Press **Reset**, then Run. Back to the starting list. Why?",
        "- Change the key to `\"hq-groceries-2\"` and run. What list do you get, and what happened to the old data?"
      )
    },
    bug: {
      story: L(
        "Claude added saving. Adding an item survives a reload. Remove milk and reload: milk is back.",
        "",
        "Every change to the list should still be there after a reload."
      ),
      html: HTML_GROCERIES,
      code: groceryApp({ save: true, removeSaves: false }),
      tests: [
        NO_ERRORS,
        { name: "A first visit shows milk, eggs, bread", check: START_92 + R`return true;` },
        { name: "A removed item stays removed after a reload", check: click("#list li:nth-child(1) .remove") + textsAre("#list .name", ["eggs", "bread"], "After removing milk the list shows") + RELOAD + textsAre("#list .name", ["eggs", "bread"], "After a reload the list shows") + R`return true;` },
        { name: "An added item is still there after a reload", check: submit("soap") + RELOAD + textsAre("#list .name", ["eggs", "bread", "soap"], "After adding soap and a reload the list shows") + R`return true;` }
      ],
      hints: [
        "Two actions change the list. Compare them line by line: what does `addGrocery` do that `removeGrocery` does not?",
        "`removeGrocery` never calls `save()`. Add it after the `splice` line."
      ],
      fix: groceryApp({ save: true }),
      explain: "Saving was added to one action and forgotten in the other. The feature was checked with the action that was just written, and it passed. With saving, *it works* has to be shown for every action. Many projects avoid this by giving all actions one shared last step, a function that saves and then renders, so a new action can't forget half of it."
    },
    write: {
      task: L(
        "The bedtime timer. The state, `render` and the two listeners are there. Write three functions.",
        "",
        "**`tick()`**: one second has passed. Lower `state.secondsLeft` by 1. At `0`, call `stop()`. Then render.",
        "",
        "**`start()`**: start an interval that calls `tick` every 1000 ms, and keep its id in `timerId`. Do nothing if the timer already runs, or if no seconds are left.",
        "",
        "**`stop()`**: stop the interval and set `timerId` back to `null`."
      ),
      html: HTML_TIMER,
      speed: 20,
      starter: timerApp(['// Write tick(), start() and stop() here', '']),
      tests: [
        NO_ERRORS,
        { name: "Starts at 5 s to bedtime, and one tick makes it 4", check: textIs("#left", "5 s to bedtime", "At the start it says") + R`{ const e = tryEvent(() => tick()); if (e) return e.name + ": " + e.message; } ` + textIs("#left", "4 s to bedtime", "After one tick it says") + R`return true;` },
        { name: "Two clicks on Start begin one interval", check: R`let n = 0; const real = window.setInterval; window.setInterval = function () { n++; return real.apply(window, arguments); }; const e = tryEvent(() => { document.querySelector("#start").click(); document.querySelector("#start").click(); }); window.setInterval = real; tryEvent(() => document.querySelector("#stop").click()); if (e) return e.name + ": " + e.message; return n === 1 || "Two clicks on Start called setInterval " + n + " times";` },
        { name: "Stop pauses, and Start goes on from there", check: R`state.secondsLeft = 50; ` + click("#start") + SLEEP(2500) + click("#stop") + R`const paused = state.secondsLeft; if (paused >= 50) return "After Start and a wait of over 2 seconds, there are still " + paused + " seconds left"; ` + SLEEP(3000) + R`if (state.secondsLeft !== paused) return "After Stop it kept counting: from " + paused + " to " + state.secondsLeft; if (timerId !== null) return "After Stop, timerId should be null again"; ` + click("#start") + SLEEP(2500) + click("#stop") + R`return state.secondsLeft < paused || "A second Start did not go on counting";` },
        { name: "Counts down to Bedtime! and stops there", check: R`state.secondsLeft = 3; ` + click("#start") + SLEEP(8000) + textIs("#left", "Bedtime!", "After the time is up it says") + R`if (state.secondsLeft !== 0) return "It should stop at 0. secondsLeft is " + state.secondsLeft; return timerId === null || "At 0 the timer should be stopped: timerId should be null";` }
      ],
      hints: [
        "`stop` is two lines: `clearInterval(timerId);` and `timerId = null;`. `start` begins with a guard: `if (timerId !== null || state.secondsLeft === 0) return;`",
        L("The other two:", "```", "function start() {", "  if (timerId !== null || state.secondsLeft === 0) return;", "  timerId = setInterval(tick, 1000);", "}", "", "function tick() {", "  state.secondsLeft = state.secondsLeft - 1;", "  if (state.secondsLeft === 0) stop();", "  render();", "}", "```")
      ],
      solution: timerApp(TICK_OK.concat([''], START_OK, [''], STOP_OK)),
      wrong: [
        { label: "no guard: two clicks, two intervals", code: timerApp(TICK_OK.concat(['', 'function start() {', '  timerId = setInterval(tick, 1000);', '}', ''], STOP_OK)) },
        { label: "never stops at 0", code: timerApp(['function tick() {', '  state.secondsLeft = state.secondsLeft - 1;', '  render();', '}', ''].concat(START_OK, [''], STOP_OK)) },
        { label: "stop leaves the old id in timerId", code: timerApp(TICK_OK.concat([''], START_OK, ['', 'function stop() {', '  clearInterval(timerId);', '}'])) },
        { label: "tick forgets to render", code: timerApp(['function tick() {', '  state.secondsLeft = state.secondsLeft - 1;', '  if (state.secondsLeft === 0) {', '    stop();', '  }', '}', ''].concat(START_OK, [''], STOP_OK)) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const state = { groceries: ["milk"], when: new Date(0) };', 'const back = JSON.parse(JSON.stringify(state));', 'console.log(typeof back.when, back.groceries === state.groceries);'),
        options: ["string false", "object true", "object false", "string true"], answer: 0,
        explain: "JSON has no date type: a `Date` comes back as text. And everything that comes back is a new object, equal in content and not the same list."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('localStorage.setItem("n", 5);', 'const n = localStorage.getItem("n");', 'console.log(n + 1, localStorage.getItem("missing"));'),
        options: ["51 null", "6 null", "51 undefined", "6 undefined"], answer: 0,
        explain: "localStorage stores text only: `5` went in and `\"5\"` came out, and `\"5\" + 1` glues. A key that was never saved gives `null`."
      },
      {
        q: "Why does the timer id stay out of the saved state?",
        options: ["After a reload the old interval is gone, so the id points at nothing", "Numbers can't be saved as JSON", "localStorage is too small for it", "It would make the timer run twice as fast"], answer: 0,
        explain: "A reload ends every timer of the old page. Save the facts (seconds left) and start a new interval if one is needed."
      },
      {
        q: "A page has four actions and saves to localStorage. How do you check the saving?",
        options: ["Do each action, reload after each, and look", "Do one action and reload", "Read the `save` function", "Look in the console for errors"], answer: 0,
        explain: "A forgotten `save()` gives no error, and the action looks right until the next reload. Only a reload after each action shows it."
      }
    ],
    keyIdeas: [
      "`load()` once at the start. `save()` in every action that changes the state.",
      "One interval, its id in a variable, `null` when stopped. Guard `start`.",
      "Save facts only: no derived values, no timer ids."
    ]
  });

  /* ===================================================================== 9.5 */
  const STORE_JS = L(
    '// The state, and the functions that change it. Never touches the page.',
    'export const state = {',
    '  groceries: ["milk", "eggs", "bread"],',
    '  pantry: ["rice", "eggs"]',
    '};',
    '',
    'export function removeGrocery(position) {',
    '  state.groceries.splice(position, 1);',
    '}'
  );
  const VIEW_JS = L(
    '// Draws the page from the state. Never changes the state.',
    'import { state } from "./store.js";',
    '',
    'function button(className, text, position) {',
    '  const el = document.createElement("button");',
    '  el.className = className;',
    '  el.textContent = text;',
    '  el.dataset.row = position;',
    '  return el;',
    '}',
    '',
    'export function render() {',
    '  const { groceries, pantry } = state;',
    '  document.querySelector("#count").textContent =',
    '    `${groceries.length} to buy, ${pantry.length} in the pantry`;',
    '',
    '  const list = document.querySelector("#list");',
    '  list.innerHTML = "";',
    '  groceries.forEach((name, position) => {',
    '    const li = document.createElement("li");',
    '    const label = document.createElement("span");',
    '    label.className = "name";',
    '    label.textContent = name;',
    '    li.append(label, button("got", "got it", position), button("remove", "x", position));',
    '    list.append(li);',
    '  });',
    '',
    '  const shelf = document.querySelector("#pantry");',
    '  shelf.innerHTML = "";',
    '  for (const name of pantry) {',
    '    const li = document.createElement("li");',
    '    li.textContent = name;',
    '    shelf.append(li);',
    '  }',
    '}'
  );
  const FILES_95 = { "store.js": STORE_JS, "view.js": VIEW_JS };
  const HTML_95 = L(
    '<h2>Groceries</h2>',
    '<p id="count" class="msg"></p>',
    '<ul id="list" class="list"></ul>',
    '<h2>Pantry</h2>',
    '<ul id="pantry" class="list"></ul>'
  );
  // opts: attr (text), got (lines put before the listener), gotBranch (lines inside it)
  const main95 = function (opts) {
    opts = opts || {};
    const attr = opts.attr || 'row';
    return L.apply(null, [
      'import { state, removeGrocery } from "./store.js";',
      'import { render } from "./view.js";'
    ].concat(opts.got || [], [
      '',
      'document.querySelector("#list").addEventListener("click", (event) => {',
      '  const position = Number(event.target.dataset.' + attr + ');',
      '  if (event.target.matches(".remove")) {',
      '    removeGrocery(position);',
      '    render();',
      '  }'
    ], opts.gotBranch || [], [
      '});',
      '',
      'render();'
    ]));
  };
  const GOT_OK = [
    '',
    'function gotIt(position) {',
    '  const name = state.groceries[position];',
    '  state.groceries.splice(position, 1);',
    '  if (!state.pantry.includes(name)) {',
    '    state.pantry.push(name);',
    '  }',
    '}'
  ];
  const GOT_BRANCH = ['  if (event.target.matches(".got")) {', '    gotIt(position);', '    render();', '  }'];
  const START_95 = textsAre("#list .name", ["milk", "eggs", "bread"], "At the start the list shows") + textsAre("#pantry li", ["rice", "eggs"], "At the start the pantry shows");

  add({
    id: "9.5",
    title: "Read real code",
    building: "Mini HQ as a real project hands it to you: three files, written by someone else, and a change to make in one of them.",
    idea: {
      text: L.apply(null, [
        "Most of your work on a project is done in code you did not write: yesterday's AI output, a library, a colleague's file. A route through it:",
        "",
        "1. **Find the entry point**: the file the HTML loads. Here `main.js`, in the editor.",
        "2. **Read its imports.** They are the map: which files exist, and what each one offers.",
        "3. **Follow one click** all the way: listener, action, state, render, page.",
        "4. **Note the names** on the way: data attributes, ids, keys. Bugs live where two files have to agree on a name.",
        "",
        "Skip what you don't need. For a change to removing, the pantry code in `view.js` can wait.",
        "",
        "The two other files:",
        ""
      ].concat(fileBlock("store.js", STORE_JS), [""], fileBlock("view.js", VIEW_JS))),
      html: HTML_95,
      files: FILES_95,
      example: main95(),
      after: L(
        "Follow the click on an **x**:",
        "",
        "- `main.js`: the listener on `#list` reads `dataset.row` from the clicked button and calls `removeGrocery(position)`.",
        "- `store.js`: `removeGrocery` splices one name out of `state.groceries`.",
        "- `main.js`: `render()` is called.",
        "- `view.js`: `render` rebuilds both lists. Its helper `button(...)` is where `data-row` is written.",
        "",
        "Two things in `view.js` you may not have seen in this form:",
        "- `const { groceries, pantry } = state;` takes two properties out of an object into variables of the same name. This is [[destructuring]].",
        "- A helper that is **not** exported (`button`) is private to its file. Nobody outside can call it, so you only need to read it when you work on that file.",
        "",
        "The **got it** buttons are drawn and do nothing yet. That is this lesson's job."
      )
    },
    tryIt: {
      prompt: L(
        "- Remove an item in the preview. Then answer from the files, without running: what does the count line say after two removals?",
        "- In which file, and on which line, would you change the text on the remove button?",
        "- `store.js` has no `addGrocery`. If you wrote one, which file would it go in, and who would import it?"
      )
    },
    bug: {
      story: L(
        "Claude wrote this `main.js` for the same two files. Click the **x** next to bread: milk disappears.",
        "",
        "The x should remove the item it sits next to. Open **Show view.js** and compare names."
      ),
      html: HTML_95,
      files: FILES_95,
      code: main95({ attr: 'index' }),
      tests: [
        NO_ERRORS,
        { name: "Starts with milk, eggs, bread", check: START_95 + R`return true;` },
        { name: "The x next to bread removes bread", check: click("#list li:nth-child(3) .remove") + textsAre("#list .name", ["milk", "eggs"], "After the x next to bread the list shows") + R`return true;` },
        { name: "The x next to eggs removes eggs", check: click("#list li:nth-child(2) .remove") + textsAre("#list .name", ["milk"], "After the x next to eggs the list shows") + textIs("#count", "1 to buy, 2 in the pantry", "The count says") + R`return true;` }
      ],
      hints: [
        "Print `position` in the listener with `console.log` and click an x. Then find, in `view.js`, the line that writes the data attribute on the buttons.",
        "`view.js` writes `data-row`. This file reads `dataset.index`, which does not exist: `Number(undefined)` is `NaN`, and `splice(NaN, 1)` removes the first item. Read `dataset.row`."
      ],
      fix: main95(),
      explain: "Two files have to agree on one name, and nothing checks that they do. `dataset.index` is the usual name, so it was guessed. Reading a property that does not exist gives `undefined` with no error, `Number` turns that into `NaN`, and `splice` treats `NaN` as `0`. Three quiet steps from a wrong name to a wrong item. AI writes one file with only a guess about the other. For every name that crosses a file border, open the other file and check the spelling."
    },
    write: {
      task: L(
        "Make the **got it** buttons work, in `main.js`.",
        "",
        "A click on **got it** means: this item was bought.",
        "- It is taken off the grocery list.",
        "- It is added to the pantry, unless the pantry already has it.",
        "- The page is drawn again.",
        "",
        "Write a function `gotIt(position)` for the change, and call it from the listener. `state` is already imported. Removing must keep working."
      ),
      html: HTML_95,
      files: FILES_95,
      starter: main95({ got: ['', '// Write gotIt(position) here', ''], gotBranch: ['  // Handle a click on a .got button here'] }),
      tests: [
        NO_ERRORS,
        { name: "Starts with milk, eggs, bread and a pantry of rice, eggs", check: START_95 + R`return true;` },
        { name: "got it on milk moves milk to the pantry", check: click("#list li:nth-child(1) .got") + textsAre("#list .name", ["eggs", "bread"], "After got it on milk the list shows") + textsAre("#pantry li", ["rice", "eggs", "milk"], "The pantry shows") + R`return true;` },
        { name: "got it on eggs adds no second eggs to the pantry", check: click("#list li:nth-child(1) .got") + textsAre("#list .name", ["bread"], "After got it on eggs the list shows") + textsAre("#pantry li", ["rice", "eggs", "milk"], "The pantry shows") + R`return true;` },
        { name: "The x still removes", check: click("#list li:nth-child(1) .remove") + textsAre("#list .name", [], "After the x next to bread the list shows") + textIs("#count", "0 to buy, 3 in the pantry", "The count says") + R`return true;` }
      ],
      hints: [
        "In `gotIt`: read the name first (`const name = state.groceries[position];`), then splice it out, then push it onto `state.pantry` if `!state.pantry.includes(name)`.",
        "In the listener, next to the `.remove` test: `if (event.target.matches(\".got\")) { gotIt(position); render(); }`"
      ],
      solution: main95({ got: GOT_OK, gotBranch: GOT_BRANCH }),
      wrong: [
        { label: "pantry gets doubles", code: main95({ got: ['', 'function gotIt(position) {', '  const name = state.groceries[position];', '  state.groceries.splice(position, 1);', '  state.pantry.push(name);', '}'], gotBranch: GOT_BRANCH }) },
        { label: "item stays on the grocery list", code: main95({ got: ['', 'function gotIt(position) {', '  const name = state.groceries[position];', '  if (!state.pantry.includes(name)) {', '    state.pantry.push(name);', '  }', '}'], gotBranch: GOT_BRANCH }) },
        { label: "no render after the change", code: main95({ got: GOT_OK, gotBranch: ['  if (event.target.matches(".got")) {', '    gotIt(position);', '  }'] }) },
        { label: "reads the name after removing it", code: main95({ got: ['', 'function gotIt(position) {', '  state.groceries.splice(position, 1);', '  const name = state.groceries[position];', '  if (!state.pantry.includes(name)) {', '    state.pantry.push(name);', '  }', '}'], gotBranch: GOT_BRANCH }) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const list = ["milk", "eggs", "bread"];', 'const position = Number(undefined);', 'list.splice(position, 1);', 'console.log(position, list.join(", "));'),
        options: ["NaN eggs, bread", "NaN milk, eggs, bread", "0 eggs, bread", "an error"], answer: 0,
        explain: "`Number(undefined)` is `NaN`, and `splice` counts `NaN` as position 0. No error anywhere: the first item is quietly removed."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const state = { groceries: ["milk"], pantry: ["rice", "eggs"] };', 'const { groceries, pantry } = state;', 'pantry.push("milk");', 'console.log(state.pantry.length, groceries === state.groceries);'),
        options: ["3 true", "2 true", "3 false", "2 false"], answer: 0,
        explain: "Destructuring makes new variable names for the **same** lists. A push through `pantry` is a push on `state.pantry`."
      },
      {
        q: "You open a project you have never seen. Which file do you read first?",
        options: ["The entry point: the script the HTML loads", "The longest file", "The first file in the alphabet", "The CSS"], answer: 0,
        explain: "The entry point starts everything, and its imports name the other files and what they offer."
      },
      {
        q: "`view.js` has a function `button(...)` with no `export` in front. What does that tell you?",
        options: ["Only code inside `view.js` can call it", "It is broken", "Every file can call it without importing", "It runs by itself when the file loads"], answer: 0,
        explain: "Without `export`, a function is private to its module. For a change elsewhere you can leave it unread."
      }
    ],
    keyIdeas: [
      "Entry point first, then its imports, then follow one click end to end.",
      "Check every name that crosses a file border: data attributes, ids, keys, exports.",
      "A missing property gives `undefined` with no error. Print the value where it is read."
    ]
  });

  /* ===================================================================== 9.6 */
  const HTML_FEED = L(
    '<h2>Yoshi</h2>',
    '<p id="fed" class="msg"></p>',
    '<button id="feed">Feed Yoshi</button>'
  );
  const reviewCode = function (opts) {
    return L(
      'const WEATHER_URL = "https://hq.example.test/api/weather";',
      '',
      'const groceries = [',
      '  { name: "eggs", price: 2 },',
      '  { name: "milk", price: 4 },',
      '  { name: "bread", price: 3 }',
      '];',
      '',
      'function total(items) {',
      '  let sum = 0;',
      '  for (let i = 0; ' + opts.loop + '; i++) {',
      '    sum = sum + items[i].price;',
      '  }',
      '  return sum;',
      '}',
      '',
      'function priciest(items) {',
      '  const sorted = ' + opts.sort + '.sort((a, b) => b.price - a.price);',
      '  return sorted[0].name;',
      '}',
      '',
      'async function loadWeather() {',
      '  try {',
      '    const response = await fetch(WEATHER_URL);',
      '    if (!response.ok) {',
      '      throw new Error(`Server said ${response.status}`);',
      '    }',
      '    const data = ' + opts.json + ';',
      '    return data.summary;',
      '  } catch (error) {',
      '    console.error(error);',
      '    return "unknown";',
      '  }',
      '}',
      '',
      'async function showSummary() {',
      '  console.log(`Total: ${total(groceries)}`);',
      '  console.log(`Priciest: ${priciest(groceries)}`);',
      '  console.log(`List: ${groceries.map((item) => item.name).join(", ")}`);',
      '  console.log(`Weather: ${await loadWeather()}`);',
      '}',
      '',
      'showSummary();'
    );
  };
  const HTML_STARS = L(
    '<h2>Stars</h2>',
    '<p id="total" class="msg"></p>',
    '<ul id="kids" class="list"></ul>',
    '<button id="reset">New week</button>'
  );
  // opts: saveInAdd, saveInReset, singular, clear (all default true)
  const starsApp = function (opts) {
    opts = opts || {};
    const on = function (key) { return opts[key] !== false; };
    return L.apply(null, [
      'const KEY = "hq-stars";',
      '',
      '// 1. State: loaded once',
      'function load() {',
      '  const saved = localStorage.getItem(KEY);',
      '  if (saved === null) {',
      '    return { kids: [{ name: "Zoe", stars: 0 }, { name: "Evan", stars: 0 }] };',
      '  }',
      '  return JSON.parse(saved);',
      '}',
      '',
      'const state = load();',
      '',
      'function save() {',
      '  localStorage.setItem(KEY, JSON.stringify(state));',
      '}',
      '',
      '// 2. Derived',
      'function starText(count) {',
      on("singular") ? '  return count === 1 ? "1 star" : `${count} stars`;' : '  return `${count} stars`;',
      '}',
      '',
      '// 3. Actions',
      'function addStar(index) {',
      '  state.kids[index].stars = state.kids[index].stars + 1;'
    ].concat(on("saveInAdd") ? ['  save();'] : [], [
      '  render();',
      '}',
      '',
      'function newWeek() {',
      '  for (const kid of state.kids) {',
      '    kid.stars = 0;',
      '  }'
    ], on("saveInReset") ? ['  save();'] : [], [
      '  render();',
      '}',
      '',
      '// 4. Render',
      'function render() {',
      '  const list = document.querySelector("#kids");'
    ], on("clear") ? ['  list.innerHTML = "";'] : [], [
      '  let total = 0;',
      '  state.kids.forEach((kid, index) => {',
      '    total = total + kid.stars;',
      '    const li = document.createElement("li");',
      '    const label = document.createElement("span");',
      '    label.className = "label";',
      '    label.textContent = `${kid.name}: ${starText(kid.stars)}`;',
      '    const button = document.createElement("button");',
      '    button.className = "star";',
      '    button.textContent = "+1";',
      '    button.dataset.index = index;',
      '    li.append(label, button);',
      '    list.append(li);',
      '  });',
      '  document.querySelector("#total").textContent = `Total: ${starText(total)}`;',
      '}',
      '',
      '// 5. Events',
      'document.querySelector("#kids").addEventListener("click", (event) => {',
      '  if (event.target.matches(".star")) {',
      '    addStar(Number(event.target.dataset.index));',
      '  }',
      '});',
      '',
      'document.querySelector("#reset").addEventListener("click", newWeek);',
      '',
      '// 6. Start',
      'render();'
    ]));
  };
  const starsAre = function (labels, total, when) {
    return textsAre("#kids .label", labels, when + " the kids show") + textIs("#total", total, when + " the total says");
  };

  add({
    id: "9.6",
    title: "Final boss",
    building: "Everything at once: you review a piece of AI code with three faults, then build a complete mini HQ feature from an empty editor.",
    idea: {
      text: L(
        "The whole course on one page. A feature, from idea to *accepted*:",
        "",
        "1. **Plan**: state, derived values, actions, render, events, saving (9.1).",
        "2. **Build or ask**: in that order. Each part can be run before the next exists.",
        "3. **Check**: the normal case, then the edges. The second kid, the first item, the empty list, after a reload (8.6).",
        "4. **Review**: does it do what was asked, and does it do anything that was not?",
        "",
        "The example is the smallest complete feature: all six parts, in the order you would write them. Use it as a skeleton."
      ),
      html: HTML_FEED,
      example: L(
        'const KEY = "hq-yoshi";',
        '',
        '// 1. State: loaded once, with a starting value',
        'function load() {',
        '  const saved = localStorage.getItem(KEY);',
        '  return saved === null ? { feedings: 0 } : JSON.parse(saved);',
        '}',
        '',
        'const state = load();',
        '',
        'function save() {',
        '  localStorage.setItem(KEY, JSON.stringify(state));',
        '}',
        '',
        '// 2. Derived: worked out from the state',
        'function fedText() {',
        '  return state.feedings === 1 ? "Fed 1 time today" : `Fed ${state.feedings} times today`;',
        '}',
        '',
        '// 3. Actions: change the state, save, render',
        'function feed() {',
        '  state.feedings = state.feedings + 1;',
        '  save();',
        '  render();',
        '}',
        '',
        '// 4. Render: draw the page from the state',
        'function render() {',
        '  document.querySelector("#fed").textContent = fedText();',
        '}',
        '',
        '// 5. Events: call an action',
        'document.querySelector("#feed").addEventListener("click", feed);',
        '',
        '// 6. Start',
        'render();'
      ),
      after: L(
        "Thirty lines, and every one has a place. When a feature from AI comes back as one long function, these six headings are how you ask for it to be reshaped, and how you find your way in it.",
        "",
        "What you can do now that you could not at lesson 1.1:",
        "- Read JavaScript and say what it does, line by line.",
        "- Tell where a value comes from, and why it is `undefined`.",
        "- Find the broken step with a log or a breakpoint, without guessing.",
        "- Name what is wrong with a piece of AI code, and ask for the fix in one clear sentence.",
        "",
        "Two jobs are left."
      )
    },
    tryIt: {
      prompt: L(
        "- Feed Yoshi once, then again. Watch the text change from *time* to *times*.",
        "- Press **Run** again. The count is still there. Which two lines make that so?",
        "- Delete the `save();` line in `feed`. Feed, run again. Which check from 9.4 would have caught this?"
      )
    },
    bug: {
      story: L(
        "The review. Claude wrote a summary for the grocery list. It should print four lines:",
        "",
        "```",
        "Total: 9",
        "Priciest: milk",
        "List: eggs, milk, bread",
        "Weather: cloudy",
        "```",
        "",
        "It crashes on the first. There are **three** faults, one in each of the first three functions. Fix one, run, and read what comes next."
      ),
      speed: 20,
      waitMs: 300,
      code: reviewCode({ loop: 'i <= items.length', sort: 'items', json: 'response.json()' }),
      tests: [
        NO_ERRORS,
        { name: "total adds up the prices: 9", check: callIs("total(groceries)", 9) + callIs("total([])", 0) + callIs("total([{ price: 5 }])", 5) + R`return true;` },
        { name: "priciest says milk and leaves the list in its order", check: R`const list = [{ name: "a", price: 1 }, { name: "c", price: 3 }, { name: "b", price: 2 }]; const r = captureLogs(() => priciest(list)); if (r.error) return r.error.name + ": " + r.error.message; if (r.value !== "c") return "priciest returned " + fmt(r.value); return list.map((i) => i.name).join("") === "acb" || "priciest changed the list it was given: " + list.map((i) => i.name).join(", ");` },
        { name: "loadWeather gives cloudy", check: R`const real = console.error; console.error = function () {}; let w; try { w = await loadWeather(); } finally { console.error = real; } return w === "cloudy" || "loadWeather() gave " + fmt(w);` },
        { name: "All four lines are printed", check: R`const all = logsNow(); for (const line of ["Total: 9", "Priciest: milk", "List: eggs, milk, bread", "Weather: cloudy"]) { if (!all.includes(line)) return "Missing the line: " + line + ". Printed: " + JSON.stringify(all); } return true;` }
      ],
      hints: [
        "One at a time. (1) The crash names `price` and `undefined`: which `i` has no item? (2) Look at the `List:` line: who reordered it? (3) `Weather: undefined`: what is `data` when a line that needs waiting has no `await`?",
        "`i < items.length` in `total`. `[...items].sort(...)` in `priciest`. `const data = await response.json();` in `loadWeather`."
      ],
      fix: reviewCode({ loop: 'i < items.length', sort: '[...items]', json: 'await response.json()' }),
      explain: "Three faults, three kinds. The loop ran one past the end and **crashed**: loud, and found first. The sort gave the right answer and **changed its input**: quiet, visible only because another line printed the list afterwards. The missing `await` gave `undefined` with **no error at all**: a promise has no `summary`. Each fix uncovered the next, which is normal. A fix is done when the whole thing has been run again, to the last line."
    },
    write: {
      task: L(
        "The last feature of mini HQ, from an empty editor: **stars** for the kids.",
        "",
        "**State**: `{ kids: [{ name: \"Zoe\", stars: 0 }, { name: \"Evan\", stars: 0 }] }`, saved in localStorage under the key `hq-stars` and loaded from there when something is saved.",
        "",
        "**The page** (open **Show the page's HTML**):",
        "- In `#kids`, one `<li>` per kid. Each holds a `<span class=\"label\">` with a text like `Zoe: 2 stars`, and a `<button class=\"star\">` that says `+1`.",
        "- `#total` says `Total: 3 stars`.",
        "- One star is written `1 star`, in the labels and in the total.",
        "",
        "**Actions**:",
        "- A click on a kid's `+1` gives that kid a star.",
        "- A click on `#reset` sets everyone to 0.",
        "- After each action: save, and render.",
        "",
        "Everything must still be there after a reload. Plan first. The example in step 1 is your skeleton."
      ),
      html: HTML_STARS,
      starter: L(
        '// The stars feature. Plan:',
        '// 1. State (load, save)',
        '// 2. Derived',
        '// 3. Actions',
        '// 4. Render',
        '// 5. Events',
        '// 6. Start',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "A first visit shows both kids with 0 stars", check: starsAre(["Zoe: 0 stars", "Evan: 0 stars"], "Total: 0 stars", "At the start") + R`const n = document.querySelectorAll("#kids .star").length; return n === 2 || "There should be 2 buttons with class star. Found " + n;` },
        { name: "Evan's +1 gives Evan 1 star", check: click("#kids li:nth-child(2) .star") + starsAre(["Zoe: 0 stars", "Evan: 1 star"], "Total: 1 star", "After Evan's +1") + R`return true;` },
        { name: "More stars add up", check: click("#kids li:nth-child(2) .star") + click("#kids li:nth-child(1) .star") + starsAre(["Zoe: 1 star", "Evan: 2 stars"], "Total: 3 stars", "After one more each") + R`return true;` },
        { name: "The stars are still there after a reload, and +1 still works", check: RELOAD + starsAre(["Zoe: 1 star", "Evan: 2 stars"], "Total: 3 stars", "After a reload") + click("#kids li:nth-child(1) .star") + starsAre(["Zoe: 2 stars", "Evan: 2 stars"], "Total: 4 stars", "After Zoe's +1") + R`return true;` },
        { name: "New week sets everyone to 0, also after a reload", check: click("#reset") + starsAre(["Zoe: 0 stars", "Evan: 0 stars"], "Total: 0 stars", "After New week") + RELOAD + starsAre(["Zoe: 0 stars", "Evan: 0 stars"], "Total: 0 stars", "After New week and a reload") + R`return true;` }
      ],
      hints: [
        "Start with `load`, `save` and `render`, and run: the first check passes with no events at all. A small helper keeps the *1 star* rule in one place: `function starText(count) { return count === 1 ? \"1 star\" : `${count} stars`; }`",
        "Give each button its kid's position (`button.dataset.index = index;`) and put **one** click listener on `#kids`: `if (event.target.matches(\".star\")) addStar(Number(event.target.dataset.index));`. Both actions end with `save(); render();`. Render starts with `list.innerHTML = \"\";`."
      ],
      solution: starsApp(),
      after: L(
        "That was the last check of the course.",
        "",
        "You planned a feature, built all six parts, and it holds up at the edges: the second kid, one star, a reload. That is the whole job, whether you type the code or direct an AI that does.",
        "",
        "Where to go from here: build something of your own with this shape, and read the code you are given before you accept it. The cheat sheets and the glossary stay here for when a name slips."
      ),
      wrong: [
        { label: "+1 is not saved", code: starsApp({ saveInAdd: false }) },
        { label: "New week is not saved", code: starsApp({ saveInReset: false }) },
        { label: "says 1 stars", code: starsApp({ singular: false }) },
        { label: "render never clears the list", code: starsApp({ clear: false }) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('async function getDinner() {', '  return "tacos";', '}', '', 'const dinner = getDinner();', 'console.log(typeof dinner, dinner === "tacos");'),
        options: ["object false", "string true", "string false", "undefined false"], answer: 0,
        explain: "An async function always returns a promise, also when its body returns plain text. Without `await`, `dinner` is the promise."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const kids = [{ name: "Zoe", stars: 1 }];', 'const copy = [...kids];', 'copy[0].stars = 5;', 'copy.push({ name: "Evan", stars: 0 });', 'console.log(kids[0].stars, kids.length);'),
        options: ["5 1", "1 1", "5 2", "1 2"], answer: 0,
        explain: "`[...kids]` is a shallow copy: a new list holding the **same** objects. The push stays in the copy. The change to Zoe shows in both."
      },
      {
        q: "AI hands you a feature. It runs, and the page looks right. What is the first thing you do?",
        options: ["Try the edges: the second one, the empty one, the same thing after a reload", "Accept it", "Read every line before running anything", "Ask for it again, to compare"], answer: 0,
        explain: "The normal case is the one AI gets right. Five minutes at the edges find what an hour of reading the happy path does not."
      },
      {
        q: "A fix made the error go away. When is the fix done?",
        options: ["When the whole thing has been run again, to the end", "When the error message is gone", "When the code looks right", "When the changed line has been read once more"], answer: 0,
        explain: "The first error hides everything after it. Run to the last line: the next fault may be waiting behind the one you fixed."
      },
      {
        q: "Which request to AI gets you code you can check?",
        options: ["Add `newWeek()` to the actions: set every kid's stars to 0, then save and render. Change nothing else.", "Make the stars page better.", "Fix all the bugs.", "Rewrite everything in a cleaner way."], answer: 0,
        explain: "It names the function, where it goes, what it does and where it stops. You know what to test, and anything beyond it in the answer stands out."
      }
    ],
    keyIdeas: [
      "Plan, build in order, check the edges, review. Every feature, every time.",
      "Loud faults are found first. Quiet ones need a run to the last line and a look at the inputs.",
      "You don't need to write every line. You need to know what each one should do, and check that it does."
    ]
  });
})();
