/* Unit 1: Basics
   Authoring notes:
   - Code samples use L('line', 'line') with single-quoted lines, so backticks and ${} stay literal.
   - Test checks use R`...` (String.raw), so regex backslashes stay as written.
     Inside a check you get: logs, entries, errors, src, runWith(vars), runEdited(fn), fmt.
     Return true to pass, or a string that explains what's wrong.
   - Avoid global names that clash with browser globals (name, status, top, parent, length).
*/
(function () {
  const L = JSC.lines;
  const R = String.raw;
  const add = JSC.course.addLesson;

  const NO_ERRORS = { name: "No errors", check: R`return errors.length === 0 || "There's still an error: " + errors[0].name + ": " + errors[0].message;` };

  /* ===================================================================== 1.1 */
  add({
    id: "1.1",
    title: "Where JS lives",
    building: "HQ's first sign of life: when the page loads, it says hello in the console.",
    idea: {
      text: L(
        "JavaScript runs **inside the page**. The browser reads your HTML from top to bottom. When it reaches a `<script>` tag, it runs that code.",
        "",
        "```",
        '<script src="app.js" defer></script>',
        "```",
        "",
        "`defer` means: *download now, run after the HTML is ready.* Then your code can find the page's elements. AI almost always adds it. If it's missing, check where the script tag sits.",
        "",
        "Code runs **one line at a time, top to bottom**. `console.log()` prints a value to the [[console]]. On a real page you see it in DevTools: `Cmd` + `Option` + `J` in Chrome. Here, it shows under the editor."
      ),
      example: L(
        '// HQ says hello when the page loads',
        'console.log("Nitecki HQ ready");',
        'console.log("Lists loaded: 0");',
        'console.warn("No grocery items yet");'
      ),
      after: "`//` starts a [[comment]]: JavaScript skips the rest of that line. `console.warn()` prints a yellow warning. `console.error()` prints a red error."
    },
    tryIt: {
      prompt: L(
        "Change the code and press **Run**. One at a time:",
        "- Change a message to your own words.",
        '- Add a line: `console.error("Out of milk!");`',
        "- Put `//` in front of a line. What happens to it?"
      )
    },
    bug: {
      story: L(
        "Claude wrote the HQ startup log. It should print **4 lines**. Run it: one line shows, then an error. Find the bug and fix it.",
        "",
        "> Read the red error first. It names the problem and the line."
      ),
      code: L(
        'console.log("Nitecki HQ ready");',
        'console.lg("Loading grocery list...");',
        'console.log("Loading pantry...");',
        'console.log("All lists loaded");'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints all 4 lines", check: R`return logs.length === 4 || "Printed " + logs.length + " line(s), expected 4";` },
        { name: 'Line 2 says "Loading grocery list..."', check: R`return logs[1] === "Loading grocery list..." || "Line 2 is: " + logs[1];` }
      ],
      hints: [
        "Read the error: something `is not a function`. Which word on line 2 looks different from the other lines?",
        "`console.lg` is a typo. The real name is `console.log`. One missing letter, and JavaScript can't find it."
      ],
      fix: L(
        'console.log("Nitecki HQ ready");',
        'console.log("Loading grocery list...");',
        'console.log("Loading pantry...");',
        'console.log("All lists loaded");'
      ),
      explain: "One typo stopped **everything after it**. An error ends the script right there, so lines 3 and 4 never ran. When AI code \"does nothing\", check the console for an error first."
    },
    write: {
      task: L(
        "Write the HQ startup banner yourself. Print these 3 lines, in this order:",
        "1. `Nitecki HQ ready` as a normal log",
        "2. `Family: Beth, Nick, Zoe, Evan` as a normal log",
        "3. `Grocery list is empty` as a **warning**",
        "",
        "Spelling and capitals must match exactly."
      ),
      starter: "// Write your 3 lines below\n",
      tests: [
        { name: "Line 1 is a log: Nitecki HQ ready", check: R`const e = entries[0]; return (e && e.type === "log" && e.text === "Nitecki HQ ready") || "Line 1 should be: console.log(\"Nitecki HQ ready\")";` },
        { name: "Line 2 is a log: Family: Beth, Nick, Zoe, Evan", check: R`const e = entries[1]; return (e && e.type === "log" && e.text === "Family: Beth, Nick, Zoe, Evan") || "Line 2 is: " + (e ? e.text : "(missing)");` },
        { name: "Line 3 is a warning: Grocery list is empty", check: R`const e = entries[2]; return (e && e.type === "warn" && e.text === "Grocery list is empty") || (e && e.type !== "warn" ? "Line 3 should use console.warn()" : "Line 3 is: " + (e ? e.text : "(missing)"));` },
        { name: "Exactly 3 lines", check: R`return entries.length === 3 || "Printed " + entries.length + " line(s)";` }
      ],
      hints: [
        "You need three lines of code. Each one starts with `console.`",
        'Lines 1 and 2 use `console.log("...")`. Line 3 uses `console.warn("...")`. Copy the text exactly.'
      ],
      solution: L(
        'console.log("Nitecki HQ ready");',
        'console.log("Family: Beth, Nick, Zoe, Evan");',
        'console.warn("Grocery list is empty");'
      ),
      after: "That's a whole working script. Short, but real.",
      wrong: [
        { label: "all logs, no warn", code: L('console.log("Nitecki HQ ready");', 'console.log("Family: Beth, Nick, Zoe, Evan");', 'console.log("Grocery list is empty");') },
        { label: "wrong capitals", code: L('console.log("nitecki HQ ready");', 'console.log("Family: Beth, Nick, Zoe, Evan");', 'console.warn("Grocery list is empty");') },
        { label: "two messages in one log", code: L('console.log("Nitecki HQ ready", "Family: Beth, Nick, Zoe, Evan");', 'console.warn("Grocery list is empty");') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('console.log("A");', '// console.log("B");', 'console.log("C");'),
        options: ["A\nB\nC", "A\nC", "C\nA", "B"],
        answer: 1,
        explain: "`//` turns line 2 into a comment, so it never runs."
      },
      {
        q: "What does `defer` on a script tag do?",
        options: ["Runs the script after the HTML is ready", "Makes the script run faster", "Skips the script if it has an error", "Runs the script twice"],
        answer: 0,
        explain: "`defer` downloads the script right away but waits to run it until the HTML is parsed, so the page's elements exist."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('console.log("one");', 'consol.log("two");', 'console.log("three");'),
        options: ["one\ntwo\nthree", "one, then an error", "Just an error. Nothing prints.", "one\nthree"],
        answer: 1,
        verify: { logs: ["one"], errorName: "ReferenceError" },
        explain: "Line 1 runs. Line 2 throws a `ReferenceError`: `consol` doesn't exist. The error stops the script, so line 3 never runs."
      },
      {
        q: "Where do you see `console.log()` output on a real web page?",
        options: ["In the DevTools Console", "On the page itself", "In the HTML source", "In a pop-up"],
        answer: 0,
        explain: "Console output is for developers. Open DevTools (`Cmd` + `Option` + `J` in Chrome) to see it."
      }
    ],
    keyIdeas: [
      "A `<script>` tag runs JavaScript. `defer` waits until the HTML is ready.",
      "Code runs top to bottom, one line at a time. An error stops everything after it.",
      "`console.log()` prints to the Console, not the page. When code \"does nothing\", check the Console first."
    ]
  });

  /* ===================================================================== 1.2 */
  add({
    id: "1.2",
    title: "let and const",
    building: "HQ remembers its own name and counts the items you add.",
    idea: {
      text: L(
        "A [[variable]] is a labeled box for a value.",
        "- `const` makes a box you **can't refill**.",
        "- `let` makes a box you **can refill** later.",
        "",
        "Use `const` by default. Switch to `let` only when the value has to change, like a counter."
      ),
      example: L(
        'const appName = "Nitecki HQ";',
        'let itemCount = 0;',
        '',
        'itemCount = itemCount + 1;  // added milk',
        'itemCount = itemCount + 1;  // added eggs',
        '',
        'console.log(appName, itemCount);'
      ),
      after: L(
        "Give `console.log()` several values with commas: it prints them with spaces between.",
        "",
        "You'll see `var` in old code and some AI code. It's the old way to make a variable. Read it like `let`, but write `let` or `const`.",
        "",
        "Names use [[camelCase]]: `itemCount`, not `item_count` or `item-count`."
      )
    },
    tryIt: {
      prompt: L(
        "- Add one more item: `itemCount = itemCount + 1;`",
        "- Try `itemCount += 1;` It's a short way to write the same thing.",
        '- Add `appName = "HQ";` on a new line. Run and read the error.'
      )
    },
    bug: {
      story: "Claude wrote a counter for items added. Run it: it crashes on line 5. Fix it so it prints `Nitecki HQ items added: 2`.",
      code: L(
        'const appName = "Nitecki HQ";',
        'const itemsAdded = 0;',
        '',
        'console.log("Adding milk...");',
        'itemsAdded = itemsAdded + 1;',
        'console.log("Adding eggs...");',
        'itemsAdded = itemsAdded + 1;',
        '',
        'console.log(appName, "items added:", itemsAdded);'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: Nitecki HQ items added: 2", check: R`return logs[logs.length - 1] === "Nitecki HQ items added: 2" || "Last line is: " + logs[logs.length - 1];` },
        { name: "`appName` is still a `const`", check: R`return /const\s+appName\b/.test(src) || "appName never changes, so keep it const";` }
      ],
      hints: [
        "The error says `Assignment to constant variable`. Which variable gets a new value?",
        "`itemsAdded` changes, so it can't be `const`. Change `const` to `let` on line 2 only."
      ],
      fix: L(
        'const appName = "Nitecki HQ";',
        'let itemsAdded = 0;',
        '',
        'console.log("Adding milk...");',
        'itemsAdded = itemsAdded + 1;',
        'console.log("Adding eggs...");',
        'itemsAdded = itemsAdded + 1;',
        '',
        'console.log(appName, "items added:", itemsAdded);'
      ),
      explain: "`const` means *this box never gets a new value*. A counter changes, so it needs `let`. AI often uses `const` for everything, then tries to change one. The error tells you which."
    },
    write: {
      task: L(
        "Evan leaves for practice. Write code that:",
        '1. Makes a `const` named `familyName` with the value `"Nitecki"`.',
        "2. Makes a `let` named `peopleHome` with the value `4`.",
        "3. Takes 1 away from `peopleHome`. (Don't just type 3!)",
        "4. Prints `familyName` and `peopleHome` with one `console.log()`.",
        "",
        "It should print: `Nitecki 3`"
      ),
      starter: "// Your code here\n",
      tests: [
        { name: '`familyName` is a `const` set to "Nitecki"', check: R`return (/const\s+familyName\b/.test(src) && familyName === "Nitecki") || "Make it with: const familyName = \"Nitecki\";";` },
        { name: "`peopleHome` is a `let`", check: R`return /let\s+peopleHome\b/.test(src) || "peopleHome changes, so make it with let";` },
        { name: "`peopleHome` is 3 at the end", check: R`return peopleHome === 3 || "peopleHome is " + fmt(peopleHome);` },
        { name: "You took 1 away (no typing 3)", check: R`return (/peopleHome\s*(=\s*peopleHome\s*-\s*1|-=\s*1|--)|--\s*peopleHome/.test(src) && !/peopleHome\s*=\s*3\b/.test(src)) || "Subtract 1 from peopleHome instead of typing 3";` },
        { name: "Prints: Nitecki 3", check: R`return logs.includes("Nitecki 3") || "Printed: " + JSON.stringify(logs);` }
      ],
      hints: [
        "Start with the two boxes: `const familyName = ...;` and `let peopleHome = ...;`",
        "To take one away: `peopleHome = peopleHome - 1;` Then `console.log(familyName, peopleHome);`"
      ],
      solution: L(
        'const familyName = "Nitecki";',
        'let peopleHome = 4;',
        '',
        'peopleHome = peopleHome - 1; // Evan leaves for practice',
        '',
        'console.log(familyName, peopleHome);'
      ),
      wrong: [
        { label: "const for the counter", code: L('const familyName = "Nitecki";', 'const peopleHome = 4;', 'peopleHome = peopleHome - 1;', 'console.log(familyName, peopleHome);') },
        { label: "types 3 directly", code: L('const familyName = "Nitecki";', 'let peopleHome = 3;', 'console.log(familyName, peopleHome);') },
        { label: "var instead of const", code: L('var familyName = "Nitecki";', 'let peopleHome = 4;', 'peopleHome -= 1;', 'console.log(familyName, peopleHome);') },
        { label: "glued with +, no space", code: L('const familyName = "Nitecki";', 'let peopleHome = 4;', 'peopleHome -= 1;', 'console.log(familyName + peopleHome);') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('let count = 1;', 'count = count + 2;', 'console.log(count);'),
        options: ["1", "2", "3", "count + 2"],
        answer: 2,
        explain: "`count` starts at 1. The right side runs first (1 + 2), then the result goes back into `count`."
      },
      {
        q: "Which keyword should you use by default?",
        options: ["`const`", "`let`", "`var`", "None: just write the name"],
        answer: 0,
        explain: "Start with `const`. Switch to `let` only when the value must change. Then a reader knows which values move."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('const total = 5;', 'console.log("before");', 'total = 6;', 'console.log("after");'),
        options: ["before\nafter", "before, then a TypeError", "after", "6"],
        answer: 1,
        verify: { logs: ["before"], errorName: "TypeError" },
        explain: "Line 2 prints. Line 3 tries to change a `const`: `TypeError: Assignment to constant variable.` The script stops there."
      },
      {
        q: "Which is a valid JavaScript variable name, in the usual style?",
        options: ["`groceryCount`", "`grocery-count`", "`2groceries`", "`grocery count`"],
        answer: 0,
        explain: "A dash means minus, names can't start with a digit, and spaces aren't allowed. JavaScript uses camelCase."
      }
    ],
    keyIdeas: [
      "`const` for values that never get a new value. `let` for values that change. Default to `const`.",
      "`Assignment to constant variable` means code tried to change a `const`.",
      "Names use camelCase: `itemCount`. Read old `var` like `let`."
    ]
  });

  /* ===================================================================== 1.3 */
  add({
    id: "1.3",
    title: "Strings",
    building: 'HQ cleans up item names you type, so "  Milk " and "milk" count as the same item.',
    idea: {
      text: L(
        "A [[string]] is text in quotes. `\"milk\"` and `'milk'` are the same thing.",
        "",
        "Strings come with built-in tools called [[method|methods]]. You call a method with a dot:"
      ),
      example: L(
        'const typed = "  Milk ";',
        'const clean = typed.trim().toLowerCase();',
        '',
        'console.log(clean);         // milk',
        'console.log(clean.length);  // 4',
        'console.log(clean[0]);      // m',
        'console.log(typed);         // still "  Milk ": unchanged'
      ),
      after: L(
        "- `.trim()` removes spaces at both ends.",
        "- `.toLowerCase()` and `.toUpperCase()` change the case.",
        "- `.length` is the number of characters. No `()`: it's a value, not an action.",
        "- `[0]` is the first character. Counting starts at **0**, so the last one is `[length - 1]`.",
        "- `.includes(\"il\")` is `true` if that text is inside.",
        "",
        "Methods **return a new string**. The original never changes. To keep the result, store it in a variable."
      )
    },
    tryIt: {
      prompt: L(
        '- Change `typed` to `"  BREAD  "`.',
        "- Print the last character: `console.log(clean[clean.length - 1]);`",
        '- Try `console.log(clean.includes("il"));`',
        "- Try `clean.toUpperCase()`."
      )
    },
    bug: {
      story: L(
        'Later, HQ will pick between "1 egg" and "2 eggs". First it checks if a name ends in "s". Claude wrote this check. It says `false` for eggs. Fix it.'
      ),
      code: L(
        'const item1 = "eggs";',
        'const item2 = "bread";',
        '',
        'const last1 = item1[item1.length];',
        'const last2 = item2[item2.length];',
        '',
        'console.log("eggs ends with s?", last1 === "s");',
        'console.log("bread ends with s?", last2 === "s");'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: eggs ends with s? true", check: R`return logs[0] === "eggs ends with s? true" || "Line 1 is: " + logs[0];` },
        { name: "Prints: bread ends with s? false", check: R`return logs[1] === "bread ends with s? false" || "Line 2 is: " + logs[1];` },
        { name: '`last1` is "s"', check: R`return last1 === "s" || "last1 is " + fmt(last1);` }
      ],
      hints: [
        '`"eggs"` has 4 letters. What are their index numbers? (Counting starts at 0.)',
        "The indexes are 0, 1, 2, 3. So `item1[4]` is past the end: `undefined`. Use `item1[item1.length - 1]`."
      ],
      fix: L(
        'const item1 = "eggs";',
        'const item2 = "bread";',
        '',
        'const last1 = item1[item1.length - 1];',
        'const last2 = item2[item2.length - 1];',
        '',
        'console.log("eggs ends with s?", last1 === "s");',
        'console.log("bread ends with s?", last2 === "s");'
      ),
      explain: "That's an [[off-by-one]] bug. Indexes start at 0, so the last one is `length - 1`. The code didn't crash: it got `undefined` and quietly said `false`. That's what makes off-by-one bugs sneaky."
    },
    write: {
      task: L(
        'Someone typed `"   BANANAS  "` into the add-item box. Write code that:',
        "1. Makes `clean`: the typed text, trimmed and in lowercase.",
        "2. Makes `firstLetter`: the first character of `clean`.",
        "3. Prints `clean`, then `clean.length` (two `console.log()` lines).",
        "",
        'Use string methods. Don\'t type `"bananas"` yourself.'
      ),
      starter: 'const typed = "   BANANAS  ";\n\n// Your code here\n',
      tests: [
        { name: '`clean` is "bananas"', check: R`return clean === "bananas" || "clean is " + fmt(clean);` },
        { name: "`clean` comes from `typed` (no typing it in)", check: R`return (!/clean\s*=\s*["'\x60]bananas/.test(src) && /typed\s*\.\s*(trim|toLowerCase)/.test(src)) || "Build clean from typed with methods";` },
        { name: '`firstLetter` is "b"', check: R`return firstLetter === "b" || "firstLetter is " + fmt(firstLetter);` },
        { name: "Prints bananas, then 7", check: R`const i = logs.indexOf("bananas"); return (i !== -1 && logs.indexOf("7") > i) || "Printed: " + JSON.stringify(logs);` }
      ],
      hints: [
        "You can chain methods: `typed.trim().toLowerCase()`.",
        "`const clean = typed.trim().toLowerCase();` The first character is at index `0`: `clean[0]`."
      ],
      solution: L(
        'const typed = "   BANANAS  ";',
        '',
        'const clean = typed.trim().toLowerCase();',
        'const firstLetter = clean[0];',
        '',
        'console.log(clean);',
        'console.log(clean.length);'
      ),
      wrong: [
        { label: "only trim", code: L('const typed = "   BANANAS  ";', 'const clean = typed.trim();', 'const firstLetter = clean[0];', 'console.log(clean);', 'console.log(clean.length);') },
        { label: "only lowercase", code: L('const typed = "   BANANAS  ";', 'const clean = typed.toLowerCase();', 'const firstLetter = clean[0];', 'console.log(clean);', 'console.log(clean.length);') },
        { label: "first letter at [1]", code: L('const typed = "   BANANAS  ";', 'const clean = typed.trim().toLowerCase();', 'const firstLetter = clean[1];', 'console.log(clean);', 'console.log(clean.length);') },
        { label: "methods without storing the result", code: L('const typed = "   BANANAS  ";', 'typed.trim();', 'typed.toLowerCase();', 'const clean = typed;', 'const firstLetter = clean[0];', 'console.log(clean);', 'console.log(clean.length);') },
        { label: "typed in by hand", code: L('const typed = "   BANANAS  ";', 'const clean = "bananas";', 'const firstLetter = "b";', 'console.log(clean);', 'console.log(7);') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('const s = " Eggs ";', 's.trim();', 'console.log(s.length);'),
        options: ["4", "6", "5", "Eggs"],
        answer: 1,
        explain: "`s.trim()` returns a new string, but nothing stores it. `s` is still `\" Eggs \"`: 6 characters with the spaces."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: 'console.log("milk".length);',
        options: ["4", "3", "5", "milk"],
        answer: 0,
        explain: "`.length` counts characters: m-i-l-k is 4."
      },
      {
        q: "A word has 5 letters. What is the index of the last letter?",
        options: ["4", "5", "6", "-1"],
        answer: 0,
        explain: "Indexes go 0, 1, 2, 3, 4. Last index = `length - 1`."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('const item = "Milk";', 'console.log(item.toUpperCase());', 'console.log(item);'),
        options: ["MILK\nMilk", "MILK\nMILK", "Milk\nMilk", "MILK"],
        answer: 0,
        explain: "`.toUpperCase()` returns a new string. `item` itself never changes."
      }
    ],
    keyIdeas: [
      "String methods like `.trim()` and `.toLowerCase()` return a **new** string. Store it, or it's lost.",
      "Indexes start at 0. The last character is `s[s.length - 1]`.",
      "`.length` has no `()`. It's a value, not a method."
    ]
  });

  /* ===================================================================== 1.4 */
  add({
    id: "1.4",
    title: "Numbers",
    building: "HQ tracks quantities: eggs left, eggs to buy, breakfasts left.",
    idea: {
      text: L(
        "Numbers have no quotes: `12`, `2.5`, `-1`. Math works as you'd expect: `+ - * /`.",
        "",
        "The trap: `\"2\"` (a string) is not `2` (a number). Text from a form box is **always a string**, even when someone types a number. With a string, `+` glues text together instead of adding."
      ),
      example: L(
        'const qtyTyped = "2";               // from a form box: always a string',
        '',
        'console.log(qtyTyped + 1);          // 21 (glued!)',
        'console.log(Number(qtyTyped) + 1);  // 3',
        'console.log(Number("two"));         // NaN',
        'console.log(Math.floor(7 / 2));     // 3 (rounds down)',
        'console.log(7 % 2);                 // 1 (the remainder)'
      ),
      after: L(
        "- `Number(x)` turns a string into a number.",
        "- [[NaN]] means *not a number*: the conversion failed.",
        "- `Math.floor()` rounds down. `Math.round()` rounds to the nearest.",
        "- `%` gives the remainder after dividing."
      )
    },
    tryIt: {
      prompt: L(
        '- Try `console.log("6" * 2);` Surprise: `*` converts to a number. Only `+` glues.',
        '- Try `console.log(Number(""));` It\'s `0`, not `NaN`. Odd, but true.',
        "- Try `Math.round(2.5)` and `Math.floor(2.5)`."
      )
    },
    bug: {
      story: "Someone adds 3 eggs in the quantity box. Claude's code should show the new total. It shows **Eggs: 23**. No error, just a wrong answer. Fix the math, but keep `addedQty` the way the form gives it (a string).",
      code: L(
        'const currentQty = 2;',
        'const addedQty = "3"; // from the quantity box',
        '',
        'const newQty = currentQty + addedQty;',
        'console.log("Eggs:", newQty);'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: Eggs: 5", check: R`return logs[logs.length - 1] === "Eggs: 5" || "Printed: " + logs[logs.length - 1];` },
        { name: "`newQty` is the number 5", check: R`return newQty === 5 || "newQty is " + fmt(newQty) + " (" + typeof newQty + ")";` },
        { name: '`addedQty` is still the string "3" from the form', check: R`return /addedQty\s*=\s*["']3["']/.test(src) || "Keep addedQty as \"3\" and convert it where you do the math";` }
      ],
      hints: [
        "`addedQty` is a string. What does `+` do when one side is a string?",
        "Convert first: `currentQty + Number(addedQty)`."
      ],
      fix: L(
        'const currentQty = 2;',
        'const addedQty = "3"; // from the quantity box',
        '',
        'const newQty = currentQty + Number(addedQty);',
        'console.log("Eggs:", newQty);'
      ),
      explain: "This bug *works but does the wrong thing*. No error, so it's easy to miss. Values from forms, URLs and storage are strings. Convert with `Number()` before math."
    },
    write: {
      task: L(
        "The pantry box says there are `\"7\"` eggs (a string, from a form). Each breakfast uses `2` eggs. Make two variables:",
        "1. `breakfastsLeft`: how many **whole** breakfasts you can make. (7 eggs: 3 breakfasts)",
        "2. `leftover`: how many eggs are left after that. (1)",
        "",
        "Print both. They must be **numbers**, not strings."
      ),
      starter: 'const eggsTyped = "7";\nconst eggsPerBreakfast = 2;\n\n// Your code here\n',
      tests: [
        { name: "`breakfastsLeft` is the number 3", check: R`return breakfastsLeft === 3 || "breakfastsLeft is " + fmt(breakfastsLeft) + " (" + typeof breakfastsLeft + ")";` },
        { name: "`leftover` is the number 1", check: R`return leftover === 1 || "leftover is " + fmt(leftover) + " (" + typeof leftover + ")";` },
        { name: "Uses the variables (no typing 3 or 1)", check: R`return (!/breakfastsLeft\s*=\s*3\s*;/.test(src) && !/leftover\s*=\s*1\s*;/.test(src)) || "Calculate from eggsTyped and eggsPerBreakfast";` },
        { name: "Works for 11 eggs too (5 breakfasts, 1 left)", check: R`const r = runWith({ eggsTyped: "11" }); const out = r.logs.join(" "); return (!r.error && /\b5\b/.test(out) && /\b1\b/.test(out)) || "With 11 eggs it printed: " + JSON.stringify(r.logs);` },
        { name: "Prints both", check: R`return logs.length >= 2 || "Print breakfastsLeft and leftover";` }
      ],
      hints: [
        "Turn the string into a number with `Number()`, then divide by `eggsPerBreakfast`. 7 / 2 is 3.5, but you can't make half a breakfast.",
        "`Math.floor(eggs / eggsPerBreakfast)` rounds down to 3. The remainder `eggs % eggsPerBreakfast` is what's left."
      ],
      solution: L(
        'const eggsTyped = "7";',
        'const eggsPerBreakfast = 2;',
        '',
        'const eggs = Number(eggsTyped);',
        'const breakfastsLeft = Math.floor(eggs / eggsPerBreakfast);',
        'const leftover = eggs % eggsPerBreakfast;',
        '',
        'console.log(breakfastsLeft);',
        'console.log(leftover);'
      ),
      wrong: [
        { label: "no rounding (3.5)", code: L('const eggsTyped = "7";', 'const eggsPerBreakfast = 2;', 'const breakfastsLeft = Number(eggsTyped) / eggsPerBreakfast;', 'const leftover = Number(eggsTyped) % eggsPerBreakfast;', 'console.log(breakfastsLeft);', 'console.log(leftover);') },
        { label: "Math.round (4)", code: L('const eggsTyped = "7";', 'const eggsPerBreakfast = 2;', 'const breakfastsLeft = Math.round(Number(eggsTyped) / eggsPerBreakfast);', 'const leftover = Number(eggsTyped) % eggsPerBreakfast;', 'console.log(breakfastsLeft);', 'console.log(leftover);') },
        { label: "typed in by hand", code: L('const eggsTyped = "7";', 'const eggsPerBreakfast = 2;', 'const breakfastsLeft = 3;', 'const leftover = 1;', 'console.log(breakfastsLeft);', 'console.log(leftover);') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: 'console.log("5" + 5);',
        options: ["10", "55", "NaN", "5 5"],
        answer: 1,
        explain: "One side is a string, so `+` glues: `\"55\"`."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: 'console.log("5" * 2);',
        options: ["10", "55", "NaN", "52"],
        answer: 0,
        explain: "`*` only works on numbers, so JavaScript converts `\"5\"` to `5`. Only `+` glues strings."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: 'console.log(Number("ten"));',
        options: ["10", "0", "NaN", "undefined"],
        answer: 2,
        explain: "`Number()` can't read words, so the result is `NaN`: not a number."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: 'console.log(10 % 3);',
        options: ["3", "1", "3.33", "0"],
        answer: 1,
        explain: "10 divided by 3 is 3, with 1 left over. `%` gives the leftover."
      }
    ],
    keyIdeas: [
      "Values from forms, URLs and storage are **strings**. Use `Number()` before math.",
      "`+` with a string glues text: `\"2\" + 1` is `\"21\"`. Nothing warns you.",
      "`NaN` means a conversion failed. `Math.floor()` rounds down. `%` gives the remainder."
    ]
  });

  /* ===================================================================== 1.5 */
  add({
    id: "1.5",
    title: "Booleans and comparisons",
    building: "HQ answers yes/no questions: Is it in stock? Do we need milk?",
    idea: {
      text: L(
        "A [[boolean]] is `true` or `false`. Comparisons make booleans:",
        "- `>` `<` `>=` `<=`",
        "- `===` equal, `!==` not equal",
        "",
        "Combine them with `&&` (and), `||` (or), `!` (not).",
        "",
        "Always use `===`, three equals signs. Two equals signs (`==`) convert types first, so `\"0\" == 0` is `true`. That hides bugs."
      ),
      example: L(
        'const eggsLeft = 0;',
        'const milkLeft = 2;',
        '',
        'const eggsInStock = eggsLeft > 0;',
        'console.log(eggsInStock);                     // false',
        'console.log(eggsLeft === 0 && milkLeft > 0);  // true',
        'console.log(2 === "2");                       // false: number vs string',
        'console.log(2 == "2");                        // true: == converts. Avoid!'
      )
    },
    tryIt: {
      prompt: L(
        "- Change `eggsLeft` to `6` and run.",
        "- Try `console.log(!eggsInStock);`",
        '- Try `console.log("" == 0);` then `console.log("" === 0);`'
      )
    },
    bug: {
      story: "Two pantry boxes. In box A someone typed `0` (out of stock). Box B was left empty (not counted yet). Claude's check says **both** are out of stock. Fix it so A is `true` and B is `false`.",
      code: L(
        'const boxA = "0"; // typed 0',
        'const boxB = "";  // left empty',
        '',
        'const aOut = boxA == 0;',
        'const bOut = boxB == 0;',
        '',
        'console.log("A out of stock?", aOut);',
        'console.log("B out of stock?", bOut);'
      ),
      tests: [
        NO_ERRORS,
        { name: "A out of stock? true", check: R`return aOut === true || "aOut is " + fmt(aOut);` },
        { name: "B out of stock? false", check: R`return bOut === false || "bOut is " + fmt(bOut);` },
        { name: "No loose `==` left", check: R`return !/[^=!<>]==[^=]/.test(src) || "Swap == for ===";` }
      ],
      hints: [
        'Two equals signs convert both sides before comparing. What does an empty string `""` turn into as a number?',
        '`""` becomes `0`, so `"" == 0` is `true`. Compare strings to strings: `boxA === "0"`.'
      ],
      fix: L(
        'const boxA = "0"; // typed 0',
        'const boxB = "";  // left empty',
        '',
        'const aOut = boxA === "0";',
        'const bOut = boxB === "0";',
        '',
        'console.log("A out of stock?", aOut);',
        'console.log("B out of stock?", bOut);'
      ),
      explain: "`==` quietly converted `\"\"` to `0`. With `===`, a string only equals the exact same string. Review rule: when you see `==` in AI code, ask *why not `===`?*"
    },
    write: {
      task: L(
        "Using the values in the editor, make three booleans:",
        "1. `eggsInStock`: `true` if there's at least 1 egg.",
        "2. `needMilk`: `true` if `milkLeft` is exactly `0`.",
        "3. `shopToday`: `true` only if we need milk **and** it's the weekend.",
        "",
        "Print all three, one `console.log()` each, in that order. Don't type `true` or `false` yourself: compare."
      ),
      starter: 'const eggsLeft = 0;\nconst milkLeft = 0;\nconst isWeekend = false;\n\n// Your code here\n',
      tests: [
        { name: "`eggsInStock` is false (0 eggs)", check: R`return eggsInStock === false || "eggsInStock is " + fmt(eggsInStock);` },
        { name: "`needMilk` is true", check: R`return needMilk === true || "needMilk is " + fmt(needMilk);` },
        { name: "`shopToday` is false (not the weekend)", check: R`return shopToday === false || "shopToday is " + fmt(shopToday);` },
        { name: "On the weekend, `shopToday` turns true", check: R`const r = runWith({ isWeekend: true }); return (!r.error && r.logs[2] !== undefined && /true$/.test(r.logs[2])) || "With isWeekend = true, line 3 printed: " + r.logs[2];` },
        { name: "No typed-in true/false", check: R`return !/(eggsInStock|needMilk|shopToday)\s*=\s*(true|false)\b/.test(src) || "Use a comparison, not a typed-in value";` },
        { name: "Uses `===`, not `==`", check: R`return !/[^=!<>]==[^=]/.test(src) || "Swap == for ===";` }
      ],
      hints: [
        "Each one is a comparison stored in a `const`, like `const eggsInStock = eggsLeft > 0;`",
        "`needMilk` uses `===`. `shopToday` combines two booleans with `&&`."
      ],
      solution: L(
        'const eggsLeft = 0;',
        'const milkLeft = 0;',
        'const isWeekend = false;',
        '',
        'const eggsInStock = eggsLeft > 0;',
        'const needMilk = milkLeft === 0;',
        'const shopToday = needMilk && isWeekend;',
        '',
        'console.log(eggsInStock);',
        'console.log(needMilk);',
        'console.log(shopToday);'
      ),
      wrong: [
        { label: ">= 0 for in stock", code: L('const eggsLeft = 0;', 'const milkLeft = 0;', 'const isWeekend = false;', 'const eggsInStock = eggsLeft >= 0;', 'const needMilk = milkLeft === 0;', 'const shopToday = needMilk && isWeekend;', 'console.log(eggsInStock);', 'console.log(needMilk);', 'console.log(shopToday);') },
        { label: "|| instead of &&", code: L('const eggsLeft = 0;', 'const milkLeft = 0;', 'const isWeekend = false;', 'const eggsInStock = eggsLeft > 0;', 'const needMilk = milkLeft === 0;', 'const shopToday = needMilk || isWeekend;', 'console.log(eggsInStock);', 'console.log(needMilk);', 'console.log(shopToday);') },
        { label: "loose ==", code: L('const eggsLeft = 0;', 'const milkLeft = 0;', 'const isWeekend = false;', 'const eggsInStock = eggsLeft > 0;', 'const needMilk = milkLeft == 0;', 'const shopToday = needMilk && isWeekend;', 'console.log(eggsInStock);', 'console.log(needMilk);', 'console.log(shopToday);') },
        { label: "typed-in values", code: L('const eggsLeft = 0;', 'const milkLeft = 0;', 'const isWeekend = false;', 'const eggsInStock = false;', 'const needMilk = true;', 'const shopToday = false;', 'console.log(eggsInStock);', 'console.log(needMilk);', 'console.log(shopToday);') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: 'console.log(5 === "5", 5 == "5");',
        options: ["false true", "true true", "true false", "false false"],
        answer: 0,
        explain: "`===` sees a number and a string: `false`. `==` converts `\"5\"` to `5` first: `true`."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('const inStock = false;', 'console.log(!inStock);'),
        options: ["false", "true", "!false", "undefined"],
        answer: 1,
        explain: "`!` flips a boolean. Not false is true."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('const eggs = 3;', 'const milk = 0;', 'console.log(eggs > 0 && milk > 0);', 'console.log(eggs > 0 || milk > 0);'),
        options: ["false\ntrue", "true\ntrue", "false\nfalse", "true\nfalse"],
        answer: 0,
        explain: "`&&` needs both sides true (milk isn't). `||` needs just one (eggs is)."
      },
      {
        q: "AI-written code has `if (qty == 0)`. What do you do?",
        options: ["Ask why it isn't `===`, and usually change it", "Nothing: `==` and `===` are the same", "Change it to `=`", "Change it to `!=`"],
        answer: 0,
        explain: "`==` converts types and can hide bugs. And never `=` in a condition: one `=` **stores** a value."
      }
    ],
    keyIdeas: [
      "Comparisons give `true` or `false`. Combine them with `&&`, `||` and `!`.",
      "Use `===` and `!==`. `==` converts types and hides bugs: `\"\" == 0` is `true`.",
      "One `=` stores a value. Three `===` compare."
    ]
  });

  /* ===================================================================== 1.6 */
  add({
    id: "1.6",
    title: "Template literals",
    building: "HQ shows friendly labels like \"2 x Milk\" and \"Zoe has 3 chores left\".",
    idea: {
      text: L(
        "A [[template literal]] is a string in **backticks** (the key left of 1). Inside it, `${ }` drops in any value or expression."
      ),
      example: L(
        'const item = "Milk";',
        'const qty = 2;',
        '',
        'console.log(`${qty} x ${item}`);',
        'console.log(`Buy ${qty * 2} if Nick is baking`);',
        'console.log("Old way: " + qty + " x " + item);'
      ),
      after: L(
        "Template literals beat gluing with `+`: no missing spaces, and easier to read. AI uses them everywhere.",
        "",
        "The catch: they **only** work with backticks. In `\"double\"` or `'single'` quotes, `${qty}` is just plain text."
      )
    },
    tryIt: {
      prompt: L(
        '- Change `qty` to `12` and `item` to `"Eggs"`.',
        "- Do different math inside: change `${qty * 2}` to `${qty + 10}`.",
        "- Swap the backticks on line 4 for double quotes. Run. What prints?"
      )
    },
    bug: {
      story: "Claude wrote Zoe's chore label. It prints the dollar signs and braces as plain text. Fix it so it prints `Zoe has 3 chores left`.",
      code: L(
        'const kid = "Zoe";',
        'const choresDone = 2;',
        'const choresTotal = 5;',
        'const choresLeft = choresTotal - choresDone;',
        '',
        'console.log("${kid} has ${choresLeft} chores left");'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: Zoe has 3 chores left", check: R`return logs[0] === "Zoe has 3 chores left" || "Printed: " + logs[0];` },
        { name: "Still uses the variables", check: R`return (/\$\{\s*kid\s*\}/.test(src) && /\$\{\s*choresLeft\s*\}/.test(src)) || "Keep the \x24{} parts, fix the quotes";` }
      ],
      hints: [
        "Template literals need a special kind of quote mark.",
        "Swap both double quotes `\"` on the last line for backticks (the key left of 1)."
      ],
      fix: L(
        'const kid = "Zoe";',
        'const choresDone = 2;',
        'const choresTotal = 5;',
        'const choresLeft = choresTotal - choresDone;',
        '',
        'console.log(`${kid} has ${choresLeft} chores left`);'
      ),
      explain: "Easy to miss when reading: the code *looks* right. If you see `${` inside `\"` or `'` quotes, it's this bug."
    },
    write: {
      task: L(
        "Make a grocery label. Using the variables in the editor, make `label` so it's exactly:",
        "",
        "`12 x Eggs, picked by Evan`",
        "",
        "Use a template literal with `${}` for all three values. Then print `label`."
      ),
      starter: 'const qty = 12;\nconst item = "Eggs";\nconst pickedBy = "Evan";\n\n// Your code here\n',
      tests: [
        { name: '`label` is "12 x Eggs, picked by Evan"', check: R`return label === "12 x Eggs, picked by Evan" || "label is " + fmt(label);` },
        { name: "Uses a template literal (backticks)", check: R`return /\x60/.test(src) || "Use backticks, not quotes";` },
        { name: "All three values come from variables", check: R`return (/\$\{\s*qty\s*\}/.test(src) && /\$\{\s*item\s*\}/.test(src) && /\$\{\s*pickedBy\s*\}/.test(src)) || "Use \x24{qty}, \x24{item} and \x24{pickedBy}";` },
        { name: "Prints the label", check: R`return logs.includes("12 x Eggs, picked by Evan") || "Printed: " + JSON.stringify(logs);` },
        { name: "Works with other values (6, Milk, Zoe)", check: R`const r = runWith({ qty: 6, item: "Milk", pickedBy: "Zoe" }); return r.logs.includes("6 x Milk, picked by Zoe") || "Printed: " + JSON.stringify(r.logs);` }
      ],
      hints: [
        "Start with `const label = ` and a backtick. Put `${qty}` where the 12 goes.",
        "The full pattern, between backticks: `${qty} x ${item}, picked by ${pickedBy}`"
      ],
      solution: L(
        'const qty = 12;',
        'const item = "Eggs";',
        'const pickedBy = "Evan";',
        '',
        'const label = `${qty} x ${item}, picked by ${pickedBy}`;',
        'console.log(label);'
      ),
      wrong: [
        { label: "glued with +", code: L('const qty = 12;', 'const item = "Eggs";', 'const pickedBy = "Evan";', 'const label = qty + " x " + item + ", picked by " + pickedBy;', 'console.log(label);') },
        { label: "typed-in text in backticks", code: L('const qty = 12;', 'const item = "Eggs";', 'const pickedBy = "Evan";', 'const label = `12 x Eggs, picked by Evan`;', 'console.log(label);') },
        { label: "missing comma", code: L('const qty = 12;', 'const item = "Eggs";', 'const pickedBy = "Evan";', 'const label = `${qty} x ${item} picked by ${pickedBy}`;', 'console.log(label);') },
        { label: "${} in double quotes", code: L('const qty = 12;', 'const item = "Eggs";', 'const pickedBy = "Evan";', 'const label = "${qty} x ${item}, picked by ${pickedBy}";', 'console.log(label);') }
      ]
    },
    quiz: [
      {
        type: "predict",
        q: "What will this print?",
        code: L('const n = 2;', 'console.log(`${n + 1} eggs`);'),
        options: ["3 eggs", "2 + 1 eggs", "${n + 1} eggs", "21 eggs"],
        answer: 0,
        explain: "Code inside `${}` runs first: 2 + 1 is 3."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('const n = 2;', 'console.log("${n} eggs");'),
        options: ["2 eggs", "${n} eggs", "n eggs", "undefined eggs"],
        answer: 1,
        explain: "Double quotes, so `${n}` is plain text. Only backticks fill in values."
      },
      {
        q: "Which quote marks make `${}` work?",
        options: ["Backticks", "Double quotes", "Single quotes", "Any of them"],
        answer: 0,
        explain: "Only backticks make a template literal."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('const kid = "Evan";', 'console.log("Hi " + kid + "!");', 'console.log(`Hi ${kid}!`);'),
        options: ["Hi Evan!\nHi Evan!", "Hi Evan!\nHi ${kid}!", "Hi kid!\nHi Evan!", "HiEvan!\nHi Evan!"],
        answer: 0,
        explain: "Two ways to build the same string. The template literal is easier to read."
      }
    ],
    keyIdeas: [
      "Backticks plus `${}` drop values into text. It's the modern way to build strings.",
      "`${}` inside normal quotes is plain text. A common AI slip.",
      "Any expression works inside: `${qty * 2}`, `${item.toUpperCase()}`."
    ]
  });

  /* ===================================================================== 1.7 */
  add({
    id: "1.7",
    title: "if/else, truthy and falsy",
    building: "HQ shows \"List is empty\" when there's nothing to buy, and the count when there is.",
    idea: {
      text: "`if` runs code only when a condition is true. `else if` and `else` cover the other cases. Only **one** branch runs.",
      example: L(
        'const itemCount = 0;',
        '',
        'if (itemCount === 0) {',
        '  console.log("List is empty");',
        '} else if (itemCount === 1) {',
        '  console.log("1 item to buy");',
        '} else {',
        '  console.log(`${itemCount} items to buy`);',
        '}'
      ),
      after: L(
        "The condition doesn't have to be a boolean. JavaScript converts it. These six values count as `false`. They're called [[falsy]]:",
        "",
        "`false`, `0`, `\"\"`, `null`, `undefined`, `NaN`",
        "",
        "Everything else is [[truthy]], even `\"0\"`, `\"false\"` and `[]`.",
        "",
        "- [[undefined]] means *never set*.",
        "- [[null]] means *empty on purpose*."
      )
    },
    tryIt: {
      prompt: L(
        "- Change `itemCount` to `1`, then `5`. Run each time.",
        '- Add at the end: `if ("") { console.log("empty string is truthy"); }` Does it print?',
        '- Now change `""` to `"0"`. Run again.'
      )
    },
    bug: {
      story: "When there's no score yet, HQ uses `null`. Evan earned **0 points** today. That's a real score, but HQ says *not scored yet*. Fix the condition so this prints `Evan: 0 points`.",
      code: L(
        '// No score yet = null. A score of 0 is a real score.',
        'const evanPoints = 0;',
        '',
        'let label;',
        'if (evanPoints) {',
        '  label = `Evan: ${evanPoints} points`;',
        '} else {',
        '  label = "Evan: not scored yet";',
        '}',
        '',
        'console.log(label);'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: Evan: 0 points", check: R`return logs[0] === "Evan: 0 points" || "Printed: " + logs[0];` },
        { name: "7 points still prints: Evan: 7 points", check: R`const r = runWith({ evanPoints: 7 }); return r.logs[0] === "Evan: 7 points" || "Printed: " + r.logs[0];` },
        { name: "null still prints: Evan: not scored yet", check: R`const r = runWith({ evanPoints: null }); return r.logs[0] === "Evan: not scored yet" || "With null it printed: " + r.logs[0];` }
      ],
      hints: [
        "Which values are falsy? Is `0` one of them?",
        "`0` is falsy, so `if (evanPoints)` skips it. Check for the missing value instead: `if (evanPoints !== null)`."
      ],
      fix: L(
        '// No score yet = null. A score of 0 is a real score.',
        'const evanPoints = 0;',
        '',
        'let label;',
        'if (evanPoints !== null) {',
        '  label = `Evan: ${evanPoints} points`;',
        '} else {',
        '  label = "Evan: not scored yet";',
        '}',
        '',
        'console.log(label);'
      ),
      explain: "Truthy checks are short, so AI loves them. But `0` and `\"\"` are often real values. When a number could be 0, say exactly what you mean: `!== null`, or `typeof x === \"number\"`. (Careful: `evanPoints >= 0` looks right, but `null >= 0` is `true`.)"
    },
    write: {
      task: L(
        "Zoe's checklist header. Using `done` and `total`, print exactly **one** line:",
        "- nothing done (`done` is 0): `Zoe: not started`",
        "- everything done: `Zoe: all done!`",
        "- otherwise: `Zoe: 2 of 5 done` (with the real numbers)",
        "",
        "The checker runs your code with different numbers."
      ),
      starter: 'const done = 2;\nconst total = 5;\n\n// Your code here\n',
      tests: [
        { name: "0 of 5 prints: Zoe: not started", check: R`const r = runWith({ done: 0, total: 5 }); return (!r.error && r.logs.length === 1 && r.logs[0] === "Zoe: not started") || (r.error ? r.error.name + ": " + r.error.message : "Printed: " + JSON.stringify(r.logs));` },
        { name: "5 of 5 prints: Zoe: all done!", check: R`const r = runWith({ done: 5, total: 5 }); return (!r.error && r.logs.length === 1 && r.logs[0] === "Zoe: all done!") || (r.error ? r.error.name + ": " + r.error.message : "Printed: " + JSON.stringify(r.logs));` },
        { name: "2 of 5 prints: Zoe: 2 of 5 done", check: R`const r = runWith({ done: 2, total: 5 }); return (!r.error && r.logs.length === 1 && r.logs[0] === "Zoe: 2 of 5 done") || (r.error ? r.error.name + ": " + r.error.message : "Printed: " + JSON.stringify(r.logs));` },
        { name: "3 of 4 prints: Zoe: 3 of 4 done", check: R`const r = runWith({ done: 3, total: 4 }); return (!r.error && r.logs.length === 1 && r.logs[0] === "Zoe: 3 of 4 done") || (r.error ? r.error.name + ": " + r.error.message : "Printed: " + JSON.stringify(r.logs));` }
      ],
      hints: [
        "You need three branches: `if`, `else if`, `else`. Which case do you check first?",
        "Check `done === 0` first, then `done === total`. In the `else`, use a template literal: `Zoe: ${done} of ${total} done`."
      ],
      solution: L(
        'const done = 2;',
        'const total = 5;',
        '',
        'if (done === 0) {',
        '  console.log("Zoe: not started");',
        '} else if (done === total) {',
        '  console.log("Zoe: all done!");',
        '} else {',
        '  console.log(`Zoe: ${done} of ${total} done`);',
        '}'
      ),
      wrong: [
        { label: "= instead of === (crashes on const)", code: L('const done = 2;', 'const total = 5;', 'if (done = 0) {', '  console.log("Zoe: not started");', '} else if (done === total) {', '  console.log("Zoe: all done!");', '} else {', '  console.log(`Zoe: ${done} of ${total} done`);', '}') },
        { label: "separate ifs, no else", code: L('const done = 2;', 'const total = 5;', 'if (done === 0) {', '  console.log("Zoe: not started");', '}', 'if (done === total) {', '  console.log("Zoe: all done!");', '}', 'console.log(`Zoe: ${done} of ${total} done`);') },
        { label: "truthy check order", code: L('const done = 2;', 'const total = 5;', 'if (done) {', '  console.log(`Zoe: ${done} of ${total} done`);', '} else {', '  console.log("Zoe: not started");', '}') },
        { label: "typed-in numbers", code: L('const done = 2;', 'const total = 5;', 'if (done === 0) {', '  console.log("Zoe: not started");', '} else if (done === total) {', '  console.log("Zoe: all done!");', '} else {', '  console.log("Zoe: 2 of 5 done");', '}') }
      ]
    },
    quiz: [
      {
        q: "Which of these is falsy?",
        options: ["`0`", "`\"0\"`", "`\"false\"`", "`[]`"],
        answer: 0,
        explain: "The number `0` is falsy. The other three are truthy: any non-empty string is, and so is any array."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('const kidName = "";', 'if (kidName) {', '  console.log("Hi " + kidName);', '} else {', '  console.log("No name");', '}'),
        options: ["Hi ", "No name", "Hi undefined", "undefined"],
        answer: 1,
        explain: "An empty string is falsy, so the `else` branch runs."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('console.log(Boolean("0"));', 'console.log(Boolean(0));'),
        options: ["true\nfalse", "false\nfalse", "true\ntrue", "false\ntrue"],
        answer: 0,
        explain: "`Boolean()` shows how JavaScript treats a value in a condition. `\"0\"` is a non-empty string: truthy. `0` is falsy."
      },
      {
        q: "What's the difference between `null` and `undefined`?",
        options: ["`undefined` = never set. `null` = empty on purpose.", "They're exactly the same", "`null` is a number, `undefined` is a string", "`null` means 0"],
        answer: 0,
        explain: "Both mean \"no value\", but `null` is a choice someone made. `undefined` is usually \"nobody set this\"."
      }
    ],
    keyIdeas: [
      "`if` / `else if` / `else` runs one branch. Check the most specific case first.",
      "Falsy: `false`, `0`, `\"\"`, `null`, `undefined`, `NaN`. Everything else is truthy.",
      "When 0 or empty text is a real value, skip the truthy check. Compare exactly."
    ]
  });

  /* ===================================================================== 1.8 */
  add({
    id: "1.8",
    title: "Reading your first error",
    building: "When HQ breaks, you read the error and know where to look in 10 seconds.",
    idea: {
      text: L(
        "An error message has three parts. Read them in order:",
        "1. **Type**: what kind of problem.",
        "2. **Message**: the details, often with the exact name.",
        "3. **Line**: where it happened.",
        "",
        "The three you'll see most:",
        "- [[ReferenceError]]: a name doesn't exist. Usually a typo, or used before it was made.",
        "- [[TypeError]]: the thing exists, but it's used the wrong way. Like calling a method on `undefined`, or changing a `const`.",
        "- [[SyntaxError]]: JavaScript can't read the code at all, so **nothing runs**. A missing `)` or `}`, or a stray character."
      ),
      example: L(
        'const groceryItem = "milk";',
        'console.log(groceryItm.toUpperCase());'
      ),
      expectError: true,
      after: L(
        "Run it in **Try it** and read: `ReferenceError: groceryItm is not defined (line 2)`. Type, message, line. The fix is on line 2: a missing `e`.",
        "",
        "If the line looks fine, **look one line up**. The real mistake is often just before where JavaScript noticed it."
      )
    },
    tryIt: {
      prompt: L(
        "Make each error on purpose. Run, then read it:",
        "- **ReferenceError:** use a name that doesn't exist.",
        "- **TypeError:** `const x = 1;` then `x = 2;`",
        "- **TypeError:** `let thing;` then `thing.toUpperCase();`",
        "- **SyntaxError:** delete a `)`. Notice that nothing at all prints."
      ),
      expectError: true
    },
    bug: {
      story: "Claude renamed a variable while editing tonight's menu, but missed one spot. Run it, read the error, and fix it. It should print two lines.",
      code: L(
        'const menuTonight = "Tacos";',
        'const servings = 5;',
        '',
        'console.log(`Tonight: ${menuToday}`);',
        'console.log(`Make ${servings} servings`);'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints: Tonight: Tacos", check: R`return logs[0] === "Tonight: Tacos" || "Line 1 is: " + logs[0];` },
        { name: "Prints: Make 5 servings", check: R`return logs[1] === "Make 5 servings" || "Line 2 is: " + logs[1];` },
        { name: "The variable is still named `menuTonight`", check: R`return /const\s+menuTonight\s*=/.test(src) || "Fix the line that uses the name, not the declaration";` }
      ],
      hints: [
        "Read the error type and the name it mentions. Is that name created anywhere in the code?",
        "Line 4 uses `menuToday`, but the variable is `menuTonight`. Use the real name."
      ],
      fix: L(
        'const menuTonight = "Tacos";',
        'const servings = 5;',
        '',
        'console.log(`Tonight: ${menuTonight}`);',
        'console.log(`Make ${servings} servings`);'
      ),
      explain: "A [[ReferenceError]] with a name that *almost* matches is a rename bug. AI makes it when it edits only part of a file. Fix the **use**, not the declaration: other code may rely on the real name."
    },
    write: {
      task: L(
        "**Unit 1 review.** Aim for no errors on your first Run.",
        '1. A `const` named `appName` set to `"Nitecki HQ"`.',
        "2. A `let` named `itemsOnList` set to `0`.",
        "3. Add 2 to `itemsOnList` (milk and eggs).",
        '4. A `let` named `listStatus`. If `itemsOnList` is 0, set it to `"empty"`. Otherwise, `"ready to shop"`.',
        "5. Print with a template literal: `Nitecki HQ: 2 items (ready to shop)`"
      ),
      starter: "// Unit 1 review: your code here\n",
      tests: [
        NO_ERRORS,
        { name: '`appName` is a `const` set to "Nitecki HQ"', check: R`return (/const\s+appName\s*=/.test(src) && appName === "Nitecki HQ") || "Make it with: const appName = \"Nitecki HQ\";";` },
        { name: "`itemsOnList` is a `let` that starts at 0 and ends at 2", check: R`return (/let\s+itemsOnList\s*=\s*0\b/.test(src) && itemsOnList === 2) || "itemsOnList is " + fmt(itemsOnList);` },
        { name: '`listStatus` is "ready to shop"', check: R`return listStatus === "ready to shop" || "listStatus is " + fmt(listStatus);` },
        { name: "Uses a template literal", check: R`return (/\x60/.test(src) && /\$\{/.test(src)) || "Print with backticks and \x24{}";` },
        { name: "Prints: Nitecki HQ: 2 items (ready to shop)", check: R`return logs.includes("Nitecki HQ: 2 items (ready to shop)") || "Printed: " + JSON.stringify(logs);` },
        { name: "Says empty when the list has 0 items", check: R`const r = runWith({ itemsOnList: -2 }); return r.logs.includes("Nitecki HQ: 0 items (empty)") || "With 0 items it printed: " + JSON.stringify(r.logs);` }
      ],
      hints: [
        "Go one numbered step at a time, and Run after each step. Errors are easier to find when you just wrote the line.",
        'Step 4 pattern: `let listStatus;` then `if (itemsOnList === 0) { listStatus = "empty"; } else { listStatus = "ready to shop"; }`'
      ],
      solution: L(
        'const appName = "Nitecki HQ";',
        'let itemsOnList = 0;',
        '',
        'itemsOnList = itemsOnList + 2; // milk and eggs',
        '',
        'let listStatus;',
        'if (itemsOnList === 0) {',
        '  listStatus = "empty";',
        '} else {',
        '  listStatus = "ready to shop";',
        '}',
        '',
        'console.log(`${appName}: ${itemsOnList} items (${listStatus})`);'
      ),
      after: "That's Unit 1 in one script: variables, numbers, strings, comparisons, `if`, and a template literal.",
      wrong: [
        { label: "const for the counter", code: L('const appName = "Nitecki HQ";', 'const itemsOnList = 0;', 'itemsOnList = itemsOnList + 2;', 'let listStatus = "ready to shop";', 'console.log(`${appName}: ${itemsOnList} items (${listStatus})`);') },
        { label: "status typed in, no if", code: L('const appName = "Nitecki HQ";', 'let itemsOnList = 0;', 'itemsOnList += 2;', 'let listStatus = "ready to shop";', 'console.log(`${appName}: ${itemsOnList} items (${listStatus})`);') },
        { label: "= instead of === in the if", code: L('const appName = "Nitecki HQ";', 'let itemsOnList = 0;', 'itemsOnList += 2;', 'let listStatus;', 'if (itemsOnList = 0) {', '  listStatus = "empty";', '} else {', '  listStatus = "ready to shop";', '}', 'console.log(`${appName}: ${itemsOnList} items (${listStatus})`);') },
        { label: "glued with +", code: L('const appName = "Nitecki HQ";', 'let itemsOnList = 0;', 'itemsOnList += 2;', 'let listStatus;', 'if (itemsOnList === 0) {', '  listStatus = "empty";', '} else {', '  listStatus = "ready to shop";', '}', 'console.log(appName + ": " + itemsOnList + " items (" + listStatus + ")");') }
      ]
    },
    quiz: [
      {
        q: "`TypeError: Cannot read properties of undefined (reading 'toUpperCase')`. What happened?",
        options: ["Something was `undefined`, and the code called `.toUpperCase()` on it", "`toUpperCase` is misspelled", "The string was too long", "A `const` was changed"],
        answer: 0,
        explain: "Read it literally: it tried to read `toUpperCase` from `undefined`. Find which value was `undefined` on that line."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('console.log("start");', 'let total;', 'console.log(total.length);', 'console.log("end");'),
        options: ["start\nend", "start, then a TypeError", "start\nundefined\nend", "Just a SyntaxError. Nothing prints."],
        answer: 1,
        verify: { logs: ["start"], errorName: "TypeError" },
        explain: "`total` was never set, so it's `undefined`. Reading `.length` from `undefined` is a `TypeError`, and the script stops."
      },
      {
        type: "predict",
        q: "What will this print?",
        code: L('console.log("a");', 'console.log("b";'),
        options: ["a, then a SyntaxError", "Just a SyntaxError. Nothing prints.", "a\nb", "b"],
        answer: 1,
        verify: { logs: [], errorName: "SyntaxError" },
        explain: "A `SyntaxError` means JavaScript can't read the script at all, so not even line 1 runs."
      },
      {
        q: "The error points at line 12, but line 12 looks fine. Where do you look next?",
        options: ["One line up, at line 11", "Line 1", "The last line", "Nowhere: the error is wrong"],
        answer: 0,
        explain: "JavaScript reports where it *noticed* the problem. The cause is often just before: an unclosed quote, bracket or brace."
      }
    ],
    keyIdeas: [
      "Read errors in order: type, message, line.",
      "`ReferenceError`: a name doesn't exist. `TypeError`: a real thing used the wrong way. `SyntaxError`: the code can't be read, so nothing runs.",
      "If the line looks fine, look one line up."
    ]
  });
})();
