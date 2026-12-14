/* Unit 2: Data
   Same authoring rules as unit1.js:
   - Code: L('line', 'line') with single-quoted lines.
   - Checks: R`...` (String.raw). Write "\x24{" for a literal ${ inside a check message.
     Helpers: logs, entries, errors, src, runWith(vars), runEdited(fn), fmt.
     runWith only works for one-line declarations. For multi-line data, use runEdited.
   - Arrow functions appear here as "rules" for find/filter/map. Unit 3 explains them fully.
*/
(function () {
  const L = JSC.lines;
  const R = String.raw;
  const add = JSC.course.addLesson;

  const NO_ERRORS = { name: "No errors", check: R`return errors.length === 0 || "There's still an error: " + errors[0].name + ": " + errors[0].message;` };
  const same = function (expr, value, label) {
    // Check helper: compares with JSON so arrays and objects can be checked.
    return R`const got = JSON.stringify(` + expr + R`); const want = ` + JSON.stringify(JSON.stringify(value)) +
      R`; return got === want || "` + label + R` is " + fmt(` + expr + R`);`;
  };

  /* ===================================================================== 2.1 */
  add({
    id: "2.1",
    title: "Arrays",
    building: "HQ's grocery list becomes a real list: one variable that holds every item.",
    idea: {
      text: "An [[array]] is an ordered list of values in square brackets. Each item has an [[index]], starting at **0**, just like characters in a string.",
      example: L(
        'const groceries = ["milk", "eggs", "bread"];',
        '',
        'console.log(groceries);          // [\'milk\', \'eggs\', \'bread\']',
        'console.log(groceries[0]);       // milk',
        'console.log(groceries.length);   // 3',
        '',
        'groceries.push("apples");        // add to the end',
        'console.log(groceries.length);   // 4',
        'console.log(groceries[groceries.length - 1]);  // apples'
      ),
      after: L(
        "- `.push(x)` adds to the end. `.pop()` removes the last item and gives it back.",
        "- `.length` is the count. The last item is `arr[arr.length - 1]`.",
        "- A `const` array can still change inside. `const` only blocks `groceries = somethingElse`.",
        "- A missing index gives `undefined`, not an error.",
        "",
        "Real Chrome shows arrays as `(4) ['milk', ...]` with a count and a ▸ to expand. This course prints the short form."
      )
    },
    tryIt: {
      prompt: L(
        '- Push `"butter"` too.',
        "- Try `console.log(groceries.pop());` What does it give back? What's left?",
        "- Log `groceries[10]`. What do you get?",
        '- Change an item: `groceries[1] = "dozen eggs";`'
      )
    },
    bug: {
      story: "We're out of eggs, so Claude's code should add eggs to the **grocery list**. Run it. No error, but look at the two lists. Fix it.",
      code: L(
        'const groceries = ["milk", "bread"];',
        'const pantry = ["rice", "pasta"];',
        '',
        '// Out of eggs: add them to the grocery list',
        'pantry.push("eggs");',
        '',
        'console.log("Groceries:", groceries);',
        'console.log("Pantry:", pantry);'
      ),
      tests: [
        NO_ERRORS,
        { name: "Groceries: milk, bread, eggs", check: same("groceries", ["milk", "bread", "eggs"], "groceries") },
        { name: "Pantry is unchanged: rice, pasta", check: same("pantry", ["rice", "pasta"], "pantry") }
      ],
      hints: [
        "The comment says *grocery list*. Which array does line 5 change?",
        "The name before the dot is the array that changes. Use `groceries.push(\"eggs\");`"
      ],
      fix: L(
        'const groceries = ["milk", "bread"];',
        'const pantry = ["rice", "pasta"];',
        '',
        '// Out of eggs: add them to the grocery list',
        'groceries.push("eggs");',
        '',
        'console.log("Groceries:", groceries);',
        'console.log("Pantry:", pantry);'
      ),
      explain: "No error, wrong result. When AI code changes data, check **which** variable it changes: the name before the dot. Comments say what the code *should* do, not what it does."
    },
    write: {
      task: L(
        "Build Zoe's checklist:",
        '1. Make `zoeChores` with `"make bed"`, `"brush teeth"`, `"pack bag"`.',
        '2. Zoe adds `"practice piano"`. Push it.',
        "3. Make `firstChore` (the first item) and `lastChore` (the last item). Use `.length` for the last one, so it works for any list.",
        "4. Print, using `.length` for the count:",
        "",
        "`Zoe has 4 chores. First: make bed. Last: practice piano`"
      ),
      starter: "// Your code here\n",
      tests: [
        { name: "`zoeChores` has all 4 chores in order", check: same("zoeChores", ["make bed", "brush teeth", "pack bag", "practice piano"], "zoeChores") },
        { name: '`firstChore` is "make bed"', check: R`return firstChore === "make bed" || "firstChore is " + fmt(firstChore);` },
        { name: '`lastChore` is "practice piano"', check: R`return lastChore === "practice piano" || "lastChore is " + fmt(lastChore);` },
        { name: "Prints the summary line", check: R`return logs.includes("Zoe has 4 chores. First: make bed. Last: practice piano") || "Printed: " + JSON.stringify(logs);` },
        { name: "Works for a different list", check: R`const r = runWith({ zoeChores: ["feed fish", "read"] }); return r.logs.includes("Zoe has 3 chores. First: feed fish. Last: practice piano") || "With [\"feed fish\", \"read\"] it printed: " + JSON.stringify(r.logs);` }
      ],
      hints: [
        "Push before you pick the last item. Then the last item is the one you just added.",
        "`zoeChores[0]` is the first. `zoeChores[zoeChores.length - 1]` is the last. Count with `${zoeChores.length}` inside a template literal."
      ],
      solution: L(
        'const zoeChores = ["make bed", "brush teeth", "pack bag"];',
        'zoeChores.push("practice piano");',
        '',
        'const firstChore = zoeChores[0];',
        'const lastChore = zoeChores[zoeChores.length - 1];',
        '',
        'console.log(`Zoe has ${zoeChores.length} chores. First: ${firstChore}. Last: ${lastChore}`);'
      ),
      wrong: [
        { label: "fixed index [3] for the last", code: L('const zoeChores = ["make bed", "brush teeth", "pack bag"];', 'zoeChores.push("practice piano");', 'const firstChore = zoeChores[0];', 'const lastChore = zoeChores[3];', 'console.log(`Zoe has ${zoeChores.length} chores. First: ${firstChore}. Last: ${lastChore}`);') },
        { label: "[length] off-by-one", code: L('const zoeChores = ["make bed", "brush teeth", "pack bag"];', 'zoeChores.push("practice piano");', 'const firstChore = zoeChores[0];', 'const lastChore = zoeChores[zoeChores.length];', 'console.log(`Zoe has ${zoeChores.length} chores. First: ${firstChore}. Last: ${lastChore}`);') },
        { label: "last picked before the push", code: L('const zoeChores = ["make bed", "brush teeth", "pack bag"];', 'const firstChore = zoeChores[0];', 'const lastChore = zoeChores[zoeChores.length - 1];', 'zoeChores.push("practice piano");', 'console.log(`Zoe has ${zoeChores.length} chores. First: ${firstChore}. Last: ${lastChore}`);') },
        { label: "count typed in", code: L('const zoeChores = ["make bed", "brush teeth", "pack bag"];', 'zoeChores.push("practice piano");', 'const firstChore = zoeChores[0];', 'const lastChore = zoeChores[zoeChores.length - 1];', 'console.log(`Zoe has 4 chores. First: ${firstChore}. Last: ${lastChore}`);') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const list = ["milk", "eggs", "bread"];', 'console.log(list[1]);'),
        options: ["milk", "eggs", "bread", "undefined"], answer: 1,
        explain: "Index 0 is milk, so index 1 is eggs."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const list = ["milk"];', 'list.push("eggs");', 'console.log(list.length);'),
        options: ["1", "2", "eggs", "TypeError"], answer: 1,
        explain: "`push` adds to the end. Now there are 2 items."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const list = ["a", "b"];', 'console.log(list[2]);'),
        options: ["b", "undefined", "null", "a RangeError"], answer: 1,
        explain: "Indexes 0 and 1 exist. Index 2 is past the end, so you get `undefined`. No error, which is why these bugs hide."
      },
      {
        q: "`const groceries = [];` Can you then run `groceries.push(\"milk\")`?",
        options: ["Yes: `const` only blocks giving the variable a new array", "No: `const` arrays can't change", "Only with `let`", "Only if the array isn't empty"], answer: 0,
        explain: "`const` locks the variable, not the contents. `groceries = [\"x\"]` would fail; `push` is fine."
      }
    ],
    keyIdeas: [
      "Arrays hold ordered values. Index 0 is first, `length - 1` is last.",
      "`push` adds to the end, `pop` takes from the end. A missing index gives `undefined`, not an error.",
      "When code changes data, check the name before the dot: that's what changes."
    ]
  });

  /* ===================================================================== 2.2 */
  add({
    id: "2.2",
    title: "Objects",
    building: "Each grocery item becomes an object with a name, a quantity and a done flag.",
    idea: {
      text: "An [[object]] groups related values under names. Each name-and-value pair is a [[property]].",
      example: L(
        'const item = { name: "milk", qty: 2, done: false };',
        '',
        'console.log(item.name);     // milk',
        'console.log(item["qty"]);   // 2',
        '',
        'item.done = true;           // change a property',
        'item.aisle = 4;             // add a new one',
        'console.log(item);',
        '',
        'const field = "qty";',
        'console.log(item[field]);   // 2: brackets use the variable\'s value',
        'console.log(item.price);    // undefined: no such property'
      ),
      after: L(
        "- **Dot** when you know the name: `item.qty`.",
        "- **Brackets** when the name is in a variable: `item[field]`.",
        "- A missing property gives `undefined`, not an error.",
        "- A `const` object's properties can still change."
      )
    },
    tryIt: {
      prompt: L(
        "- Change `field` to `\"name\"`. Run.",
        "- Add a property: `item.addedBy = \"Beth\";` and log `item`.",
        "- Try `item.field`. Why is it `undefined`?"
      )
    },
    bug: {
      story: "HQ has a setting for which detail to show next to an item. Claude's code prints `Milk aisle: undefined`. It should print `Milk aisle: 4`, and still work if the setting changes.",
      code: L(
        'const item = { name: "milk", qty: 2, aisle: 4 };',
        'const field = "aisle"; // from the settings',
        '',
        'console.log(`Milk ${field}: ${item.field}`);'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: Milk aisle: 4", check: R`return logs[0] === "Milk aisle: 4" || "Printed: " + logs[0];` },
        { name: "With the setting \"qty\" it prints: Milk qty: 2", check: R`const r = runWith({ field: "qty" }); return r.logs[0] === "Milk qty: 2" || "Printed: " + r.logs[0];` }
      ],
      hints: [
        "`item.field` looks for a property literally called *field*. Is there one?",
        "To use the **value** of the `field` variable as the name, use brackets: `item[field]`."
      ],
      fix: L(
        'const item = { name: "milk", qty: 2, aisle: 4 };',
        'const field = "aisle"; // from the settings',
        '',
        'console.log(`Milk ${field}: ${item[field]}`);'
      ),
      explain: "Dot means *this exact name*. Brackets mean *the name stored in this variable*. If you see `obj.someVariable` and that variable holds a property name, it's this bug."
    },
    write: {
      task: L(
        "Track rice in the pantry. `startQty` comes from the pantry form.",
        '1. Make `pantryItem` with `name: "rice"`, `qty: startQty`, `unit: "bags"`.',
        "2. Use one bag: take 1 away from `pantryItem.qty`.",
        "3. Add a property `low`: `true` when `qty` is less than 3. (Compare, don't type `true`.)",
        "4. Print: `rice: 2 bags (low: true)`"
      ),
      starter: "const startQty = 3; // from the pantry form\n\n// Your code here\n",
      tests: [
        { name: '`pantryItem` has name "rice" and unit "bags"', check: R`return (pantryItem.name === "rice" && pantryItem.unit === "bags") || "pantryItem is " + fmt(pantryItem);` },
        { name: "`qty` is 2 after using one bag", check: R`return pantryItem.qty === 2 || "qty is " + fmt(pantryItem.qty);` },
        { name: "`low` is true", check: R`return pantryItem.low === true || "low is " + fmt(pantryItem.low);` },
        { name: "Prints: rice: 2 bags (low: true)", check: R`return logs.includes("rice: 2 bags (low: true)") || "Printed: " + JSON.stringify(logs);` },
        { name: "With 10 bags it prints: rice: 9 bags (low: false)", check: R`const r = runWith({ startQty: 10 }); return r.logs.includes("rice: 9 bags (low: false)") || "Printed: " + JSON.stringify(r.logs);` }
      ],
      hints: [
        "Order matters: use the bag first, then work out `low`.",
        "`pantryItem.qty = pantryItem.qty - 1;` then `pantryItem.low = pantryItem.qty < 3;` Print with a template literal."
      ],
      solution: L(
        'const startQty = 3; // from the pantry form',
        '',
        'const pantryItem = { name: "rice", qty: startQty, unit: "bags" };',
        '',
        'pantryItem.qty = pantryItem.qty - 1;',
        'pantryItem.low = pantryItem.qty < 3;',
        '',
        'console.log(`${pantryItem.name}: ${pantryItem.qty} ${pantryItem.unit} (low: ${pantryItem.low})`);'
      ),
      wrong: [
        { label: "low worked out before using the bag", code: L('const startQty = 3;', 'const pantryItem = { name: "rice", qty: startQty, unit: "bags" };', 'pantryItem.low = pantryItem.qty < 3;', 'pantryItem.qty = pantryItem.qty - 1;', 'console.log(`${pantryItem.name}: ${pantryItem.qty} ${pantryItem.unit} (low: ${pantryItem.low})`);') },
        { label: "qty typed in", code: L('const startQty = 3;', 'const pantryItem = { name: "rice", qty: 2, unit: "bags" };', 'pantryItem.low = pantryItem.qty < 3;', 'console.log(`${pantryItem.name}: ${pantryItem.qty} ${pantryItem.unit} (low: ${pantryItem.low})`);') },
        { label: "low typed in", code: L('const startQty = 3;', 'const pantryItem = { name: "rice", qty: startQty, unit: "bags" };', 'pantryItem.qty -= 1;', 'pantryItem.low = true;', 'console.log(`${pantryItem.name}: ${pantryItem.qty} ${pantryItem.unit} (low: ${pantryItem.low})`);') },
        { label: "new variable instead of the property", code: L('const startQty = 3;', 'const pantryItem = { name: "rice", qty: startQty, unit: "bags" };', 'const qty = pantryItem.qty - 1;', 'const low = qty < 3;', 'console.log(`${pantryItem.name}: ${qty} ${pantryItem.unit} (low: ${low})`);') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const item = { name: "eggs", qty: 12 };', 'item.qty = 6;', 'console.log(item.qty);'),
        options: ["12", "6", "TypeError", "undefined"], answer: 1,
        explain: "`const` stops `item = ...`, but its properties can change."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const item = { name: "eggs" };', 'console.log(item.qty);'),
        options: ["0", "undefined", "null", "ReferenceError"], answer: 1,
        explain: "A missing property is `undefined`. No error. Typos in property names fail silently like this."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const item = { name: "eggs", qty: 12 };', 'const key = "name";', 'console.log(item[key], item.key);'),
        options: ["eggs undefined", "eggs eggs", "undefined eggs", "name key"], answer: 0,
        explain: "`item[key]` uses the variable's value (`\"name\"`). `item.key` looks for a property literally called `key`."
      },
      {
        q: "The property name is stored in a variable called `field`. How do you read it?",
        options: ["`item[field]`", "`item.field`", "`item.\"field\"`", "`item->field`"], answer: 0,
        explain: "Brackets evaluate what's inside. Dot takes the name as written."
      }
    ],
    keyIdeas: [
      "Objects group named values: `{ name: \"milk\", qty: 2 }`.",
      "Dot for a known name (`item.qty`). Brackets when the name is in a variable (`item[field]`).",
      "A missing property is `undefined`, not an error. Typos hide this way."
    ]
  });

  /* ===================================================================== 2.3 */
  add({
    id: "2.3",
    title: "Arrays of objects",
    building: "The grocery list becomes an array of item objects: the real shape of HQ's data.",
    idea: {
      text: "Put objects inside an array and you get a list of records. This shape is what APIs, databases and saved data give you. AI code is full of it.",
      example: L(
        'const groceries = [',
        '  { name: "milk", qty: 2, done: false },',
        '  { name: "eggs", qty: 12, done: true },',
        '  { name: "bread", qty: 1, done: false }',
        '];',
        '',
        'console.log(groceries.length);    // 3',
        'console.log(groceries[1].name);   // eggs',
        '',
        'groceries[2].done = true;         // check off bread',
        'groceries.push({ name: "apples", qty: 6, done: false });',
        'console.log(groceries[3]);'
      ),
      after: L(
        "Read `groceries[1].name` left to right: the list, the item at index 1, its name.",
        "",
        "Every object should use the **same property names**. Bugs start when one item has `qty` and another has `quantity`."
      )
    },
    tryIt: {
      prompt: L(
        "- Print the qty of the first item.",
        "- Check off milk: `groceries[0].done = true;`",
        "- Print the name of the **last** item using `.length`."
      )
    },
    bug: {
      story: "Claude added bread to the list. The label shows `undefined x bread`. It should be `1 x bread`. Fix the data, not the label.",
      code: L(
        'const groceries = [',
        '  { name: "milk", qty: 2 },',
        '  { name: "eggs", qty: 12 }',
        '];',
        '',
        'groceries.push({ name: "bread", quantity: 1 });',
        '',
        'const last = groceries[groceries.length - 1];',
        'console.log(`${last.qty} x ${last.name}`);'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: 1 x bread", check: R`return logs[0] === "1 x bread" || "Printed: " + logs[0];` },
        { name: "Every item uses `qty`", check: R`const bad = groceries.filter(i => !("qty" in i) || "quantity" in i); return bad.length === 0 || "Not matching: " + fmt(bad);` }
      ],
      hints: [
        "Compare the three objects. Which property name is different?",
        "The new item uses `quantity`, but the label reads `qty`. Make the new item use `qty: 1`."
      ],
      fix: L(
        'const groceries = [',
        '  { name: "milk", qty: 2 },',
        '  { name: "eggs", qty: 12 }',
        '];',
        '',
        'groceries.push({ name: "bread", qty: 1 });',
        '',
        'const last = groceries[groceries.length - 1];',
        'console.log(`${last.qty} x ${last.name}`);'
      ),
      explain: "A mismatched property name doesn't crash. It just gives `undefined`. When AI adds a new kind of record, compare its property names to the existing ones, letter by letter."
    },
    write: {
      task: L(
        "Work with the list in the editor. Don't change the list itself; write code below it:",
        "1. Print the **name** of the second item.",
        "2. Change the first item's `qty` to `3`.",
        "3. Check off the **last** item (`done = true`). Use `.length`, not a fixed number.",
        '4. Add `{ name: "cheese", qty: 1, done: false }` to the end.',
        "5. Print how many items are on the list now."
      ),
      starter: L(
        'const groceries = [',
        '  { name: "milk", qty: 2, done: false },',
        '  { name: "eggs", qty: 12, done: false },',
        '  { name: "bread", qty: 1, done: false }',
        '];',
        '',
        '// Your code here',
        ''
      ),
      tests: [
        { name: "Prints the second name: eggs", check: R`return logs[0] === "eggs" || "First line printed: " + logs[0];` },
        { name: "Milk's qty is the number 3", check: R`return groceries[0].qty === 3 || "qty is " + fmt(groceries[0].qty);` },
        { name: "Bread is checked off", check: R`return groceries[2].done === true || "bread is " + fmt(groceries[2]);` },
        { name: "Cheese is at the end, not checked off", check: R`const c = groceries[groceries.length - 1]; return (c && c.name === "cheese" && c.qty === 1 && c.done === false) || "Last item is " + fmt(c);` },
        { name: "Prints the count: 4", check: R`return logs.includes("4") || "Printed: " + JSON.stringify(logs);` },
        { name: "Uses `.length` to find the last item", check: R`return /groceries\s*\[\s*groceries\.length\s*-\s*1\s*\]\s*\.\s*done/.test(src) || /groceries\.at\(\s*-1\s*\)\s*\.\s*done/.test(src) || "Use groceries[groceries.length - 1]";` }
      ],
      hints: [
        "Do the steps in order. Step 3 has to happen **before** step 4, or the last item is cheese.",
        "Second item: `groceries[1].name`. Last item: `groceries[groceries.length - 1].done = true;` Count: `groceries.length`."
      ],
      solution: L(
        'const groceries = [',
        '  { name: "milk", qty: 2, done: false },',
        '  { name: "eggs", qty: 12, done: false },',
        '  { name: "bread", qty: 1, done: false }',
        '];',
        '',
        'console.log(groceries[1].name);',
        'groceries[0].qty = 3;',
        'groceries[groceries.length - 1].done = true;',
        'groceries.push({ name: "cheese", qty: 1, done: false });',
        'console.log(groceries.length);'
      ),
      wrong: [
        { label: "checks off after adding cheese", code: L('const groceries = [', '  { name: "milk", qty: 2, done: false },', '  { name: "eggs", qty: 12, done: false },', '  { name: "bread", qty: 1, done: false }', '];', 'console.log(groceries[1].name);', 'groceries[0].qty = 3;', 'groceries.push({ name: "cheese", qty: 1, done: false });', 'groceries[groceries.length - 1].done = true;', 'console.log(groceries.length);') },
        { label: "fixed index [2]", code: L('const groceries = [', '  { name: "milk", qty: 2, done: false },', '  { name: "eggs", qty: 12, done: false },', '  { name: "bread", qty: 1, done: false }', '];', 'console.log(groceries[1].name);', 'groceries[0].qty = 3;', 'groceries[2].done = true;', 'groceries.push({ name: "cheese", qty: 1, done: false });', 'console.log(groceries.length);') },
        { label: "qty as a string", code: L('const groceries = [', '  { name: "milk", qty: 2, done: false },', '  { name: "eggs", qty: 12, done: false },', '  { name: "bread", qty: 1, done: false }', '];', 'console.log(groceries[1].name);', 'groceries[0].qty = "3";', 'groceries[groceries.length - 1].done = true;', 'groceries.push({ name: "cheese", qty: 1, done: false });', 'console.log(groceries.length);') },
        { label: "second item off by one", code: L('const groceries = [', '  { name: "milk", qty: 2, done: false },', '  { name: "eggs", qty: 12, done: false },', '  { name: "bread", qty: 1, done: false }', '];', 'console.log(groceries[2].name);', 'groceries[0].qty = 3;', 'groceries[groceries.length - 1].done = true;', 'groceries.push({ name: "cheese", qty: 1, done: false });', 'console.log(groceries.length);') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const list = [', '  { name: "milk", qty: 2 },', '  { name: "eggs", qty: 12 }', '];', 'console.log(list[1].qty);'),
        options: ["2", "12", "eggs", "undefined"], answer: 1,
        explain: "`list[1]` is the eggs object. `.qty` on it is 12."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const list = [{ name: "milk" }];', 'list.push({ name: "jam" });', 'console.log(list.length, list[1].name);'),
        options: ["2 jam", "1 jam", "2 milk", "2 undefined"], answer: 0,
        explain: "`push` added a second object. Index 1 is jam."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const list = [{ name: "milk", qty: 2 }];', 'console.log(list[0].quantity);'),
        options: ["2", "undefined", "TypeError", "null"], answer: 1,
        explain: "The object has `qty`, not `quantity`. A missing property is `undefined`."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const list = [{ name: "milk" }];', 'console.log(list[1].name);'),
        options: ["undefined", "milk", "a TypeError", "null"], answer: 2,
        verify: { logs: [], errorName: "TypeError" },
        explain: "`list[1]` is `undefined` (no second item). Reading `.name` from `undefined` throws `TypeError: Cannot read properties of undefined`."
      }
    ],
    keyIdeas: [
      "An array of objects is the usual shape of app data. Read `list[1].name` left to right.",
      "Keep property names the same on every object. A mismatch gives silent `undefined`.",
      "`list[i].prop` crashes with a `TypeError` when `list[i]` doesn't exist."
    ]
  });

  /* ===================================================================== 2.4 */
  add({
    id: "2.4",
    title: "Loops",
    building: "HQ prints every item on the list, numbered, and adds up the quantities.",
    idea: {
      text: "A [[loop]] runs the same code once for each item. These two kinds are the ones you'll see most:",
      example: L(
        'const groceries = ["milk", "eggs", "bread"];',
        '',
        '// for...of: "for each item". Use this by default.',
        'for (const item of groceries) {',
        '  console.log(item);',
        '}',
        '',
        '// Classic for: when you need the position too',
        'for (let i = 0; i < groceries.length; i++) {',
        '  console.log(`${i + 1}. ${groceries[i]}`);',
        '}'
      ),
      after: L(
        "A classic `for` has three parts:",
        "- start: `let i = 0`",
        "- keep going while: `i < groceries.length`",
        "- after each round: `i++` (add 1)",
        "",
        "[[off-by-one|Off-by-one]] bugs live in the middle part. `<=` instead of `<` runs one extra time and reads `undefined`.",
        "",
        "The running-total pattern: start at 0, add inside the loop.",
        "```",
        "let total = 0;",
        "for (const item of items) {",
        "  total = total + item.qty;",
        "}",
        "```",
        "You'll also see `groceries.forEach(item => ...)` in AI code. It does the same thing. Unit 3 explains the `=>`."
      )
    },
    tryIt: {
      prompt: L(
        '- Add `"apples"` to the array and run. Both loops pick it up.',
        "- Change `i < groceries.length` to `i <= groceries.length`. What's the extra line?",
        "- Change `for...of` to `for...in`. What prints now?"
      )
    },
    bug: {
      story: "Claude's numbered list crashes after the last item. Fix it so it prints exactly 3 lines: `1. MILK`, `2. EGGS`, `3. BREAD`.",
      code: L(
        'const groceries = ["milk", "eggs", "bread"];',
        '',
        'for (let i = 0; i <= groceries.length; i++) {',
        '  console.log(`${i + 1}. ${groceries[i].toUpperCase()}`);',
        '}'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints exactly 3 lines", check: R`return logs.length === 3 || "Printed " + logs.length + " line(s)";` },
        { name: "Lines are 1. MILK, 2. EGGS, 3. BREAD", check: R`return JSON.stringify(logs) === JSON.stringify(["1. MILK", "2. EGGS", "3. BREAD"]) || "Printed: " + JSON.stringify(logs);` }
      ],
      hints: [
        "The error says it read `toUpperCase` from `undefined`. Which value of `i` has no item?",
        "When `i` is 3, `groceries[3]` is past the end. Stop while `i < groceries.length`: change `<=` to `<`."
      ],
      fix: L(
        'const groceries = ["milk", "eggs", "bread"];',
        '',
        'for (let i = 0; i < groceries.length; i++) {',
        '  console.log(`${i + 1}. ${groceries[i].toUpperCase()}`);',
        '}'
      ),
      explain: "Classic off-by-one. Indexes go 0 to `length - 1`, so the loop needs `<`. Without `.toUpperCase()` this would print `4. undefined` and not crash, which is harder to spot. In code review, read the middle part of every `for`."
    },
    write: {
      task: L(
        "Don't change the list. Below it, use **one** `for...of` loop to work out:",
        "- `totalQty`: all the quantities added up",
        "- `leftCount`: how many items are **not** done",
        "",
        "Then print: `3 left to buy, 21 things total`"
      ),
      starter: L(
        'const groceries = [',
        '  { name: "milk", qty: 2, done: false },',
        '  { name: "eggs", qty: 12, done: true },',
        '  { name: "bread", qty: 1, done: false },',
        '  { name: "apples", qty: 6, done: false }',
        '];',
        '',
        '// Your code here',
        ''
      ),
      tests: [
        { name: "`totalQty` is 21", check: R`return totalQty === 21 || "totalQty is " + fmt(totalQty);` },
        { name: "`leftCount` is 3", check: R`return leftCount === 3 || "leftCount is " + fmt(leftCount);` },
        { name: "Uses a loop", check: R`return /for\s*\(/.test(src) || "Use a for...of loop";` },
        { name: "Prints: 3 left to buy, 21 things total", check: R`return logs.includes("3 left to buy, 21 things total") || "Printed: " + JSON.stringify(logs);` },
        { name: "Works with different data (apples qty 10, milk done)", check: R`const r = runEdited(c => c.replace("qty: 6", "qty: 10").replace('name: "milk", qty: 2, done: false', 'name: "milk", qty: 2, done: true')); return r.logs.includes("2 left to buy, 25 things total") || "Printed: " + JSON.stringify(r.logs) + (r.error ? " " + r.error.message : "");` }
      ],
      hints: [
        "Make both with `let` and `0` **before** the loop. Inside the loop, add to them.",
        "Inside the loop: `totalQty = totalQty + item.qty;` and `if (!item.done) { leftCount = leftCount + 1; }`"
      ],
      solution: L(
        'const groceries = [',
        '  { name: "milk", qty: 2, done: false },',
        '  { name: "eggs", qty: 12, done: true },',
        '  { name: "bread", qty: 1, done: false },',
        '  { name: "apples", qty: 6, done: false }',
        '];',
        '',
        'let totalQty = 0;',
        'let leftCount = 0;',
        '',
        'for (const item of groceries) {',
        '  totalQty = totalQty + item.qty;',
        '  if (!item.done) {',
        '    leftCount = leftCount + 1;',
        '  }',
        '}',
        '',
        'console.log(`${leftCount} left to buy, ${totalQty} things total`);'
      ),
      wrong: [
        { label: "total starts undefined (NaN)", code: L('const groceries = [', '  { name: "milk", qty: 2, done: false },', '  { name: "eggs", qty: 12, done: true },', '  { name: "bread", qty: 1, done: false },', '  { name: "apples", qty: 6, done: false }', '];', 'let totalQty;', 'let leftCount = 0;', 'for (const item of groceries) {', '  totalQty = totalQty + item.qty;', '  if (!item.done) { leftCount = leftCount + 1; }', '}', 'console.log(`${leftCount} left to buy, ${totalQty} things total`);') },
        { label: "counts done instead of not done", code: L('const groceries = [', '  { name: "milk", qty: 2, done: false },', '  { name: "eggs", qty: 12, done: true },', '  { name: "bread", qty: 1, done: false },', '  { name: "apples", qty: 6, done: false }', '];', 'let totalQty = 0;', 'let leftCount = 0;', 'for (const item of groceries) {', '  totalQty = totalQty + item.qty;', '  if (item.done) { leftCount = leftCount + 1; }', '}', 'console.log(`${leftCount} left to buy, ${totalQty} things total`);') },
        { label: "total only counts items not done", code: L('const groceries = [', '  { name: "milk", qty: 2, done: false },', '  { name: "eggs", qty: 12, done: true },', '  { name: "bread", qty: 1, done: false },', '  { name: "apples", qty: 6, done: false }', '];', 'let totalQty = 0;', 'let leftCount = 0;', 'for (const item of groceries) {', '  if (!item.done) {', '    totalQty = totalQty + item.qty;', '    leftCount = leftCount + 1;', '  }', '}', 'console.log(`${leftCount} left to buy, ${totalQty} things total`);') },
        { label: "numbers typed in", code: L('const groceries = [', '  { name: "milk", qty: 2, done: false },', '  { name: "eggs", qty: 12, done: true },', '  { name: "bread", qty: 1, done: false },', '  { name: "apples", qty: 6, done: false }', '];', 'let totalQty = 21;', 'let leftCount = 3;', 'for (const item of groceries) { }', 'console.log(`${leftCount} left to buy, ${totalQty} things total`);') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('for (let i = 0; i < 3; i++) {', '  console.log(i);', '}'),
        options: ["0\n1\n2", "1\n2\n3", "0\n1\n2\n3", "3"], answer: 0,
        explain: "It starts at 0 and stops before 3."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('let total = 0;', 'for (const n of [2, 3, 5]) {', '  total = total + n;', '}', 'console.log(total);'),
        options: ["10", "235", "5", "0"], answer: 0,
        explain: "0 + 2 + 3 + 5 = 10. The running-total pattern."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const list = ["a", "b"];', 'for (let i = 0; i <= list.length; i++) {', '  console.log(list[i]);', '}'),
        options: ["a\nb", "a\nb\nundefined", "a, then a TypeError", "b\nundefined"], answer: 1,
        explain: "`<=` runs one extra time with `i = 2`. `list[2]` is `undefined`. No crash here, just a wrong extra line."
      },
      {
        q: "Which loop hands you each **item** directly?",
        options: ["`for (const item of list)`", "`for (const item in list)`", "`for (let i = 0; i < list.length; i++)`", "`while (list)`"],
        answer: 0,
        explain: "`for...of` gives items. `for...in` gives indexes (as strings!). The classic `for` gives you `i`, and you read `list[i]`."
      }
    ],
    keyIdeas: [
      "`for...of` for each item. Classic `for` when you need the index.",
      "Classic `for` loops over an array use `i < list.length`. `<=` is the off-by-one bug.",
      "Running total: start a `let` at 0 before the loop, add inside it."
    ]
  });

  /* ===================================================================== 2.5 */
  add({
    id: "2.5",
    title: "includes and find",
    building: "HQ checks if an item is already on the list, and finds an item by its name.",
    idea: {
      text: "`includes` answers yes or no: is this value in the array? `find` gives back the **first item that matches a rule**, or `undefined` if none does.",
      example: L(
        'const names = ["milk", "eggs", "bread"];',
        'console.log(names.includes("eggs"));   // true',
        'console.log(names.includes("Eggs"));   // false: exact match only',
        '',
        'const groceries = [',
        '  { name: "milk", qty: 2 },',
        '  { name: "eggs", qty: 12 }',
        '];',
        'const eggs = groceries.find(item => item.name === "eggs");',
        'console.log(eggs);   // {name: \'eggs\', qty: 12}',
        '',
        'const jam = groceries.find(item => item.name === "jam");',
        'console.log(jam);    // undefined'
      ),
      after: L(
        "`item => item.name === \"eggs\"` is a small rule, an [[arrow function]]. Read it as: *for each item, is its name eggs?* `find` asks the rule about each item and stops at the first `true`. Unit 3 covers arrows properly.",
        "",
        "- `includes` uses `===`, so case and spaces matter. Clean text first (Lesson 1.3).",
        "- `find` can give `undefined`. Check before you use it: `if (jam) { ... }`. Skipping this check is a top AI bug.",
        "- `findIndex` gives the position instead, or `-1`."
      )
    },
    tryIt: {
      prompt: L(
        '- Find milk instead. Log its `qty`.',
        "- Log `jam.qty`. Read the error.",
        '- Try `groceries.findIndex(item => item.name === "eggs")`.'
      )
    },
    bug: {
      story: L(
        "Someone typed `\"  Milk \"` into the add box. Milk is already on the list, but Claude's code adds it again. Fix it so it prints:",
        "",
        "`milk is already on the list` then `3`"
      ),
      code: L(
        'const groceries = ["milk", "eggs", "bread"];',
        'const typed = "  Milk ";',
        '',
        'if (groceries.includes(typed)) {',
        '  console.log(`${typed} is already on the list`);',
        '} else {',
        '  groceries.push(typed);',
        '  console.log(`Added ${typed}`);',
        '}',
        'console.log(groceries.length);'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: milk is already on the list", check: R`return logs[0] === "milk is already on the list" || "Printed: " + logs[0];` },
        { name: "The list still has 3 items", check: R`return groceries.length === 3 || "The list has " + groceries.length + " items: " + fmt(groceries);` },
        { name: "New items still get added, cleaned up (\"Jam \" becomes jam)", check: R`const r = runWith({ typed: "Jam " }); return (r.logs[0] === "Added jam" && r.logs[1] === "4") || "Printed: " + JSON.stringify(r.logs);` }
      ],
      hints: [
        "`includes` compares with `===`. Is `\"  Milk \"` exactly equal to `\"milk\"`?",
        "Make a cleaned version first: `const clean = typed.trim().toLowerCase();` Use `clean` everywhere after that."
      ],
      fix: L(
        'const groceries = ["milk", "eggs", "bread"];',
        'const typed = "  Milk ";',
        'const clean = typed.trim().toLowerCase();',
        '',
        'if (groceries.includes(clean)) {',
        '  console.log(`${clean} is already on the list`);',
        '} else {',
        '  groceries.push(clean);',
        '  console.log(`Added ${clean}`);',
        '}',
        'console.log(groceries.length);'
      ),
      explain: "Works, but does the wrong thing: duplicates pile up. Anything a person types needs cleaning before you compare it. AI often forgets, because its test data is always tidy."
    },
    write: {
      task: L(
        "Add to the list the smart way. `typed` is already clean.",
        "- If an item with that name **exists**: add 1 to its `qty`, then print `eggs: 13`.",
        "- If **not**: push `{ name: typed, qty: 1 }`, then print `Added jam`.",
        "",
        "Use `find`. The checker also tries a name that isn't on the list."
      ),
      starter: L(
        'const groceries = [',
        '  { name: "milk", qty: 2 },',
        '  { name: "eggs", qty: 12 }',
        '];',
        'const typed = "eggs";',
        '',
        '// Your code here',
        ''
      ),
      tests: [
        { name: "Eggs: qty goes from 12 to 13", check: R`return groceries[1].qty === 13 || "eggs qty is " + fmt(groceries[1].qty);` },
        { name: "Prints: eggs: 13", check: R`return logs.includes("eggs: 13") || "Printed: " + JSON.stringify(logs);` },
        { name: "Uses `find`", check: R`return /\.find\s*\(/.test(src) || "Use groceries.find(...)";` },
        { name: "Jam (not on the list): prints Added jam, no crash", check: R`const r = runWith({ typed: "jam" }); return (!r.error && r.logs.includes("Added jam")) || (r.error ? r.error.name + ": " + r.error.message : "Printed: " + JSON.stringify(r.logs));` },
        { name: "Milk: prints milk: 3", check: R`const r = runWith({ typed: "milk" }); return r.logs.includes("milk: 3") || "Printed: " + JSON.stringify(r.logs);` }
      ],
      hints: [
        "`const found = groceries.find(item => item.name === typed);` Then use `if (found) { ... } else { ... }`.",
        "In the `if`: `found.qty = found.qty + 1;` and print `${found.name}: ${found.qty}`. In the `else`: `groceries.push({ name: typed, qty: 1 });`"
      ],
      solution: L(
        'const groceries = [',
        '  { name: "milk", qty: 2 },',
        '  { name: "eggs", qty: 12 }',
        '];',
        'const typed = "eggs";',
        '',
        'const found = groceries.find(item => item.name === typed);',
        '',
        'if (found) {',
        '  found.qty = found.qty + 1;',
        '  console.log(`${found.name}: ${found.qty}`);',
        '} else {',
        '  groceries.push({ name: typed, qty: 1 });',
        '  console.log(`Added ${typed}`);',
        '}'
      ),
      after: "`find` gives you the real object from the list, so changing `found.qty` changes the list. Lesson 2.7 looks at why.",
      wrong: [
        { label: "no undefined check (crashes on jam)", code: L('const groceries = [', '  { name: "milk", qty: 2 },', '  { name: "eggs", qty: 12 }', '];', 'const typed = "eggs";', 'const found = groceries.find(item => item.name === typed);', 'found.qty = found.qty + 1;', 'console.log(`${found.name}: ${found.qty}`);') },
        { label: "includes on objects (always false)", code: L('const groceries = [', '  { name: "milk", qty: 2 },', '  { name: "eggs", qty: 12 }', '];', 'const typed = "eggs";', 'if (groceries.includes(typed)) {', '  const found = groceries.find(item => item.name === typed);', '  found.qty += 1;', '  console.log(`${found.name}: ${found.qty}`);', '} else {', '  groceries.push({ name: typed, qty: 1 });', '  console.log(`Added ${typed}`);', '}') },
        { label: "adds \"1\" as a string (121)", code: L('const groceries = [', '  { name: "milk", qty: 2 },', '  { name: "eggs", qty: 12 }', '];', 'const typed = "eggs";', 'const found = groceries.find(item => item.name === typed);', 'if (found) {', '  found.qty = found.qty + "1";', '  console.log(`${found.name}: ${found.qty}`);', '} else {', '  groceries.push({ name: typed, qty: 1 });', '  console.log(`Added ${typed}`);', '}') },
        { label: "loop that always pushes", code: L('const groceries = [', '  { name: "milk", qty: 2 },', '  { name: "eggs", qty: 12 }', '];', 'const typed = "eggs";', 'for (const item of groceries) {', '  if (item.name === typed) { item.qty += 1; console.log(`${item.name}: ${item.qty}`); }', '}', 'groceries.push({ name: typed, qty: 1 });') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: 'console.log(["milk", "eggs"].includes("Milk"));',
        options: ["true", "false", "Milk", "undefined"], answer: 1,
        explain: "`includes` compares with `===`. `\"Milk\"` and `\"milk\"` are different strings."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const list = [{ name: "milk" }];', 'const found = list.find(i => i.name === "jam");', 'console.log(found);'),
        options: ["undefined", "null", "[]", "false"], answer: 0,
        explain: "When nothing matches, `find` gives `undefined`."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const list = [', '  { n: "a", q: 1 },', '  { n: "b", q: 2 },', '  { n: "b", q: 3 }', '];', 'console.log(list.find(x => x.n === "b").q);'),
        options: ["2", "3", "[2, 3]", "undefined"], answer: 0,
        explain: "`find` stops at the **first** match. To get all matches, use `filter` (next lesson)."
      },
      {
        q: "AI code says `groceries.find(i => i.name === typed).qty += 1;` What's the risk?",
        options: ["If nothing matches, `find` gives `undefined` and the line throws a `TypeError`", "None: `find` always returns an item", "It adds 1 to every item", "It changes the name"],
        answer: 0,
        explain: "Always ask: *what if `find` finds nothing?* Store the result, then check it with `if`."
      }
    ],
    keyIdeas: [
      "`includes` = yes/no for exact values. Clean typed text before comparing.",
      "`find` = the first matching item, or `undefined`.",
      "Always handle the `undefined` case before reading a property of a `find` result."
    ]
  });

  /* ===================================================================== 2.6 */
  add({
    id: "2.6",
    title: "filter and map",
    building: "HQ splits the list into \"still to buy\" and \"done\", and makes labels to show.",
    idea: {
      text: "`filter` keeps the items that pass a rule: a new array with the same or fewer items. `map` turns every item into something new: a new array of the same length. **Neither changes the original.**",
      example: L(
        'const groceries = [',
        '  { name: "milk", qty: 2, done: false },',
        '  { name: "eggs", qty: 12, done: true },',
        '  { name: "bread", qty: 1, done: false }',
        '];',
        '',
        'const toBuy = groceries.filter(item => !item.done);',
        'console.log(toBuy.length);       // 2',
        '',
        'const labels = toBuy.map(item => `${item.qty} x ${item.name}`);',
        'console.log(labels);             // [\'2 x milk\', \'1 x bread\']',
        'console.log(labels.join(", "));  // 2 x milk, 1 x bread',
        'console.log(groceries.length);   // still 3'
      ),
      after: L(
        "- A `filter` rule gives `true` (keep) or `false` (drop).",
        "- A `map` rule gives the new value for each item.",
        "- `.join(\", \")` glues an array into one string.",
        "- You can chain them: `groceries.filter(...).map(...)`.",
        "",
        "Which one? **One** item: `find`. **Some** items: `filter`. **Every** item, changed: `map`. **Yes/no**: `includes`."
      )
    },
    tryIt: {
      prompt: L(
        "- Make a `done` list: `groceries.filter(item => item.done)`.",
        "- Change the label to `${item.name.toUpperCase()}`.",
        "- Chain: `groceries.filter(item => !item.done).map(item => item.name)`."
      )
    },
    bug: {
      story: "Claude's code should show only what's left to buy. It prints all 3 items. Fix it so it prints `2 left to buy: milk, bread`.",
      code: L(
        'const groceries = [',
        '  { name: "milk", done: false },',
        '  { name: "eggs", done: true },',
        '  { name: "bread", done: false }',
        '];',
        '',
        '// Show only what\'s left to buy',
        'groceries.filter(item => !item.done);',
        'const labels = groceries.map(item => item.name);',
        '',
        'console.log(`${labels.length} left to buy: ${labels.join(", ")}`);'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: 2 left to buy: milk, bread", check: R`return logs[0] === "2 left to buy: milk, bread" || "Printed: " + logs[0];` },
        { name: "The full list still has 3 items", check: R`return groceries.length === 3 || "groceries has " + groceries.length + " items";` }
      ],
      hints: [
        "`filter` makes a **new** array. Where does that new array go on line 8?",
        "Store it: `const toBuy = groceries.filter(item => !item.done);` Then map over `toBuy`, not `groceries`."
      ],
      fix: L(
        'const groceries = [',
        '  { name: "milk", done: false },',
        '  { name: "eggs", done: true },',
        '  { name: "bread", done: false }',
        '];',
        '',
        '// Show only what\'s left to buy',
        'const toBuy = groceries.filter(item => !item.done);',
        'const labels = toBuy.map(item => item.name);',
        '',
        'console.log(`${labels.length} left to buy: ${labels.join(", ")}`);'
      ),
      explain: "Same trap as `.trim()` in Lesson 1.3: `filter` gives back a new array and leaves the original alone. A `filter` or `map` line that doesn't store its result does nothing at all."
    },
    write: {
      task: L(
        "Evan's checklist. Below the list:",
        "1. Make `stillToDo`: an array of the **task names** that aren't done. (`filter`, then `map`.)",
        "2. Make `allDone`: `true` when `stillToDo` is empty.",
        "3. If `allDone`, print `Evan is all done!` Otherwise print `Evan still needs to: unload dishwasher, homework`.",
        "",
        "Don't change `evanChores`."
      ),
      starter: L(
        'const evanChores = [',
        '  { task: "make bed", done: true },',
        '  { task: "unload dishwasher", done: false },',
        '  { task: "homework", done: false },',
        '  { task: "pack lunch", done: true }',
        '];',
        '',
        '// Your code here',
        ''
      ),
      tests: [
        { name: "`stillToDo` is [\"unload dishwasher\", \"homework\"]", check: same("stillToDo", ["unload dishwasher", "homework"], "stillToDo") },
        { name: "`allDone` is false", check: R`return allDone === false || "allDone is " + fmt(allDone);` },
        { name: "Prints: Evan still needs to: unload dishwasher, homework", check: R`return logs.includes("Evan still needs to: unload dishwasher, homework") || "Printed: " + JSON.stringify(logs);` },
        { name: "Uses `filter` and `map`", check: R`return (/\.filter\s*\(/.test(src) && /\.map\s*\(/.test(src)) || "Use .filter(...) then .map(...)";` },
        { name: "`evanChores` is unchanged", check: R`return (evanChores.length === 4 && evanChores.filter(c => c.done).length === 2) || "evanChores changed: " + fmt(evanChores);` },
        { name: "When every chore is done, prints: Evan is all done!", check: R`const r = runEdited(c => c.split("done: false").join("done: true")); return (JSON.stringify(r.logs) === JSON.stringify(["Evan is all done!"])) || "Printed: " + JSON.stringify(r.logs);` }
      ],
      hints: [
        "Chain them: `evanChores.filter(chore => !chore.done).map(chore => chore.task)`. Empty means `length === 0`.",
        "`const allDone = stillToDo.length === 0;` Then `if (allDone) { ... } else { ... }` with `stillToDo.join(\", \")` in a template literal."
      ],
      solution: L(
        'const evanChores = [',
        '  { task: "make bed", done: true },',
        '  { task: "unload dishwasher", done: false },',
        '  { task: "homework", done: false },',
        '  { task: "pack lunch", done: true }',
        '];',
        '',
        'const stillToDo = evanChores',
        '  .filter(chore => !chore.done)',
        '  .map(chore => chore.task);',
        'const allDone = stillToDo.length === 0;',
        '',
        'if (allDone) {',
        '  console.log("Evan is all done!");',
        '} else {',
        '  console.log(`Evan still needs to: ${stillToDo.join(", ")}`);',
        '}'
      ),
      wrong: [
        { label: "filter keeps the done ones", code: L('const evanChores = [', '  { task: "make bed", done: true },', '  { task: "unload dishwasher", done: false },', '  { task: "homework", done: false },', '  { task: "pack lunch", done: true }', '];', 'const stillToDo = evanChores.filter(chore => chore.done).map(chore => chore.task);', 'const allDone = stillToDo.length === 0;', 'if (allDone) { console.log("Evan is all done!"); } else { console.log(`Evan still needs to: ${stillToDo.join(", ")}`); }') },
        { label: "no map: joins objects", code: L('const evanChores = [', '  { task: "make bed", done: true },', '  { task: "unload dishwasher", done: false },', '  { task: "homework", done: false },', '  { task: "pack lunch", done: true }', '];', 'const stillToDo = evanChores.filter(chore => !chore.done);', 'const allDone = stillToDo.length === 0;', 'if (allDone) { console.log("Evan is all done!"); } else { console.log(`Evan still needs to: ${stillToDo.join(", ")}`); }') },
        { label: "allDone typed in", code: L('const evanChores = [', '  { task: "make bed", done: true },', '  { task: "unload dishwasher", done: false },', '  { task: "homework", done: false },', '  { task: "pack lunch", done: true }', '];', 'const stillToDo = evanChores.filter(chore => !chore.done).map(chore => chore.task);', 'const allDone = false;', 'if (allDone) { console.log("Evan is all done!"); } else { console.log(`Evan still needs to: ${stillToDo.join(", ")}`); }') },
        { label: "!stillToDo (an empty array is truthy)", code: L('const evanChores = [', '  { task: "make bed", done: true },', '  { task: "unload dishwasher", done: false },', '  { task: "homework", done: false },', '  { task: "pack lunch", done: true }', '];', 'const stillToDo = evanChores.filter(chore => !chore.done).map(chore => chore.task);', 'const allDone = !stillToDo;', 'if (allDone) { console.log("Evan is all done!"); } else { console.log(`Evan still needs to: ${stillToDo.join(", ")}`); }') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: 'console.log([1, 2, 3].map(n => n * 2));',
        options: ["[2, 4, 6]", "[1, 2, 3]", "12", "[2, 4, 6, 8]"], answer: 0,
        explain: "`map` runs the rule on each item and collects the results."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const nums = [5, 12, 3];', 'const big = nums.filter(n => n > 4);', 'console.log(big, nums.length);'),
        options: ["[5, 12] 3", "[5, 12] 2", "[12] 3", "[3] 3"], answer: 0,
        explain: "`filter` keeps 5 and 12 in a new array. The original still has 3 items."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const nums = [1, 2, 3];', 'nums.map(n => n * 10);', 'console.log(nums);'),
        options: ["[10, 20, 30]", "[1, 2, 3]", "undefined", "60"], answer: 1,
        explain: "`map` returned a new array, but nothing stored it. `nums` never changed."
      },
      {
        q: "You want **the one** grocery item named \"eggs\". Which method?",
        options: ["`find`", "`filter`", "`map`", "`includes`"], answer: 0,
        explain: "`find` gives the item itself. `filter` would give an array holding it."
      }
    ],
    keyIdeas: [
      "`filter` keeps some items. `map` changes every item. Both give a **new** array.",
      "A `filter` or `map` whose result isn't stored does nothing.",
      "Pick by the question: one item `find`, some items `filter`, every item changed `map`, yes/no `includes`."
    ]
  });

  /* ===================================================================== 2.7 */
  add({
    id: "2.7",
    title: "Copy vs change",
    building: "HQ makes a copy of the list for a shopping trip without wrecking the real one.",
    idea: {
      text: "A variable doesn't hold an array or object itself. It holds a [[reference]]: an arrow pointing at one shared thing. Copy the variable, and you copy the arrow, not the list.",
      example: L(
        'const groceries = ["milk", "eggs"];',
        'const trip = groceries;           // same list, two names',
        'trip.push("candy");',
        'console.log(groceries);           // [\'milk\', \'eggs\', \'candy\']  surprise!',
        '',
        'const safeTrip = [...groceries];  // a real copy',
        'safeTrip.push("gum");',
        'console.log(groceries.length);    // 3: unchanged',
        'console.log(safeTrip.length);     // 4'
      ),
      after: L(
        "- `[...arr]` copies an array. `{ ...obj }` copies an object. The `...` is called [[spread]].",
        "- Copy and change in one go: `{ ...item, done: true }`.",
        "- Spread copies **one level**. Objects inside a copied array are still shared.",
        "- These change the original (they [[mutate]]): `push`, `pop`, `splice`, `sort`, `reverse`.",
        "- These make something new: `map`, `filter`, `slice`, spread, `toSorted`."
      )
    },
    tryIt: {
      prompt: L(
        "- Swap `[...groceries]` for `groceries` on line 6. What changes?",
        '- Try objects: `const a = { qty: 1 }; const b = a; b.qty = 9; console.log(a.qty);`',
        "- Now with `const b = { ...a };` instead."
      )
    },
    bug: {
      story: "Claude added an A-Z view of the list. But now the list itself is out of order: the \"added order\" is gone. Fix it so `groceries` keeps its order.",
      code: L(
        'const groceries = ["milk", "eggs", "apples", "bread"]; // in the order added',
        '',
        'const alphabetical = groceries.sort();',
        '',
        'console.log("A-Z:", alphabetical);',
        'console.log("Added order:", groceries);'
      ),
      tests: [
        NO_ERRORS,
        { name: "`alphabetical` is apples, bread, eggs, milk", check: same("alphabetical", ["apples", "bread", "eggs", "milk"], "alphabetical") },
        { name: "`groceries` keeps its order: milk, eggs, apples, bread", check: same("groceries", ["milk", "eggs", "apples", "bread"], "groceries") }
      ],
      hints: [
        "`sort` is on the list of methods that change the original. What could you sort instead?",
        "Sort a copy: `[...groceries].sort()`. (Newer browsers also have `groceries.toSorted()`.)"
      ],
      fix: L(
        'const groceries = ["milk", "eggs", "apples", "bread"]; // in the order added',
        '',
        'const alphabetical = [...groceries].sort();',
        '',
        'console.log("A-Z:", alphabetical);',
        'console.log("Added order:", groceries);'
      ),
      explain: "`sort` sorts **in place** and hands back the same array. So `alphabetical` and `groceries` were one list with two names. Changing data you shouldn't is one of the hardest AI bugs to spot, because the broken thing is somewhere else."
    },
    write: {
      task: L(
        "Make copies without touching the originals:",
        "1. `checked`: a copy of `item` with `done: true`.",
        '2. `bigger`: a copy of `list` with `"bread"` added at the end.',
        "3. Print `item.done` then `checked.done`. Expect `false`, then `true`.",
        "",
        "`item` and `list` must stay exactly as they are."
      ),
      starter: L(
        'const item = { name: "milk", qty: 2, done: false };',
        'const list = ["milk", "eggs"];',
        '',
        '// Your code here',
        ''
      ),
      tests: [
        { name: "`checked` is milk, qty 2, done true", check: R`return (checked.name === "milk" && checked.qty === 2 && checked.done === true) || "checked is " + fmt(checked);` },
        { name: "`item` is unchanged (done: false)", check: R`return item.done === false || "item changed: " + fmt(item);` },
        { name: "`checked` is a separate object", check: R`return checked !== item || "checked and item are the same object";` },
        { name: "`bigger` is milk, eggs, bread", check: same("bigger", ["milk", "eggs", "bread"], "bigger") },
        { name: "`list` is unchanged", check: same("list", ["milk", "eggs"], "list") },
        { name: "Prints false, then true", check: R`return (logs[0] === "false" && logs[1] === "true") || "Printed: " + JSON.stringify(logs);` }
      ],
      hints: [
        "Use spread for both: `{ ...item }` and `[...list]`. You can add things inside the braces or brackets.",
        "`const checked = { ...item, done: true };` and `const bigger = [...list, \"bread\"];`"
      ],
      solution: L(
        'const item = { name: "milk", qty: 2, done: false };',
        'const list = ["milk", "eggs"];',
        '',
        'const checked = { ...item, done: true };',
        'const bigger = [...list, "bread"];',
        '',
        'console.log(item.done);',
        'console.log(checked.done);'
      ),
      wrong: [
        { label: "checked = item (shared)", code: L('const item = { name: "milk", qty: 2, done: false };', 'const list = ["milk", "eggs"];', 'const checked = item;', 'checked.done = true;', 'const bigger = [...list, "bread"];', 'console.log(item.done);', 'console.log(checked.done);') },
        { label: "bigger = list, then push", code: L('const item = { name: "milk", qty: 2, done: false };', 'const list = ["milk", "eggs"];', 'const checked = { ...item, done: true };', 'const bigger = list;', 'bigger.push("bread");', 'console.log(item.done);', 'console.log(checked.done);') },
        { label: "bigger = list.push(...) (a number)", code: L('const item = { name: "milk", qty: 2, done: false };', 'const list = ["milk", "eggs"];', 'const checked = { ...item, done: true };', 'const bigger = list.push("bread");', 'console.log(item.done);', 'console.log(checked.done);') },
        { label: "spread in the wrong order (done: false wins)", code: L('const item = { name: "milk", qty: 2, done: false };', 'const list = ["milk", "eggs"];', 'const checked = { done: true, ...item };', 'const bigger = [...list, "bread"];', 'console.log(item.done);', 'console.log(checked.done);') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const a = { qty: 1 };', 'const b = a;', 'b.qty = 5;', 'console.log(a.qty);'),
        options: ["1", "5", "undefined", "TypeError"], answer: 1,
        explain: "`b = a` copies the reference. There's one object with two names."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const a = [1, 2];', 'const b = [...a];', 'b.push(3);', 'console.log(a.length, b.length);'),
        options: ["2 3", "3 3", "2 2", "3 2"], answer: 0,
        explain: "Spread made a real copy, so only `b` grew."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const item = { name: "milk", qty: 2 };', 'const more = { ...item, qty: 5 };', 'console.log(item.qty, more.qty);'),
        options: ["2 5", "5 5", "2 2", "5 2"], answer: 0,
        explain: "The copy gets `qty: 5`, because later properties win. `item` stays at 2."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const list = ["b", "a"];', 'const x = list.push("c");', 'console.log(x);'),
        options: ["['b', 'a', 'c']", "3", "c", "undefined"], answer: 1,
        explain: "`push` gives back the **new length**, not the array. A common AI slip: `const newList = list.push(x)`."
      },
      {
        q: "Which of these changes the original array?",
        options: ["`sort`", "`map`", "`filter`", "`[...arr]`"], answer: 0,
        explain: "`sort`, `reverse`, `push`, `pop` and `splice` change the original. Copy first if you need the original kept."
      }
    ],
    keyIdeas: [
      "Arrays and objects are shared by reference. `b = a` doesn't copy.",
      "Copy with spread: `[...arr]`, `{ ...obj, change: x }`.",
      "`sort`, `reverse`, `push`, `pop` and `splice` change the original. Watch for them in AI code."
    ]
  });

  /* ===================================================================== 2.8 */
  add({
    id: "2.8",
    title: "Reading AI-style data code",
    building: "You can read the short, packed data code Claude writes for HQ, line by line.",
    idea: {
      text: "AI code packs a lot into one line. Four shortcuts cover most of it:",
      example: L(
        'const item = { name: "eggs", qty: 12, store: { aisle: 3 } };',
        '',
        '// 1. Destructuring: pull properties out into variables',
        'const { name, qty } = item;      // same as: const name = item.name; ...',
        '',
        '// 2. Optional chaining ?. : stops at undefined instead of crashing',
        'console.log(item.store?.aisle);  // 3',
        'console.log(item.brand?.label);  // undefined (no error)',
        '',
        '// 3. Nullish ?? : a fallback only for null or undefined',
        'console.log(item.notes ?? "no notes");  // no notes',
        'console.log(0 ?? 5, 0 || 5);            // 0 5',
        '',
        '// 4. Ternary: if/else as one expression',
        'const label = qty > 1 ? `${qty} ${name}` : name;',
        'console.log(label);              // 12 eggs'
      ),
      after: L(
        "- [[destructuring|Destructuring]] works for arrays too: `const [first, second] = list;`",
        "- [[optional chaining|`?.`]] hides missing data. Good for data that's truly optional. But if something **must** be there, a crash is more honest than a silent `undefined`.",
        "- [[nullish coalescing|`??`]] vs `||`: `||` replaces any falsy value, including `0` and `\"\"`. `??` only replaces `null` and `undefined`. It's the clean fix for Lesson 1.7's 0-points bug.",
        "- [[ternary|Ternary]] `cond ? a : b` reads *if cond then a, else b*. Nested ternaries are hard to read. It's fine to rewrite them as `if`/`else`.",
        "",
        "Reading tip: read the **right side** of `=` first, then see where it lands."
      )
    },
    tryIt: {
      prompt: L(
        "- Delete `store: { aisle: 3 }` from `item`. What does line 7 print now?",
        "- Change `qty` to `1` in `item`. What's the label?",
        "- Try `const [first, second] = [\"milk\", \"bread\"]; console.log(second);`"
      )
    },
    bug: {
      story: L(
        "Screen time setting: `0` means *no screen time today*. If the setting is missing, the default is 30 minutes. Evan is set to 0, but HQ says 30. Fix it.",
        "",
        "Expected: `Evan: 0 min of screen time`"
      ),
      code: L(
        'const settings = { kid: "Evan", screenTime: 0 };  // 0 = none today',
        '',
        'const minutes = settings.screenTime || 30;  // 30 if not set',
        'console.log(`${settings.kid}: ${minutes} min of screen time`);'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: Evan: 0 min of screen time", check: R`return logs[0] === "Evan: 0 min of screen time" || "Printed: " + logs[0];` },
        { name: "With no setting, still defaults to 30", check: R`const r = runEdited(c => c.replace(", screenTime: 0", "")); return r.logs[0] === "Evan: 30 min of screen time" || "Printed: " + r.logs[0];` },
        { name: "With 45, prints 45", check: R`const r = runEdited(c => c.replace("screenTime: 0", "screenTime: 45")); return r.logs[0] === "Evan: 45 min of screen time" || "Printed: " + r.logs[0];` }
      ],
      hints: [
        "`||` replaces every falsy value. Is `0` falsy?",
        "Swap `||` for `??`. It only falls back when the value is `null` or `undefined`."
      ],
      fix: L(
        'const settings = { kid: "Evan", screenTime: 0 };  // 0 = none today',
        '',
        'const minutes = settings.screenTime ?? 30;  // 30 if not set',
        'console.log(`${settings.kid}: ${minutes} min of screen time`);'
      ),
      explain: "`x || default` is very common in AI code, and usually written before `??` existed. Whenever the value could be `0`, `\"\"` or `false` on purpose, it should be `??`."
    },
    write: {
      task: L(
        "Write an item label using all four shortcuts:",
        "1. Destructure `name` and `qty` from `item`.",
        "2. `aisle`: the store aisle, or `\"unknown\"` if there's no store info. (Use `?.` and `??`.)",
        "3. `unit`: `\"bag\"` when `qty` is 1, otherwise `\"bags\"`. (Use a ternary.)",
        "4. Print: `1 bag of apples (aisle 7)`",
        "",
        "The checker changes `item` to test other cases."
      ),
      starter: L(
        'const item = { name: "apples", qty: 1, store: { aisle: 7 } };',
        '',
        '// Your code here',
        ''
      ),
      tests: [
        { name: "Destructures `name` and `qty`", check: R`return /(const|let)\s*\{[^}]*\bname\b[^}]*\}\s*=\s*item/.test(src) && /(const|let)\s*\{[^}]*\bqty\b[^}]*\}\s*=\s*item/.test(src) || "Use const { name, qty } = item;";` },
        { name: "Uses `?.` and `??`", check: R`return (/\?\./.test(src) && /\?\?/.test(src)) || "Use ?. for the store and ?? for the fallback";` },
        { name: "Prints: 1 bag of apples (aisle 7)", check: R`return logs.includes("1 bag of apples (aisle 7)") || "Printed: " + JSON.stringify(logs);` },
        { name: "3 apples: 3 bags of apples (aisle 7)", check: R`const r = runEdited(c => c.replace("qty: 1,", "qty: 3,")); return r.logs.includes("3 bags of apples (aisle 7)") || "Printed: " + JSON.stringify(r.logs) + (r.error ? " " + r.error.message : "");` },
        { name: "No store info: 1 bag of apples (aisle unknown)", check: R`const r = runEdited(c => c.replace(", store: { aisle: 7 }", "")); return r.logs.includes("1 bag of apples (aisle unknown)") || (r.error ? r.error.name + ": " + r.error.message : "Printed: " + JSON.stringify(r.logs));` }
      ],
      hints: [
        "`const { name, qty } = item;` then `const aisle = item.store?.aisle ?? \"unknown\";`",
        "`const unit = qty === 1 ? \"bag\" : \"bags\";` then print `${qty} ${unit} of ${name} (aisle ${aisle})`."
      ],
      solution: L(
        'const item = { name: "apples", qty: 1, store: { aisle: 7 } };',
        '',
        'const { name, qty } = item;',
        'const aisle = item.store?.aisle ?? "unknown";',
        'const unit = qty === 1 ? "bag" : "bags";',
        '',
        'console.log(`${qty} ${unit} of ${name} (aisle ${aisle})`);'
      ),
      after: "That's Unit 2: arrays, objects, loops, and the methods AI reaches for. You can now read most data-handling code line by line.",
      wrong: [
        { label: "no ?. (crashes without store)", code: L('const item = { name: "apples", qty: 1, store: { aisle: 7 } };', 'const { name, qty } = item;', 'const aisle = item.store.aisle ?? "unknown";', 'const unit = qty === 1 ? "bag" : "bags";', 'console.log(`${qty} ${unit} of ${name} (aisle ${aisle})`);') },
        { label: "ternary backwards", code: L('const item = { name: "apples", qty: 1, store: { aisle: 7 } };', 'const { name, qty } = item;', 'const aisle = item.store?.aisle ?? "unknown";', 'const unit = qty === 1 ? "bags" : "bag";', 'console.log(`${qty} ${unit} of ${name} (aisle ${aisle})`);') },
        { label: "no fallback (aisle undefined)", code: L('const item = { name: "apples", qty: 1, store: { aisle: 7 } };', 'const { name, qty } = item;', 'const aisle = item.store?.aisle;', 'const unit = qty === 1 ? "bag" : "bags";', 'console.log(`${qty} ${unit} of ${name} (aisle ${aisle})`);') },
        { label: "unit typed in", code: L('const item = { name: "apples", qty: 1, store: { aisle: 7 } };', 'const { name, qty } = item;', 'const aisle = item.store?.aisle ?? "unknown";', 'console.log(`${qty} bag of ${name} (aisle ${aisle})`);') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const { qty } = { name: "milk", qty: 2 };', 'console.log(qty);'),
        options: ["2", "undefined", "{qty: 2}", "milk"], answer: 0,
        explain: "Destructuring makes a variable `qty` from the property with the same name."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const item = { name: "milk" };', 'console.log(item.store?.aisle);'),
        options: ["undefined", "a TypeError", "null", "milk"], answer: 0,
        explain: "`item.store` is `undefined`, so `?.` stops there and gives `undefined`. Without `?.` this would throw."
      },
      {
        type: "predict", q: "What will this print?",
        code: 'console.log(0 || 5, 0 ?? 5);',
        options: ["5 0", "0 5", "5 5", "0 0"], answer: 0,
        explain: "`||` treats 0 as falsy and falls back to 5. `??` keeps 0, because 0 isn't `null` or `undefined`."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const n = 1;', 'console.log(n === 1 ? "item" : "items");'),
        options: ["item", "items", "true", "1"], answer: 0,
        explain: "The condition is true, so the ternary gives the first value."
      },
      {
        q: "When is `?.` a bad idea?",
        options: ["When the value **must** exist: it hides a real bug as a quiet `undefined`", "Never: always use it", "With numbers", "Inside template literals"], answer: 0,
        explain: "If a missing value means something is broken, you want the crash, so you find out."
      }
    ],
    keyIdeas: [
      "Destructuring `const { a, b } = obj` is shorthand for reading properties into variables.",
      "`?.` stops at missing data. `??` gives a fallback only for `null`/`undefined`. `||` also replaces `0` and `\"\"`.",
      "Ternary `cond ? a : b` is a one-line if/else. Read the right side of `=` first."
    ]
  });
})();
