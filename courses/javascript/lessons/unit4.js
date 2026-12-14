/* Unit 4: The page (DOM)
   Same authoring rules as earlier units, plus:
   - Lessons with `html` get a live, chalkboard-styled page preview (shared HQ styles
     live in sandbox.js: .list, .done, button, input, .msg, family color classes).
   - Checks run in a hidden copy of the page, so they can click and type freely.
     Extra helpers: tryEvent(fn) returns an error a click handler threw (or null);
     submitForm(form) returns { prevented, error }.
   - `document` inside a check is the hidden page.
*/
(function () {
  const L = JSC.lines;
  const R = String.raw;
  const add = JSC.course.addLesson;

  const NO_ERRORS = { name: "No errors", check: R`return errors.length === 0 || "There's still an error: " + errors[0].name + ": " + errors[0].message;` };
  const texts = function (selector) {
    return R`[...document.querySelectorAll("` + selector + R`")].map(el => el.textContent)`;
  };
  const sameTexts = function (selector, want, label) {
    return R`const got = ` + texts(selector) + R`; return JSON.stringify(got) === ` + JSON.stringify(JSON.stringify(want)) +
      R` || "` + label + R`: " + JSON.stringify(got);`;
  };

  /* ===================================================================== 4.1 */
  const HTML_41 = L(
    '<h1 id="hq-title">Nitecki HQ</h1>',
    '<ul id="grocery-list" class="list">',
    '  <li>milk</li>',
    '  <li>eggs</li>',
    '</ul>',
    '<button class="add-btn">Add item</button>'
  );

  add({
    id: "4.1",
    title: "The DOM tree",
    building: "HQ's script finds the parts of the page it needs: the title, the list, the add button.",
    idea: {
      text: "The browser turns your HTML into the [[DOM]]: a tree of objects that JavaScript can read and change. Step one is always the same: **find the element**.",
      html: HTML_41,
      example: L(
        'const title = document.getElementById("hq-title");',
        'const list = document.querySelector("#grocery-list");',
        'const firstItem = document.querySelector("#grocery-list li");    // first match',
        'const allItems = document.querySelectorAll("#grocery-list li");  // every match',
        'const button = document.querySelector(".add-btn");',
        '',
        'console.log(title.textContent);   // Nitecki HQ',
        'console.log(allItems.length);     // 2',
        'console.log(document.querySelector("#nope"));  // null'
      ),
      after: L(
        "- `querySelector` takes any CSS selector: `#id`, `.class`, `tag`, `#list li`. You already know these from CSS.",
        "- `getElementById` takes the id **without** the `#`.",
        "- No match gives [[null]]. The next line then crashes: `Cannot read properties of null`.",
        "- `querySelectorAll` gives a [[NodeList]]. It has `.length` and works with `for...of`, but it's not a real array (no `.map`). Turn it into one with `[...nodes]`.",
        "",
        "Your code here runs after the HTML, like a script with `defer`."
      )
    },
    tryIt: {
      prompt: L(
        "- Log `firstItem.textContent`.",
        "- Change the title: `title.textContent = \"HQ!\";` and watch the page.",
        '- Try `document.getElementById("#hq-title")` with the `#`. What do you get?'
      )
    },
    bug: {
      story: "Claude's code should show the item count under the list: `3 items`. It crashes instead. Read the error, then compare the selector with the HTML.",
      html: L(
        '<h2>Groceries</h2>',
        '<ul id="grocery-list" class="list">',
        '  <li>milk</li>',
        '  <li>eggs</li>',
        '  <li>bread</li>',
        '</ul>',
        '<p id="item-count"></p>'
      ),
      code: L(
        'const list = document.querySelector("#groceries-list");',
        'const count = list.querySelectorAll("li").length;',
        '',
        'document.querySelector("#item-count").textContent = `${count} items`;'
      ),
      tests: [
        NO_ERRORS,
        { name: "The page shows: 3 items", check: R`const t = document.querySelector("#item-count").textContent; return t === "3 items" || "#item-count says: " + JSON.stringify(t);` }
      ],
      hints: [
        "The error says it read `querySelectorAll` from `null`. So line 1 found nothing. Why?",
        "The HTML id is `grocery-list`. The code asks for `#groceries-list`. Make them match."
      ],
      fix: L(
        'const list = document.querySelector("#grocery-list");',
        'const count = list.querySelectorAll("li").length;',
        '',
        'document.querySelector("#item-count").textContent = `${count} items`;'
      ),
      explain: "A typo in an id or class gives `null`, and the crash happens on the **next** line, not the typo line. When you see `of null`, look at the selector one line up and compare it to the HTML, letter by letter."
    },
    write: {
      task: L(
        "Zoe's checklist is in the page. Write code that:",
        "1. Finds the list with `getElementById` and stores it in `zoeList`.",
        "2. Finds **all** the `li` inside it and stores them in `chores`.",
        "3. Counts the chores with the class `done` into `doneCount`.",
        "4. Prints `Zoe: 1 of 3 done`, counting from the page, not typing numbers."
      ),
      html: L(
        '<h2 class="zoe">Zoe</h2>',
        '<ul id="zoe-list" class="list">',
        '  <li class="done">make bed</li>',
        '  <li>brush teeth</li>',
        '  <li>pack bag</li>',
        '</ul>'
      ),
      starter: "// Your code here\n",
      tests: [
        { name: "`zoeList` is the list element", check: R`return (zoeList === document.getElementById("zoe-list")) || "zoeList is " + fmt(zoeList);` },
        { name: "`chores` holds all 3 items", check: R`return (chores && chores.length === 3) || "chores has " + (chores && chores.length) + " items";` },
        { name: "`doneCount` is 1", check: R`return doneCount === 1 || "doneCount is " + fmt(doneCount);` },
        { name: "Prints: Zoe: 1 of 3 done", check: R`return logs.includes("Zoe: 1 of 3 done") || "Printed: " + JSON.stringify(logs);` },
        { name: "Counts from the page (2 done after a change)", check: R`document.querySelectorAll("#zoe-list li")[1].classList.add("done"); const r = runEdited(c => c); document.querySelectorAll("#zoe-list li")[1].classList.remove("done"); return r.logs.includes("Zoe: 2 of 3 done") || "After marking a second chore done, it printed: " + JSON.stringify(r.logs);` }
      ],
      hints: [
        "`document.getElementById(\"zoe-list\")` (no `#`). Then `zoeList.querySelectorAll(\"li\")` searches just inside the list.",
        "Done ones: `zoeList.querySelectorAll(\".done\").length`. Print with `${doneCount} of ${chores.length}`."
      ],
      solution: L(
        'const zoeList = document.getElementById("zoe-list");',
        'const chores = zoeList.querySelectorAll("li");',
        'const doneCount = zoeList.querySelectorAll(".done").length;',
        '',
        'console.log(`Zoe: ${doneCount} of ${chores.length} done`);'
      ),
      wrong: [
        { label: "# in getElementById (null)", code: L('const zoeList = document.getElementById("#zoe-list");', 'const chores = zoeList.querySelectorAll("li");', 'const doneCount = zoeList.querySelectorAll(".done").length;', 'console.log(`Zoe: ${doneCount} of ${chores.length} done`);') },
        { label: "querySelector (one item) instead of All", code: L('const zoeList = document.getElementById("zoe-list");', 'const chores = zoeList.querySelector("li");', 'const doneCount = zoeList.querySelectorAll(".done").length;', 'console.log(`Zoe: ${doneCount} of ${chores.length} done`);') },
        { label: "numbers typed in", code: L('const zoeList = document.getElementById("zoe-list");', 'const chores = zoeList.querySelectorAll("li");', 'const doneCount = 1;', 'console.log("Zoe: 1 of 3 done");') },
        { label: "done selector without the dot", code: L('const zoeList = document.getElementById("zoe-list");', 'const chores = zoeList.querySelectorAll("li");', 'const doneCount = zoeList.querySelectorAll("done").length;', 'console.log(`Zoe: ${doneCount} of ${chores.length} done`);') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: 'console.log(document.querySelector("#missing"));',
        options: ["null", "undefined", "an error", "[]"], answer: 0,
        explain: "No match gives `null`. No error yet, but using it on the next line will crash."
      },
      {
        type: "predict", q: "What will this print?",
        html: L('<ul>', '  <li>a</li>', '  <li>b</li>', '</ul>'),
        code: 'console.log(document.querySelectorAll("li").length);',
        options: ["2", "1", "0", "undefined"], answer: 0,
        explain: "`querySelectorAll` finds every match."
      },
      {
        type: "predict", q: "What will this print?",
        html: '<h1 id="title">HQ</h1>',
        code: 'console.log(document.getElementById("#title"));',
        options: ["null", "<h1 id=\"title\">HQ</h1>", "HQ", "a SyntaxError"], answer: 0,
        explain: "`getElementById` wants the bare id. With `#`, it looks for an id that literally starts with `#`."
      },
      {
        q: "`TypeError: Cannot read properties of null (reading 'textContent')`. What's the likely cause?",
        options: ["A selector found nothing: a typo, or the script ran before the HTML existed", "`textContent` is misspelled", "The element is empty", "The page has no CSS"], answer: 0,
        explain: "`null` comes from a failed lookup. Check the selector against the HTML, and check the script has `defer` or sits at the end of the body."
      }
    ],
    keyIdeas: [
      "`querySelector` / `querySelectorAll` take CSS selectors. `getElementById` takes the id with no `#`.",
      "No match gives `null`. The crash shows up one line later: `Cannot read properties of null`.",
      "`querySelectorAll` gives a NodeList: `.length` and `for...of` work, `.map` doesn't (use `[...nodes]`)."
    ]
  });

  /* ===================================================================== 4.2 */
  const HTML_42 = L(
    '<h1 id="hq-title">Nitecki HQ</h1>',
    '<p id="item-count"></p>',
    '<ul class="list">',
    '  <li id="milk">milk</li>',
    '  <li id="eggs">eggs</li>',
    '</ul>'
  );

  add({
    id: "4.2",
    title: "Changing the page",
    building: "HQ updates the screen: the item count, the header, and a crossed-out look for done items.",
    idea: {
      text: "Once you have an element, you can change its text, its classes and its attributes. The page updates right away.",
      html: HTML_42,
      example: L(
        'document.querySelector("#item-count").textContent = "2 items to buy";',
        '',
        'const milk = document.querySelector("#milk");',
        'milk.classList.add("done");        // the .done CSS crosses it out',
        'milk.classList.toggle("done");     // off again',
        'milk.classList.toggle("done");     // and on again',
        'console.log(milk.classList.contains("done"));  // true',
        '',
        'document.querySelector("#hq-title").classList.add("zoe");  // Zoe pink'
      ),
      after: L(
        "- `textContent`: plain text. Safe. Use it for anything a person typed.",
        "- `innerHTML`: reads the text as HTML. Powerful, but if the text came from a person, they can inject tags and even scripts ([[XSS]]). AI reaches for `innerHTML` a lot: always check where the text came from.",
        "- `classList.add` / `.remove` / `.toggle` / `.contains`. Prefer classes plus CSS over setting `.style` directly.",
        "- Other properties: `input.value`, `button.disabled = true`, `el.setAttribute(\"aria-pressed\", \"true\")`."
      )
    },
    tryIt: {
      prompt: L(
        "- Toggle `done` on eggs too.",
        '- Try `document.querySelector("#item-count").innerHTML = "<b>2</b> items";`',
        '- Now the same with `textContent`. What\'s the difference on the page?'
      )
    },
    bug: {
      story: "Someone typed `Mac <Deluxe> cheese` as a new item. Claude's code shows `Added: Mac  cheese`: part of the name vanished. Fix it so the page shows exactly what was typed.",
      html: L(
        '<h2>Groceries</h2>',
        '<p id="new-item" class="msg"></p>'
      ),
      code: L(
        'const typed = "Mac <Deluxe> cheese";  // what someone typed',
        '',
        'const message = document.querySelector("#new-item");',
        'message.innerHTML = `Added: ${typed}`;'
      ),
      tests: [
        NO_ERRORS,
        { name: "Shows: Added: Mac <Deluxe> cheese", check: R`const t = document.querySelector("#new-item").textContent; return t === "Added: Mac <Deluxe> cheese" || "The page shows: " + JSON.stringify(t);` },
        { name: "No HTML tags were created from the typed text", check: R`return document.querySelector("#new-item").children.length === 0 || "The typed text turned into an element";` }
      ],
      hints: [
        "`<Deluxe>` looks like a tag. Which property reads text as HTML?",
        "Use `textContent` instead of `innerHTML`. It shows text exactly as it is."
      ],
      fix: L(
        'const typed = "Mac <Deluxe> cheese";  // what someone typed',
        '',
        'const message = document.querySelector("#new-item");',
        'message.textContent = `Added: ${typed}`;'
      ),
      explain: "`innerHTML` treated `<Deluxe>` as a tag. Here it only hid text. With `<img src=x onerror=...>` typed in, it could run someone's code: that's XSS. Rule: text from people goes in with `textContent`."
    },
    write: {
      task: L(
        "Update the grocery list on the page:",
        "1. Add the class `done` to bread.",
        "2. Remove the class `done` from eggs.",
        "3. Count the items **without** `done`, and set `#count` to `2 left to buy`. Count from the page."
      ),
      html: L(
        '<h2>Groceries</h2>',
        '<ul id="grocery-list" class="list">',
        '  <li id="item-milk">milk</li>',
        '  <li id="item-eggs" class="done">eggs</li>',
        '  <li id="item-bread">bread</li>',
        '</ul>',
        '<p id="count"></p>'
      ),
      starter: "// Your code here\n",
      tests: [
        NO_ERRORS,
        { name: "Bread is done", check: R`return document.querySelector("#item-bread").classList.contains("done") || "bread has no done class";` },
        { name: "Eggs is not done", check: R`return !document.querySelector("#item-eggs").classList.contains("done") || "eggs still has done";` },
        { name: "#count says: 2 left to buy", check: R`const t = document.querySelector("#count").textContent; return t === "2 left to buy" || "#count says: " + JSON.stringify(t);` },
        { name: "Counts from the page (1 left when milk is done too)", check: R`const milk = document.querySelector("#item-milk"); milk.classList.add("done"); runEdited(c => c); const t = document.querySelector("#count").textContent; milk.classList.remove("done"); runEdited(c => c); return t === "1 left to buy" || "With milk done too, #count says: " + JSON.stringify(t);` }
      ],
      hints: [
        "`classList.add(\"done\")` and `classList.remove(\"done\")`. For the count, a CSS selector can do the work: `li:not(.done)`.",
        L(
          "```",
          'const left = document.querySelectorAll("#grocery-list li:not(.done)").length;',
          'document.querySelector("#count").textContent = `${left} left to buy`;',
          "```"
        )
      ],
      solution: L(
        'document.querySelector("#item-bread").classList.add("done");',
        'document.querySelector("#item-eggs").classList.remove("done");',
        '',
        'const left = document.querySelectorAll("#grocery-list li:not(.done)").length;',
        'document.querySelector("#count").textContent = `${left} left to buy`;'
      ),
      wrong: [
        { label: "count typed in", code: L('document.querySelector("#item-bread").classList.add("done");', 'document.querySelector("#item-eggs").classList.remove("done");', 'document.querySelector("#count").textContent = "2 left to buy";') },
        { label: "counts every item", code: L('document.querySelector("#item-bread").classList.add("done");', 'document.querySelector("#item-eggs").classList.remove("done");', 'const left = document.querySelectorAll("#grocery-list li").length;', 'document.querySelector("#count").textContent = `${left} left to buy`;') },
        { label: "toggle on eggs twice (stays done)", code: L('document.querySelector("#item-bread").classList.add("done");', 'document.querySelector("#item-eggs").classList.toggle("done");', 'document.querySelector("#item-eggs").classList.toggle("done");', 'const left = document.querySelectorAll("#grocery-list li:not(.done)").length;', 'document.querySelector("#count").textContent = `${left} left to buy`;') },
        { label: "prints instead of updating the page", code: L('document.querySelector("#item-bread").classList.add("done");', 'document.querySelector("#item-eggs").classList.remove("done");', 'const left = document.querySelectorAll("#grocery-list li:not(.done)").length;', 'console.log(`${left} left to buy`);') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        html: '<p id="p"></p>',
        code: L('const p = document.querySelector("#p");', 'p.innerHTML = "<b>hi</b>";', 'console.log(p.textContent);'),
        options: ["hi", "<b>hi</b>", "&lt;b&gt;hi&lt;/b&gt;", "undefined"], answer: 0,
        explain: "`innerHTML` made a real `<b>` element. Its text is just `hi`."
      },
      {
        type: "predict", q: "What will this print?",
        html: '<p id="p"></p>',
        code: L('const p = document.querySelector("#p");', 'p.textContent = "<b>hi</b>";', 'console.log(p.innerHTML);'),
        options: ["&lt;b&gt;hi&lt;/b&gt;", "<b>hi</b>", "hi", "undefined"], answer: 0,
        explain: "`textContent` kept the tags as plain text. As HTML, they're escaped: `&lt;` and `&gt;`. That's why it's safe."
      },
      {
        type: "predict", q: "What will this print?",
        html: '<li id="x">milk</li>',
        code: L('const li = document.querySelector("#x");', 'li.classList.toggle("done");', 'li.classList.toggle("done");', 'console.log(li.classList.contains("done"));'),
        options: ["false", "true", "done", "undefined"], answer: 0,
        explain: "On, then off again."
      },
      {
        q: "You're showing an item name someone typed. Which property?",
        options: ["`textContent`", "`innerHTML`", "`outerHTML`", "`style`"], answer: 0,
        explain: "`textContent` never turns text into tags or scripts."
      }
    ],
    keyIdeas: [
      "`textContent` for text, always for anything a person typed. `innerHTML` reads HTML: check where the text came from.",
      "`classList.add` / `remove` / `toggle` / `contains`. Style with classes and CSS.",
      "A CSS selector can count for you: `li:not(.done)`."
    ]
  });

  /* ===================================================================== 4.3 */
  add({
    id: "4.3",
    title: "Creating elements",
    building: "HQ builds new list items in code instead of writing them in the HTML.",
    idea: {
      text: "`document.createElement` makes an element that isn't on the page yet. Set it up, then `append` it into a parent.",
      html: L(
        '<h2>Groceries</h2>',
        '<ul id="grocery-list" class="list"></ul>'
      ),
      example: L(
        'const list = document.querySelector("#grocery-list");',
        '',
        'const li = document.createElement("li");',
        'li.textContent = "milk";',
        'list.append(li);                 // now it\'s on the page',
        '',
        'const btn = document.createElement("button");',
        'btn.textContent = "Out of";',
        'btn.dataset.name = "milk";       // becomes data-name="milk"',
        'li.append(btn);',
        '',
        'console.log(list.innerHTML);'
      ),
      after: L(
        "- Nothing shows until you `append` it. A forgotten `append` gives an invisible element and no error.",
        "- `append` adds at the end, `prepend` at the start, `el.remove()` takes it out.",
        "- `dataset.name` and the `data-name` attribute are the same thing. It's a handy place to keep an item's id on its element (Lesson 4.6 uses it).",
        "- An element can only be in one place. Appending it again **moves** it."
      )
    },
    tryIt: {
      prompt: L(
        '- Add a second item, `"eggs"`, the same way.',
        "- Use `prepend` instead of `append` for it. Where does it go?",
        "- Comment out `list.append(li);`. What happens to the page?"
      )
    },
    bug: {
      story: "Claude's code should show three items: milk, eggs, bread. Only bread appears, and there's no error. Fix it.",
      html: L(
        '<h2>Groceries</h2>',
        '<ul id="grocery-list" class="list"></ul>'
      ),
      code: L(
        'const list = document.querySelector("#grocery-list");',
        'const names = ["milk", "eggs", "bread"];',
        '',
        'let li;',
        'for (const name of names) {',
        '  li = document.createElement("li");',
        '  li.textContent = name;',
        '}',
        'list.append(li);'
      ),
      tests: [
        NO_ERRORS,
        { name: "The list shows milk, eggs, bread", check: sameTexts("#grocery-list li", ["milk", "eggs", "bread"], "The list shows") }
      ],
      hints: [
        "How many times does `append` run? How many `li`s were made?",
        "Move `list.append(li);` **inside** the loop, after setting the text. (Then `li` can be a `const` inside the loop too.)"
      ],
      fix: L(
        'const list = document.querySelector("#grocery-list");',
        'const names = ["milk", "eggs", "bread"];',
        '',
        'for (const name of names) {',
        '  const li = document.createElement("li");',
        '  li.textContent = name;',
        '  list.append(li);',
        '}'
      ),
      explain: "Three elements were made, but only the last one was appended. The other two were thrown away without a trace. When an element is \"missing\", look for its `append`."
    },
    write: {
      task: L(
        "Build Evan's checklist from the `evanChores` array:",
        "1. For each chore, create an `li` with the chore as its text and the class `evan`. Append it to `#evan-list`.",
        "2. Create a `p` with the id `evan-count` and the text `3 chores`, using the array's length. Append it to `document.body`.",
        "",
        "Use `createElement` and `textContent`, not `innerHTML`."
      ),
      html: L(
        '<h2 class="evan">Evan</h2>',
        '<ul id="evan-list" class="list"></ul>'
      ),
      starter: 'const evanChores = ["make bed", "homework", "pack lunch"];\n\n// Your code here\n',
      tests: [
        { name: "The list shows the 3 chores in order", check: sameTexts("#evan-list li", ["make bed", "homework", "pack lunch"], "The list shows") },
        { name: "Each item has the class evan", check: R`const lis = [...document.querySelectorAll("#evan-list li")]; return (lis.length > 0 && lis.every(li => li.classList.contains("evan"))) || "Not every li has class evan";` },
        { name: "#evan-count says: 3 chores", check: R`const p = document.querySelector("#evan-count"); return (p && p.textContent === "3 chores") || "#evan-count is " + (p ? JSON.stringify(p.textContent) : "missing");` },
        { name: "Uses createElement, not innerHTML", check: R`return (/createElement/.test(src) && !/innerHTML/.test(src)) || "Build elements with createElement";` },
        { name: "Works for a different list", check: R`document.querySelector("#evan-list").replaceChildren(); const old = document.querySelector("#evan-count"); if (old) old.remove(); const r = runWith({ evanChores: ["read", "walk"] }); const got = [...document.querySelectorAll("#evan-list li")].map(li => li.textContent); const p = document.querySelector("#evan-count"); return (JSON.stringify(got) === '["read","walk"]' && p && p.textContent === "2 chores") || "With [read, walk]: " + JSON.stringify(got) + ", " + (p ? p.textContent : "no count") + (r.error ? " " + r.error.message : "");` }
      ],
      hints: [
        "Loop with `for (const chore of evanChores)`. Inside: `createElement(\"li\")`, set `textContent`, `classList.add(\"evan\")`, then `append`.",
        L(
          "After the loop:",
          "```",
          'const p = document.createElement("p");',
          'p.id = "evan-count";',
          'p.textContent = `${evanChores.length} chores`;',
          'document.body.append(p);',
          "```"
        )
      ],
      solution: L(
        'const evanChores = ["make bed", "homework", "pack lunch"];',
        '',
        'const list = document.querySelector("#evan-list");',
        'for (const chore of evanChores) {',
        '  const li = document.createElement("li");',
        '  li.textContent = chore;',
        '  li.classList.add("evan");',
        '  list.append(li);',
        '}',
        '',
        'const count = document.createElement("p");',
        'count.id = "evan-count";',
        'count.textContent = `${evanChores.length} chores`;',
        'document.body.append(count);'
      ),
      wrong: [
        { label: "innerHTML string", code: L('const evanChores = ["make bed", "homework", "pack lunch"];', 'const list = document.querySelector("#evan-list");', 'list.innerHTML = evanChores.map(c => `<li class="evan">${c}</li>`).join("");', 'document.body.innerHTML += `<p id="evan-count">${evanChores.length} chores</p>`;') },
        { label: "append after the loop", code: L('const evanChores = ["make bed", "homework", "pack lunch"];', 'const list = document.querySelector("#evan-list");', 'let li;', 'for (const chore of evanChores) {', '  li = document.createElement("li");', '  li.textContent = chore;', '  li.classList.add("evan");', '}', 'list.append(li);', 'const count = document.createElement("p");', 'count.id = "evan-count";', 'count.textContent = `${evanChores.length} chores`;', 'document.body.append(count);') },
        { label: "no class", code: L('const evanChores = ["make bed", "homework", "pack lunch"];', 'const list = document.querySelector("#evan-list");', 'for (const chore of evanChores) {', '  const li = document.createElement("li");', '  li.textContent = chore;', '  list.append(li);', '}', 'const count = document.createElement("p");', 'count.id = "evan-count";', 'count.textContent = `${evanChores.length} chores`;', 'document.body.append(count);') },
        { label: "count typed in", code: L('const evanChores = ["make bed", "homework", "pack lunch"];', 'const list = document.querySelector("#evan-list");', 'for (const chore of evanChores) {', '  const li = document.createElement("li");', '  li.textContent = chore;', '  li.classList.add("evan");', '  list.append(li);', '}', 'const count = document.createElement("p");', 'count.id = "evan-count";', 'count.textContent = "3 chores";', 'document.body.append(count);') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        html: '<ul id="l"></ul>',
        code: L('const li = document.createElement("li");', 'li.textContent = "milk";', 'console.log(document.querySelectorAll("#l li").length);'),
        options: ["0", "1", "null", "an error"], answer: 0,
        explain: "It was created, but never appended. It isn't on the page."
      },
      {
        type: "predict", q: "What will this print?",
        html: L('<ul id="a"></ul>', '<ul id="b"></ul>'),
        code: L('const a = document.querySelector("#a");', 'const b = document.querySelector("#b");', 'const li = document.createElement("li");', 'a.append(li);', 'b.append(li);', 'console.log(a.children.length, b.children.length);'),
        options: ["0 1", "1 1", "1 0", "2 0"], answer: 0,
        explain: "One element, one place. The second `append` moved it."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const btn = document.createElement("button");', 'btn.dataset.itemId = "7";', 'console.log(btn.getAttribute("data-item-id"));'),
        options: ["7", "null", "undefined", "itemId"], answer: 0,
        explain: "`dataset.itemId` is the `data-item-id` attribute. camelCase in JS, dashes in HTML."
      },
      {
        q: "AI code creates an element, sets its text, and nothing shows. No error. What do you check first?",
        options: ["Whether it was ever appended, and to which parent", "The CSS file", "Whether `createElement` is spelled right", "The browser version"], answer: 0,
        explain: "A misspelled method would throw an error. Silence usually means a missing or misplaced `append`."
      }
    ],
    keyIdeas: [
      "`createElement` makes it, `textContent` fills it, `append` puts it on the page.",
      "No `append`, no element, and no error. One element can only be in one place.",
      "`el.dataset.name` is the `data-name` attribute: a place to keep an id on the element."
    ]
  });

  /* ===================================================================== 4.4 */
  add({
    id: "4.4",
    title: "Rendering a list",
    building: "HQ gets `renderGroceries()`: one function that draws the whole grocery list from the array.",
    idea: {
      text: "[[render|Rendering]] means turning data into elements. The pattern: **clear** the container, then **build** one element per item. Call it again any time the data changes.",
      html: L(
        '<h2>Groceries</h2>',
        '<ul id="grocery-list" class="list"></ul>',
        '<p id="count"></p>'
      ),
      example: L(
        'const groceries = [',
        '  { name: "milk", qty: 2, done: false },',
        '  { name: "eggs", qty: 12, done: true }',
        '];',
        '',
        'function renderGroceries() {',
        '  const list = document.querySelector("#grocery-list");',
        '  list.replaceChildren();                   // 1. clear',
        '  for (const item of groceries) {           // 2. one li per item',
        '    const li = document.createElement("li");',
        '    li.textContent = `${item.qty} x ${item.name}`;',
        '    li.classList.toggle("done", item.done);',
        '    list.append(li);',
        '  }',
        '  document.querySelector("#count").textContent = `${groceries.length} items`;',
        '}',
        '',
        'renderGroceries();',
        'groceries.push({ name: "bread", qty: 1, done: false });',
        'renderGroceries();                          // draw again with the new data'
      ),
      after: L(
        "- `list.replaceChildren()` empties the list. You'll also see `list.innerHTML = \"\"`, which is fine for clearing.",
        "- `classList.toggle(\"done\", item.done)`: the second argument forces it on (`true`) or off (`false`).",
        "- Skip the clear step, and every render adds duplicates. That's this lesson's bug.",
        "- This is the heart of every list in HQ. Unit 5 makes rendering the **only** way the screen changes."
      )
    },
    tryIt: {
      prompt: L(
        "- Push a fourth item and render again.",
        "- Set `groceries[0].done = true;` then render. Milk gets crossed out.",
        "- Delete the clear line. Render a few times. What goes wrong?"
      )
    },
    bug: {
      story: "Claude's list shows milk, eggs, milk, eggs, bread: duplicates after adding bread. It should show each item once. Fix `renderGroceries`.",
      html: L(
        '<h2>Groceries</h2>',
        '<ul id="grocery-list" class="list"></ul>'
      ),
      code: L(
        'const groceries = ["milk", "eggs"];',
        '',
        'function renderGroceries() {',
        '  const list = document.querySelector("#grocery-list");',
        '  for (const name of groceries) {',
        '    const li = document.createElement("li");',
        '    li.textContent = name;',
        '    list.append(li);',
        '  }',
        '}',
        '',
        'renderGroceries();',
        'groceries.push("bread");',
        'renderGroceries();'
      ),
      tests: [
        NO_ERRORS,
        { name: "The list shows milk, eggs, bread once each", check: sameTexts("#grocery-list li", ["milk", "eggs", "bread"], "The list shows") },
        { name: "Rendering again doesn't add duplicates", check: R`renderGroceries(); renderGroceries(); const n = document.querySelectorAll("#grocery-list li").length; return n === 3 || "After two more renders there are " + n + " items";` }
      ],
      hints: [
        "The second render adds all items again on top of the old ones. What should happen first in every render?",
        "Clear the list at the start of the function: `list.replaceChildren();` (or `list.innerHTML = \"\";`)."
      ],
      fix: L(
        'const groceries = ["milk", "eggs"];',
        '',
        'function renderGroceries() {',
        '  const list = document.querySelector("#grocery-list");',
        '  list.replaceChildren();',
        '  for (const name of groceries) {',
        '    const li = document.createElement("li");',
        '    li.textContent = name;',
        '    list.append(li);',
        '  }',
        '}',
        '',
        'renderGroceries();',
        'groceries.push("bread");',
        'renderGroceries();'
      ),
      explain: "A render function must give the same page no matter how many times it runs. That's called being [[idempotent]]. Clear first, then build."
    },
    write: {
      task: L(
        "Write `renderChores(chores)` for Zoe's list. Each chore is `{ task, done }`. It must:",
        "1. Clear `#zoe-list`, then add one `li` per chore with the task as its text. Done chores get the class `done`.",
        "2. Set `#zoe-status` to `Zoe: 1 of 3 done`, or `Zoe: all done!` when every chore is done.",
        "",
        "Use the `chores` parameter, not `zoeChores`. Call `renderChores(zoeChores)` once at the end."
      ),
      html: L(
        '<h2 class="zoe">Zoe</h2>',
        '<ul id="zoe-list" class="list"></ul>',
        '<p id="zoe-status" class="msg"></p>'
      ),
      starter: L(
        'const zoeChores = [',
        '  { task: "make bed", done: true },',
        '  { task: "brush teeth", done: false },',
        '  { task: "pack bag", done: false }',
        '];',
        '',
        '// Your code here',
        ''
      ),
      tests: [
        { name: "Shows the 3 chores", check: sameTexts("#zoe-list li", ["make bed", "brush teeth", "pack bag"], "The list shows") },
        { name: "Only make bed is crossed out", check: R`const d = [...document.querySelectorAll("#zoe-list li")].map(li => li.classList.contains("done")); return JSON.stringify(d) === "[true,false,false]" || "done classes: " + JSON.stringify(d);` },
        { name: "Status: Zoe: 1 of 3 done", check: R`const t = document.querySelector("#zoe-status").textContent; return t === "Zoe: 1 of 3 done" || "Status says: " + JSON.stringify(t);` },
        { name: "Rendering a new list replaces the old one", check: R`const e = tryEvent(() => renderChores([{ task: "read", done: false }, { task: "walk", done: true }])); const got = [...document.querySelectorAll("#zoe-list li")].map(li => li.textContent); const t = document.querySelector("#zoe-status").textContent; return (!e && JSON.stringify(got) === '["read","walk"]' && t === "Zoe: 1 of 2 done") || (e ? e.message : "Got " + JSON.stringify(got) + ", status " + JSON.stringify(t));` },
        { name: "All done: Zoe: all done!", check: R`renderChores([{ task: "read", done: true }]); const t = document.querySelector("#zoe-status").textContent; return t === "Zoe: all done!" || "Status says: " + JSON.stringify(t);` },
        { name: "Shows typed text exactly (no innerHTML for tasks)", check: R`renderChores([{ task: "<b>tidy</b>", done: false }]); const li = document.querySelector("#zoe-list li"); return (li && li.textContent === "<b>tidy</b>") || "The task text was read as HTML";` }
      ],
      hints: [
        "Inside the function: grab the list, `replaceChildren()`, loop over `chores`, create each `li`, `classList.toggle(\"done\", chore.done)`, append.",
        "For the status: `const doneCount = chores.filter(c => c.done).length;` then an `if` for `doneCount === chores.length`."
      ],
      solution: L(
        'const zoeChores = [',
        '  { task: "make bed", done: true },',
        '  { task: "brush teeth", done: false },',
        '  { task: "pack bag", done: false }',
        '];',
        '',
        'function renderChores(chores) {',
        '  const list = document.querySelector("#zoe-list");',
        '  list.replaceChildren();',
        '  for (const chore of chores) {',
        '    const li = document.createElement("li");',
        '    li.textContent = chore.task;',
        '    li.classList.toggle("done", chore.done);',
        '    list.append(li);',
        '  }',
        '',
        '  const doneCount = chores.filter(c => c.done).length;',
        '  const status = document.querySelector("#zoe-status");',
        '  if (doneCount === chores.length) {',
        '    status.textContent = "Zoe: all done!";',
        '  } else {',
        '    status.textContent = `Zoe: ${doneCount} of ${chores.length} done`;',
        '  }',
        '}',
        '',
        'renderChores(zoeChores);'
      ),
      wrong: [
        { label: "no clear", code: L('const zoeChores = [', '  { task: "make bed", done: true },', '  { task: "brush teeth", done: false },', '  { task: "pack bag", done: false }', '];', 'function renderChores(chores) {', '  const list = document.querySelector("#zoe-list");', '  for (const chore of chores) {', '    const li = document.createElement("li");', '    li.textContent = chore.task;', '    li.classList.toggle("done", chore.done);', '    list.append(li);', '  }', '  const doneCount = chores.filter(c => c.done).length;', '  document.querySelector("#zoe-status").textContent = doneCount === chores.length ? "Zoe: all done!" : `Zoe: ${doneCount} of ${chores.length} done`;', '}', 'renderChores(zoeChores);') },
        { label: "uses zoeChores instead of the parameter", code: L('const zoeChores = [', '  { task: "make bed", done: true },', '  { task: "brush teeth", done: false },', '  { task: "pack bag", done: false }', '];', 'function renderChores(chores) {', '  const list = document.querySelector("#zoe-list");', '  list.replaceChildren();', '  for (const chore of zoeChores) {', '    const li = document.createElement("li");', '    li.textContent = chore.task;', '    li.classList.toggle("done", chore.done);', '    list.append(li);', '  }', '  const doneCount = zoeChores.filter(c => c.done).length;', '  document.querySelector("#zoe-status").textContent = doneCount === zoeChores.length ? "Zoe: all done!" : `Zoe: ${doneCount} of ${zoeChores.length} done`;', '}', 'renderChores(zoeChores);') },
        { label: "innerHTML for the task text", code: L('const zoeChores = [', '  { task: "make bed", done: true },', '  { task: "brush teeth", done: false },', '  { task: "pack bag", done: false }', '];', 'function renderChores(chores) {', '  const list = document.querySelector("#zoe-list");', '  list.innerHTML = chores.map(c => `<li class="${c.done ? "done" : ""}">${c.task}</li>`).join("");', '  const doneCount = chores.filter(c => c.done).length;', '  document.querySelector("#zoe-status").textContent = doneCount === chores.length ? "Zoe: all done!" : `Zoe: ${doneCount} of ${chores.length} done`;', '}', 'renderChores(zoeChores);') },
        { label: "no all-done message", code: L('const zoeChores = [', '  { task: "make bed", done: true },', '  { task: "brush teeth", done: false },', '  { task: "pack bag", done: false }', '];', 'function renderChores(chores) {', '  const list = document.querySelector("#zoe-list");', '  list.replaceChildren();', '  for (const chore of chores) {', '    const li = document.createElement("li");', '    li.textContent = chore.task;', '    li.classList.toggle("done", chore.done);', '    list.append(li);', '  }', '  const doneCount = chores.filter(c => c.done).length;', '  document.querySelector("#zoe-status").textContent = `Zoe: ${doneCount} of ${chores.length} done`;', '}', 'renderChores(zoeChores);') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        html: '<ul id="l"></ul>',
        code: L('function render() {', '  for (const n of ["a", "b"]) {', '    const li = document.createElement("li");', '    li.textContent = n;', '    document.querySelector("#l").append(li);', '  }', '}', 'render();', 'render();', 'console.log(document.querySelectorAll("#l li").length);'),
        options: ["4", "2", "0", "an error"], answer: 0,
        explain: "No clear step, so the second render adds two more."
      },
      {
        type: "predict", q: "What will this print?",
        html: '<li id="x" class="done">milk</li>',
        code: L('const li = document.querySelector("#x");', 'li.classList.toggle("done", true);', 'console.log(li.classList.contains("done"));'),
        options: ["true", "false", "undefined", "done"], answer: 0,
        explain: "With a second argument, `toggle` doesn't flip. `true` means \"make sure it's on\"."
      },
      {
        q: "Why re-render the whole list instead of changing one `li`?",
        options: ["The screen always matches the data, from one place in the code", "It's always faster", "Browsers require it", "It avoids using arrays"], answer: 0,
        explain: "Small lists render in a blink. The win is simplicity: one function decides what the list looks like."
      },
      {
        q: "A render function adds duplicates every time it runs. What's missing?",
        options: ["Clearing the container first", "A `return`", "`defer` on the script", "A `const`"], answer: 0,
        explain: "Clear, then build. Every time."
      }
    ],
    keyIdeas: [
      "Render = clear the container, then build one element per data item.",
      "Call the render function after **every** data change. Running it twice must give the same page.",
      "`classList.toggle(\"done\", item.done)` sets a class from a boolean."
    ]
  });

  /* ===================================================================== 4.5 */
  add({
    id: "4.5",
    title: "Click events",
    building: "HQ's buttons come alive: a click adds eggs to the count.",
    idea: {
      text: "An [[event listener]] is a function the browser calls when something happens, like a click. You hand it the function. You don't call it yourself.",
      html: L(
        '<h2>Groceries</h2>',
        '<p id="count">0 eggs</p>',
        '<button id="add-btn">Add egg</button>'
      ),
      example: L(
        'let eggs = 0;',
        'const button = document.querySelector("#add-btn");',
        'const label = document.querySelector("#count");',
        '',
        'function addEgg(event) {',
        '  eggs = eggs + 1;',
        '  label.textContent = `${eggs} eggs`;',
        '  console.log("Clicked:", event.target.textContent);',
        '}',
        '',
        'button.addEventListener("click", addEgg);   // addEgg, no ()'
      ),
      after: L(
        "- Pass the function, don't call it: `addEventListener(\"click\", addEgg)`. With `addEgg()` it runs once, right now, and the click does nothing.",
        "- The browser passes an `event` object. `event.target` is the element that was clicked.",
        "- Add each listener **once**. Adding it again means the function runs twice per click. A common place for this bug: inside a render function.",
        "- Use a real `<button>`. It gets keyboard support (Enter and Space) for free, which a clickable `<div>` doesn't.",
        "- Arrow functions work too: `button.addEventListener(\"click\", () => { ... });`"
      )
    },
    tryIt: {
      prompt: L(
        "- Click the button in the preview a few times. Then use Tab to reach it and press Enter.",
        "- Change the last line to `addEgg()` with parentheses. What happens before you click?",
        "- Add the same listener a second time. How much does one click add?"
      )
    },
    bug: {
      story: "Claude's \"Add egg\" button adds 1 on the first click, 2 on the second, then 4. Three clicks should give `3 eggs`. Fix it.",
      html: L(
        '<h2>Groceries</h2>',
        '<p id="count">0 eggs</p>',
        '<button id="add-btn">Add egg</button>'
      ),
      code: L(
        'let eggs = 0;',
        'const button = document.querySelector("#add-btn");',
        'const label = document.querySelector("#count");',
        '',
        'function render() {',
        '  label.textContent = `${eggs} eggs`;',
        '  button.addEventListener("click", () => {',
        '    eggs = eggs + 1;',
        '    render();',
        '  });',
        '}',
        '',
        'render();'
      ),
      tests: [
        NO_ERRORS,
        { name: "Starts at 0 eggs", check: R`const t = document.querySelector("#count").textContent; return t === "0 eggs" || "Before any click it says: " + JSON.stringify(t);` },
        { name: "Three clicks show 3 eggs", check: R`const b = document.querySelector("#add-btn"); for (let i = 0; i < 3; i++) { const e = tryEvent(() => b.click()); if (e) return e.name + ": " + e.message; } const t = document.querySelector("#count").textContent; return t === "3 eggs" || "After 3 clicks it says: " + JSON.stringify(t);` }
      ],
      hints: [
        "How many times does `render()` run? Each time, what does it add to the button?",
        "Move the `addEventListener` block out of `render`, below it. `render` should only update the text."
      ],
      fix: L(
        'let eggs = 0;',
        'const button = document.querySelector("#add-btn");',
        'const label = document.querySelector("#count");',
        '',
        'function render() {',
        '  label.textContent = `${eggs} eggs`;',
        '}',
        '',
        'button.addEventListener("click", () => {',
        '  eggs = eggs + 1;',
        '  render();',
        '});',
        '',
        'render();'
      ),
      explain: "Every render added one more listener, so the number of listeners grew with each click. Rule: render draws, listeners are added once, outside it. When one click does something twice, search for `addEventListener` inside a function that runs more than once."
    },
    write: {
      task: L(
        "Make the **Reset** button reset Zoe's checklist. When it's clicked:",
        "1. Remove the class `done` from every chore in `#zoe-list`.",
        "2. Set `#status` to `Zoe: 0 of 3 done`, counting from the page.",
        "",
        "Nothing should change until the button is clicked."
      ),
      html: L(
        '<h2 class="zoe">Zoe</h2>',
        '<ul id="zoe-list" class="list">',
        '  <li class="done">make bed</li>',
        '  <li class="done">brush teeth</li>',
        '  <li>pack bag</li>',
        '</ul>',
        '<p id="status" class="msg">Zoe: 2 of 3 done</p>',
        '<button id="reset-btn">Reset</button>'
      ),
      starter: "// Your code here\n",
      tests: [
        { name: "Nothing changes before a click", check: R`const n = document.querySelectorAll("#zoe-list .done").length; return (errors.length === 0 && n === 2) || (errors.length ? errors[0].message : "Before any click, " + n + " chores are done (should be 2)");` },
        { name: "A click un-crosses every chore", check: R`const e = tryEvent(() => document.querySelector("#reset-btn").click()); if (e) return e.name + ": " + e.message; const n = document.querySelectorAll("#zoe-list .done").length; return n === 0 || n + " chores are still done";` },
        { name: "Status says: Zoe: 0 of 3 done", check: R`const t = document.querySelector("#status").textContent; return t === "Zoe: 0 of 3 done" || "Status says: " + JSON.stringify(t);` },
        { name: "Counts from the page", check: R`const list = document.querySelector("#zoe-list"); const li = document.createElement("li"); li.textContent = "feed Yoshi"; li.className = "done"; list.append(li); tryEvent(() => document.querySelector("#reset-btn").click()); const t = document.querySelector("#status").textContent; li.remove(); return t === "Zoe: 0 of 4 done" || "With a 4th chore added, status says: " + JSON.stringify(t);` }
      ],
      hints: [
        "Start with `document.querySelector(\"#reset-btn\").addEventListener(\"click\", () => { ... });`. Everything else goes inside the braces.",
        "Inside: `const chores = document.querySelectorAll(\"#zoe-list li\");` then `for (const li of chores) li.classList.remove(\"done\");` and set the status with `${chores.length}`."
      ],
      solution: L(
        'const resetButton = document.querySelector("#reset-btn");',
        '',
        'resetButton.addEventListener("click", () => {',
        '  const chores = document.querySelectorAll("#zoe-list li");',
        '  for (const li of chores) {',
        '    li.classList.remove("done");',
        '  }',
        '  const doneCount = document.querySelectorAll("#zoe-list .done").length;',
        '  document.querySelector("#status").textContent = `Zoe: ${doneCount} of ${chores.length} done`;',
        '});'
      ),
      wrong: [
        { label: "calls the function instead of passing it", code: L('function reset() {', '  const chores = document.querySelectorAll("#zoe-list li");', '  for (const li of chores) li.classList.remove("done");', '  document.querySelector("#status").textContent = `Zoe: 0 of ${chores.length} done`;', '}', 'document.querySelector("#reset-btn").addEventListener("click", reset());') },
        { label: "only the first chore (querySelector)", code: L('document.querySelector("#reset-btn").addEventListener("click", () => {', '  document.querySelector("#zoe-list li").classList.remove("done");', '  document.querySelector("#status").textContent = "Zoe: 0 of 3 done";', '});') },
        { label: "\"onclick\" as the event name", code: L('document.querySelector("#reset-btn").addEventListener("onclick", () => {', '  const chores = document.querySelectorAll("#zoe-list li");', '  for (const li of chores) li.classList.remove("done");', '  document.querySelector("#status").textContent = `Zoe: 0 of ${chores.length} done`;', '});') },
        { label: "status typed in", code: L('document.querySelector("#reset-btn").addEventListener("click", () => {', '  const chores = document.querySelectorAll("#zoe-list li");', '  for (const li of chores) li.classList.remove("done");', '  document.querySelector("#status").textContent = "Zoe: 0 of 3 done";', '});') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        html: '<button id="b">Go</button>',
        code: L('const b = document.querySelector("#b");', 'b.addEventListener("click", () => console.log("hi"));', 'b.addEventListener("click", () => console.log("hi"));', 'b.click();'),
        options: ["hi\nhi", "hi", "Nothing", "an error"], answer: 0,
        explain: "Two listeners, so one click runs both."
      },
      {
        type: "predict", q: "What will this print? (Nobody clicks.)",
        html: '<button id="b">Go</button>',
        code: L('function sayHi() {', '  console.log("hi");', '}', 'document.querySelector("#b").addEventListener("click", sayHi());'),
        options: ["hi", "Nothing", "an error", "undefined"], answer: 0,
        explain: "`sayHi()` runs right away, and its result (`undefined`) is what got passed. Clicks now do nothing."
      },
      {
        type: "predict", q: "What will this print?",
        html: '<button id="b">Save</button>',
        code: L('document.querySelector("#b").addEventListener("click", (event) => {', '  console.log(event.target.textContent);', '});', 'document.querySelector("#b").click();'),
        options: ["Save", "click", "b", "undefined"], answer: 0,
        explain: "`event.target` is the clicked element: the button."
      },
      {
        q: "Why use `<button>` rather than a `<div>` with a click listener?",
        options: ["Buttons work with the keyboard and screen readers for free", "Divs can't have listeners", "Buttons are faster", "Divs can't be styled"], answer: 0,
        explain: "You know this from HTML: the right element brings focus, Enter and Space, and its role."
      }
    ],
    keyIdeas: [
      "`el.addEventListener(\"click\", fn)`: pass `fn`, don't call `fn()`.",
      "Add each listener once, never inside a render. One click doing something twice means a doubled listener.",
      "`event.target` is the element that was clicked."
    ]
  });

  /* ===================================================================== 4.6 */
  const PANTRY_HTML = L(
    '<h2>Pantry</h2>',
    '<ul id="pantry" class="list">',
    '  <li>rice <button data-name="rice"><span class="icon">x</span> out</button></li>',
    '  <li>eggs <button data-name="eggs"><span class="icon">x</span> out</button></li>',
    '</ul>',
    '<p id="message" class="msg"></p>'
  );

  add({
    id: "4.6",
    title: "Event delegation",
    building: "HQ's pantry gets working \"out\" buttons, with one listener for the whole list.",
    idea: {
      text: "[[event delegation|Event delegation]]: put **one** listener on the list, not one on each button. Clicks bubble up from the button to the list. Then work out which button it came from.",
      html: PANTRY_HTML,
      example: L(
        'const pantry = document.querySelector("#pantry");',
        '',
        'pantry.addEventListener("click", (event) => {',
        '  const button = event.target.closest("button");',
        '  if (!button) return;                 // clicked the list, not a button',
        '',
        '  const name = button.dataset.name;    // from data-name="rice"',
        '  document.querySelector("#message").textContent = `Out of ${name}`;',
        '});'
      ),
      after: L(
        "- Clicks [[bubbling|bubble]]: the click goes to the button, then its parents, all the way up. The list's listener hears clicks on anything inside it.",
        "- `event.target` is the **innermost** thing clicked, maybe the little icon `<span>`. `closest(\"button\")` walks up from there to the nearest button (or `null`).",
        "- `if (!button) return;` skips clicks on the gaps between buttons.",
        "- `dataset` tells you **which** item. That's what the `data-name` in Lesson 4.3 was for.",
        "- Why bother: when you re-render the list, the buttons are new, but the list's listener is still there. No re-adding, no doubled listeners."
      )
    },
    tryIt: {
      prompt: L(
        "- Click the little `x` and the word `out`. Same result?",
        "- Replace `event.target.closest(\"button\")` with `event.target`. Click the `x` now.",
        '- Log `event.target.tagName` to see what was really clicked.'
      )
    },
    bug: {
      story: "Clicking an \"out\" button sometimes says `Out of undefined`, especially when you hit the little `x`. Fix it so any click on a button names its item, and clicks outside the buttons do nothing.",
      html: PANTRY_HTML,
      code: L(
        'const pantry = document.querySelector("#pantry");',
        'const message = document.querySelector("#message");',
        '',
        'pantry.addEventListener("click", (event) => {',
        '  const name = event.target.dataset.name;',
        '  message.textContent = `Out of ${name}`;',
        '});'
      ),
      tests: [
        NO_ERRORS,
        { name: "Clicking the eggs button says: Out of eggs", check: R`const m = document.querySelector("#message"); m.textContent = ""; const e = tryEvent(() => document.querySelector('[data-name="eggs"]').click()); if (e) return e.name + ": " + e.message; return m.textContent === "Out of eggs" || "It says: " + JSON.stringify(m.textContent);` },
        { name: "Clicking the x inside rice says: Out of rice", check: R`const m = document.querySelector("#message"); m.textContent = ""; const e = tryEvent(() => document.querySelector('[data-name="rice"] .icon').click()); if (e) return e.name + ": " + e.message; return m.textContent === "Out of rice" || "It says: " + JSON.stringify(m.textContent);` },
        { name: "Clicking the list itself does nothing", check: R`const m = document.querySelector("#message"); m.textContent = ""; const e = tryEvent(() => document.querySelector("#pantry li").click()); if (e) return e.name + ": " + e.message; return m.textContent === "" || "Clicking the row (not its button) set: " + JSON.stringify(m.textContent);` }
      ],
      hints: [
        "When you click the `x`, `event.target` is the `<span>`, which has no `data-name`. How do you get from the span to its button?",
        "`const button = event.target.closest(\"button\");` then `if (!button) return;` and read `button.dataset.name`."
      ],
      fix: L(
        'const pantry = document.querySelector("#pantry");',
        'const message = document.querySelector("#message");',
        '',
        'pantry.addEventListener("click", (event) => {',
        '  const button = event.target.closest("button");',
        '  if (!button) return;',
        '  message.textContent = `Out of ${button.dataset.name}`;',
        '});'
      ),
      explain: "`event.target` is whatever was clicked, which is often a child of the element you care about. With delegation, always go up with `closest`, and always handle `null`. In review: `event.target.dataset` in a delegated listener is a warning sign."
    },
    write: {
      task: L(
        "Make Zoe's chores clickable. `render()` is done: each `li` has `data-index`.",
        "",
        "Add **one** click listener to `#zoe-list`. On a click:",
        "1. Find the clicked `li` with `closest`. If there isn't one, stop.",
        "2. Flip that chore's `done` in `zoeChores` (true becomes false, false becomes true).",
        "3. Call `render()`.",
        "",
        "Change the data, then render. Don't change the `li` classes yourself."
      ),
      html: L(
        '<h2 class="zoe">Zoe</h2>',
        '<ul id="zoe-list" class="list"></ul>'
      ),
      starter: L(
        'const zoeChores = [',
        '  { task: "make bed", done: false },',
        '  { task: "brush teeth", done: false },',
        '  { task: "pack bag", done: true }',
        '];',
        '',
        'function render() {',
        '  const list = document.querySelector("#zoe-list");',
        '  list.replaceChildren();',
        '  zoeChores.forEach((chore, index) => {',
        '    const li = document.createElement("li");',
        '    li.textContent = chore.task;',
        '    li.dataset.index = index;',
        '    li.classList.toggle("done", chore.done);',
        '    list.append(li);',
        '  });',
        '}',
        '',
        'render();',
        '',
        '// Your code here',
        ''
      ),
      tests: [
        { name: "Clicking brush teeth marks it done", check: R`const e = tryEvent(() => document.querySelectorAll("#zoe-list li")[1].click()); if (e) return e.name + ": " + e.message; return (zoeChores[1].done === true && document.querySelectorAll("#zoe-list li")[1].classList.contains("done")) || "zoeChores[1].done is " + fmt(zoeChores[1].done);` },
        { name: "Clicking it again (after the re-render) un-marks it", check: R`const e = tryEvent(() => document.querySelectorAll("#zoe-list li")[1].click()); if (e) return e.name + ": " + e.message; return zoeChores[1].done === false || "After a second click, zoeChores[1].done is " + fmt(zoeChores[1].done);` },
        { name: "Only the clicked chore changes", check: R`tryEvent(() => document.querySelectorAll("#zoe-list li")[2].click()); const d = zoeChores.map(c => c.done); tryEvent(() => document.querySelectorAll("#zoe-list li")[2].click()); return JSON.stringify(d) === "[false,false,false]" || "After clicking pack bag: " + JSON.stringify(d);` },
        { name: "Clicking the list's empty space does nothing", check: R`const before = JSON.stringify(zoeChores); const e = tryEvent(() => document.querySelector("#zoe-list").click()); if (e) return "Clicking the list itself caused " + e.name + ": " + e.message; return JSON.stringify(zoeChores) === before || "The data changed";` },
        { name: "One listener on the list", check: R`return /#zoe-list|\.closest/.test(src) && (src.match(/addEventListener/g) || []).length === 1 || "Use exactly one addEventListener, on #zoe-list";` }
      ],
      hints: [
        "Start with `document.querySelector(\"#zoe-list\").addEventListener(\"click\", (event) => { ... });`. Inside: `const li = event.target.closest(\"li\"); if (!li) return;`",
        "Then `const chore = zoeChores[li.dataset.index];` and `chore.done = !chore.done;` then `render();`"
      ],
      solution: L(
        'const zoeChores = [',
        '  { task: "make bed", done: false },',
        '  { task: "brush teeth", done: false },',
        '  { task: "pack bag", done: true }',
        '];',
        '',
        'function render() {',
        '  const list = document.querySelector("#zoe-list");',
        '  list.replaceChildren();',
        '  zoeChores.forEach((chore, index) => {',
        '    const li = document.createElement("li");',
        '    li.textContent = chore.task;',
        '    li.dataset.index = index;',
        '    li.classList.toggle("done", chore.done);',
        '    list.append(li);',
        '  });',
        '}',
        '',
        'render();',
        '',
        'document.querySelector("#zoe-list").addEventListener("click", (event) => {',
        '  const li = event.target.closest("li");',
        '  if (!li) return;',
        '  const chore = zoeChores[li.dataset.index];',
        '  chore.done = !chore.done;',
        '  render();',
        '});'
      ),
      after: "Notice the shape: a click changes the **data**, then `render()` redraws from the data. That's the whole idea of Unit 5.",
      wrong: [
        { label: "a listener on each li (lost after re-render)", code: L('const zoeChores = [', '  { task: "make bed", done: false },', '  { task: "brush teeth", done: false },', '  { task: "pack bag", done: true }', '];', 'function render() {', '  const list = document.querySelector("#zoe-list");', '  list.replaceChildren();', '  zoeChores.forEach((chore, index) => {', '    const li = document.createElement("li");', '    li.textContent = chore.task;', '    li.dataset.index = index;', '    li.classList.toggle("done", chore.done);', '    list.append(li);', '  });', '}', 'render();', 'for (const li of document.querySelectorAll("#zoe-list li")) {', '  li.addEventListener("click", () => {', '    const chore = zoeChores[li.dataset.index];', '    chore.done = !chore.done;', '    render();', '  });', '}') },
        { label: "no null check", code: L('const zoeChores = [', '  { task: "make bed", done: false },', '  { task: "brush teeth", done: false },', '  { task: "pack bag", done: true }', '];', 'function render() {', '  const list = document.querySelector("#zoe-list");', '  list.replaceChildren();', '  zoeChores.forEach((chore, index) => {', '    const li = document.createElement("li");', '    li.textContent = chore.task;', '    li.dataset.index = index;', '    li.classList.toggle("done", chore.done);', '    list.append(li);', '  });', '}', 'render();', 'document.querySelector("#zoe-list").addEventListener("click", (event) => {', '  const chore = zoeChores[event.target.closest("li").dataset.index];', '  chore.done = !chore.done;', '  render();', '});') },
        { label: "always sets done to true", code: L('const zoeChores = [', '  { task: "make bed", done: false },', '  { task: "brush teeth", done: false },', '  { task: "pack bag", done: true }', '];', 'function render() {', '  const list = document.querySelector("#zoe-list");', '  list.replaceChildren();', '  zoeChores.forEach((chore, index) => {', '    const li = document.createElement("li");', '    li.textContent = chore.task;', '    li.dataset.index = index;', '    li.classList.toggle("done", chore.done);', '    list.append(li);', '  });', '}', 'render();', 'document.querySelector("#zoe-list").addEventListener("click", (event) => {', '  const li = event.target.closest("li");', '  if (!li) return;', '  zoeChores[li.dataset.index].done = true;', '  render();', '});') },
        { label: "toggles the class, not the data", code: L('const zoeChores = [', '  { task: "make bed", done: false },', '  { task: "brush teeth", done: false },', '  { task: "pack bag", done: true }', '];', 'function render() {', '  const list = document.querySelector("#zoe-list");', '  list.replaceChildren();', '  zoeChores.forEach((chore, index) => {', '    const li = document.createElement("li");', '    li.textContent = chore.task;', '    li.dataset.index = index;', '    li.classList.toggle("done", chore.done);', '    list.append(li);', '  });', '}', 'render();', 'document.querySelector("#zoe-list").addEventListener("click", (event) => {', '  const li = event.target.closest("li");', '  if (!li) return;', '  li.classList.toggle("done");', '});') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print? (The span is clicked.)",
        html: '<button id="b" data-name="rice"><span id="s">x</span> out</button>',
        code: L('document.querySelector("#b").addEventListener("click", (event) => {', '  console.log(event.target.tagName, event.target.dataset.name);', '});', 'document.querySelector("#s").click();'),
        options: ["SPAN undefined", "BUTTON rice", "SPAN rice", "Nothing"], answer: 0,
        explain: "The click bubbled up to the button's listener, but `event.target` is still the span."
      },
      {
        type: "predict", q: "What will this print?",
        html: '<ul id="l"><li><button id="b">out</button></li></ul>',
        code: L('document.querySelector("#l").addEventListener("click", () => console.log("list"));', 'document.querySelector("#b").addEventListener("click", () => console.log("button"));', 'document.querySelector("#b").click();'),
        options: ["button\nlist", "list\nbutton", "button", "list"], answer: 0,
        explain: "Bubbling goes from the inside out: the button first, then its parents."
      },
      {
        type: "predict", q: "What will this print?",
        html: '<ul id="l"><li id="x">milk</li></ul>',
        code: 'console.log(document.querySelector("#x").closest("button"));',
        options: ["null", "undefined", "an error", "the li"], answer: 0,
        explain: "There's no button around the li, so `closest` gives `null`. That's why you need `if (!button) return;`."
      },
      {
        q: "Why is one listener on the list better than one per item, when the list re-renders?",
        options: ["The list element stays, so its listener keeps working. New items need nothing.", "It runs faster per click", "Items can't have listeners", "It stops bubbling"], answer: 0,
        explain: "Re-rendering replaces every `li`, and their listeners go with them."
      }
    ],
    keyIdeas: [
      "One listener on the parent hears clicks from everything inside it (bubbling).",
      "`event.target.closest(\"button\")` finds the real button, even when a child was clicked. Then check for `null`.",
      "`dataset` says which item. Change the data, then render."
    ]
  });

  /* ===================================================================== 4.7 */
  const FORM_HTML = L(
    '<h2>Groceries</h2>',
    '<form id="add-form">',
    '  <label for="item-input">Item</label>',
    '  <input id="item-input" autocomplete="off">',
    '  <button>Add</button>',
    '</form>',
    '<p id="msg" class="msg"></p>',
    '<ul id="grocery-list" class="list"></ul>'
  );

  add({
    id: "4.7",
    title: "Forms and submit",
    building: "HQ's \"add item\" form works: type a name, press Enter, and it's on the list.",
    idea: {
      text: "Listen for **submit** on the form, not click on the button. Then the Enter key works too. First thing in the handler: `event.preventDefault()`, or the browser reloads the page.",
      html: FORM_HTML,
      example: L(
        'const form = document.querySelector("#add-form");',
        'const input = document.querySelector("#item-input");',
        'const list = document.querySelector("#grocery-list");',
        '',
        'form.addEventListener("submit", (event) => {',
        '  event.preventDefault();             // stay on this page',
        '  const name = input.value.trim();    // read it NOW, inside the handler',
        '  if (name === "") return;',
        '',
        '  const li = document.createElement("li");',
        '  li.textContent = name;',
        '  list.append(li);',
        '',
        '  input.value = "";                   // clear for the next one',
        '  input.focus();',
        '});'
      ),
      after: L(
        "- Without [[preventDefault]] the form does its old HTML job: send the data and load a new page. Your new item flashes and vanishes.",
        "- `input.value` is always a **string**, even in `type=\"number\"`. Convert with `Number(...)`.",
        "- Read `.value` inside the handler. Read it at the top of the file, and you get what was there at load: an empty string.",
        "- `.trim()` removes spaces at both ends, so `\"   \"` counts as empty.",
        "- HTML's `required` attribute also stops empty submits. You know it from HTML; the JS check is still worth having."
      )
    },
    tryIt: {
      prompt: L(
        "- Add a few items in the preview, using Enter.",
        "- Comment out `event.preventDefault();` and add an item. What happens to the preview?",
        "- Type only spaces and press Enter."
      )
    },
    bug: {
      story: "When you add an item, it appears for a split second, then the whole page resets and it's gone. Fix it.",
      html: FORM_HTML,
      code: L(
        'const form = document.querySelector("#add-form");',
        'const input = document.querySelector("#item-input");',
        'const list = document.querySelector("#grocery-list");',
        '',
        'form.addEventListener("submit", (event) => {',
        '  const li = document.createElement("li");',
        '  li.textContent = input.value;',
        '  list.append(li);',
        '  input.value = "";',
        '});'
      ),
      tests: [
        NO_ERRORS,
        { name: "Submitting adds the item to the list", check: R`document.querySelector("#item-input").value = "milk"; const r = submitForm(document.querySelector("#add-form")); if (r.error) return r.error.name + ": " + r.error.message; const got = ` + texts("#grocery-list li") + R`; return got.includes("milk") || "The list shows: " + JSON.stringify(got);` },
        { name: "The page doesn't reload", check: R`document.querySelector("#item-input").value = "eggs"; const r = submitForm(document.querySelector("#add-form")); return r.prevented || "The form still submits and reloads the page";` }
      ],
      hints: [
        "What does a form do by default when it's submitted, in plain HTML?",
        "Add `event.preventDefault();` as the first line inside the handler."
      ],
      fix: L(
        'const form = document.querySelector("#add-form");',
        'const input = document.querySelector("#item-input");',
        'const list = document.querySelector("#grocery-list");',
        '',
        'form.addEventListener("submit", (event) => {',
        '  event.preventDefault();',
        '  const li = document.createElement("li");',
        '  li.textContent = input.value;',
        '  list.append(li);',
        '  input.value = "";',
        '});'
      ),
      explain: "The code worked, then the browser reloaded the page and wiped it. \"It works for a moment, then resets\" almost always means a missing `preventDefault()` on a form."
    },
    write: {
      task: L(
        "Make the form add items to `groceries`. On submit:",
        "1. Stop the page reload.",
        "2. Read the input and trim it. If it's empty, set `#msg` to `Type an item first` and stop.",
        "3. Otherwise push `{ name, qty: 1, done: false }` onto `groceries`, call `render()`, clear the input, and clear `#msg`.",
        "",
        "`render()` is done for you."
      ),
      html: FORM_HTML,
      starter: L(
        'const groceries = [{ name: "milk", qty: 1, done: false }];',
        '',
        'function render() {',
        '  const list = document.querySelector("#grocery-list");',
        '  list.replaceChildren();',
        '  for (const item of groceries) {',
        '    const li = document.createElement("li");',
        '    li.textContent = item.name;',
        '    list.append(li);',
        '  }',
        '}',
        '',
        'render();',
        '',
        '// Your code here',
        ''
      ),
      tests: [
        { name: "The page doesn't reload", check: R`document.querySelector("#item-input").value = "eggs"; const r = submitForm(document.querySelector("#add-form")); if (r.error) return r.error.name + ": " + r.error.message; return r.prevented || "The form still reloads the page (or the submit listener is missing)";` },
        { name: "Adds { name: \"eggs\", qty: 1, done: false }", check: R`const last = groceries[groceries.length - 1]; return JSON.stringify(last) === '{"name":"eggs","qty":1,"done":false}' || "The last item is " + fmt(last);` },
        { name: "The list on the page shows eggs", check: R`const got = ` + texts("#grocery-list li") + R`; return JSON.stringify(got) === '["milk","eggs"]' || "The list shows: " + JSON.stringify(got);` },
        { name: "Clears the input", check: R`const v = document.querySelector("#item-input").value; return v === "" || "The input still says " + JSON.stringify(v);` },
        { name: "Trims spaces: \"  jam  \" becomes jam", check: R`document.querySelector("#item-input").value = "  jam  "; submitForm(document.querySelector("#add-form")); const last = groceries[groceries.length - 1]; return (last && last.name === "jam") || "The last item's name is " + fmt(last && last.name);` },
        { name: "Spaces only: not added, message shown", check: R`const n = groceries.length; document.querySelector("#item-input").value = "   "; const r = submitForm(document.querySelector("#add-form")); if (r.error) return r.error.name + ": " + r.error.message; const msg = document.querySelector("#msg").textContent; return (groceries.length === n && msg === "Type an item first") || "groceries has " + groceries.length + " items (was " + n + "), #msg says " + JSON.stringify(msg);` },
        { name: "The message clears after a good add", check: R`document.querySelector("#item-input").value = "tea"; submitForm(document.querySelector("#add-form")); const msg = document.querySelector("#msg").textContent; return msg === "" || "#msg still says " + JSON.stringify(msg);` }
      ],
      hints: [
        "`document.querySelector(\"#add-form\").addEventListener(\"submit\", (event) => { ... });` First line inside: `event.preventDefault();`",
        "`const name = input.value.trim();` then `if (name === \"\") { msg.textContent = \"Type an item first\"; return; }`. After that: `push`, `render()`, `input.value = \"\"`, `msg.textContent = \"\"`."
      ],
      solution: L(
        'const groceries = [{ name: "milk", qty: 1, done: false }];',
        '',
        'function render() {',
        '  const list = document.querySelector("#grocery-list");',
        '  list.replaceChildren();',
        '  for (const item of groceries) {',
        '    const li = document.createElement("li");',
        '    li.textContent = item.name;',
        '    list.append(li);',
        '  }',
        '}',
        '',
        'render();',
        '',
        'const form = document.querySelector("#add-form");',
        'const input = document.querySelector("#item-input");',
        'const msg = document.querySelector("#msg");',
        '',
        'form.addEventListener("submit", (event) => {',
        '  event.preventDefault();',
        '  const name = input.value.trim();',
        '  if (name === "") {',
        '    msg.textContent = "Type an item first";',
        '    return;',
        '  }',
        '  groceries.push({ name, qty: 1, done: false });',
        '  render();',
        '  input.value = "";',
        '  msg.textContent = "";',
        '});'
      ),
      after: "That's HQ's add-item form. With `moveOutOfItem` from 3.6 and the clickable lists from 4.6, the pieces are all here. Unit 5 joins them into one app that remembers.",
      wrong: (function () {
        const top = [
          'const groceries = [{ name: "milk", qty: 1, done: false }];',
          'function render() {',
          '  const list = document.querySelector("#grocery-list");',
          '  list.replaceChildren();',
          '  for (const item of groceries) {',
          '    const li = document.createElement("li");',
          '    li.textContent = item.name;',
          '    list.append(li);',
          '  }',
          '}',
          'render();',
          'const form = document.querySelector("#add-form");',
          'const input = document.querySelector("#item-input");',
          'const msg = document.querySelector("#msg");'
        ];
        const body = function (lines) { return L.apply(null, top.concat(lines)); };
        return [
          { label: "click on the button instead of submit", code: body(['document.querySelector("#add-form button").addEventListener("click", (event) => {', '  event.preventDefault();', '  const name = input.value.trim();', '  if (name === "") { msg.textContent = "Type an item first"; return; }', '  groceries.push({ name, qty: 1, done: false });', '  render();', '  input.value = "";', '  msg.textContent = "";', '});']) },
          { label: "reads the value outside the handler", code: body(['const name = input.value.trim();', 'form.addEventListener("submit", (event) => {', '  event.preventDefault();', '  if (name === "") { msg.textContent = "Type an item first"; return; }', '  groceries.push({ name, qty: 1, done: false });', '  render();', '  input.value = "";', '  msg.textContent = "";', '});']) },
          { label: "no trim", code: body(['form.addEventListener("submit", (event) => {', '  event.preventDefault();', '  const name = input.value;', '  if (name === "") { msg.textContent = "Type an item first"; return; }', '  groceries.push({ name, qty: 1, done: false });', '  render();', '  input.value = "";', '  msg.textContent = "";', '});']) },
          { label: "adds to the page but not to groceries", code: body(['form.addEventListener("submit", (event) => {', '  event.preventDefault();', '  const name = input.value.trim();', '  if (name === "") { msg.textContent = "Type an item first"; return; }', '  const li = document.createElement("li");', '  li.textContent = name;', '  document.querySelector("#grocery-list").append(li);', '  input.value = "";', '  msg.textContent = "";', '});']) },
          { label: "no preventDefault", code: body(['form.addEventListener("submit", (event) => {', '  const name = input.value.trim();', '  if (name === "") { msg.textContent = "Type an item first"; return; }', '  groceries.push({ name, qty: 1, done: false });', '  render();', '  input.value = "";', '  msg.textContent = "";', '});']) }
        ];
      })()
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        html: '<input id="q" type="number" value="5">',
        code: L('const v = document.querySelector("#q").value;', 'console.log(v + 1);'),
        options: ["51", "6", "NaN", "an error"], answer: 0,
        explain: "`.value` is always a string. `\"5\" + 1` joins them. Use `Number(v) + 1`."
      },
      {
        type: "predict", q: "What will this print?",
        code: 'console.log("[" + "  milk ".trim() + "]");',
        options: ["[milk]", "[  milk ]", "[milk ]", "[ milk]"], answer: 0,
        explain: "`trim` removes spaces from both ends, not the middle."
      },
      {
        type: "predict", q: "What will this print? (The user then types \"eggs\" and submits.)",
        html: L('<form id="f">', '  <input id="i">', '</form>'),
        code: L('const typed = document.querySelector("#i").value;', 'console.log(JSON.stringify(typed));'),
        options: ["\"\"", "\"eggs\"", "undefined", "null"], answer: 0,
        explain: "This line runs once, at load, when the input is empty. Read `.value` inside the submit handler."
      },
      {
        q: "Why listen for `submit` on the form instead of `click` on the button?",
        options: ["Submit also fires when someone presses Enter in the input", "Buttons can't have click listeners", "Click can't call preventDefault", "Submit is faster"], answer: 0,
        explain: "Submit covers every way of sending the form: the button, Enter, and assistive tech."
      }
    ],
    keyIdeas: [
      "Listen for `submit` on the form. First line: `event.preventDefault()`.",
      "Read `input.value` inside the handler, and `trim()` it. It's always a string.",
      "\"Works for a second, then resets\" means a missing `preventDefault()`."
    ]
  });
})();
