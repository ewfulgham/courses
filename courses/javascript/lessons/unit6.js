/* Unit 6: Time and waiting
   Same authoring rules as earlier units, plus:
   - A section with `speed: N` has its checks run with time N times faster (timers and
     Date.now). In the lesson page the learner still watches in real time; the checks run
     in a second, hidden copy. `waitMs` is real milliseconds to wait before the checks.
   - Inside a check, setTimeout is the sped-up one too, so think in the lesson's own
     milliseconds: `await new Promise(r => setTimeout(r, 3000))` waits 3 lesson-seconds.
   - Timing in a browser is never exact. Checks here look at order and at "did it stop",
     never at exact moments. Where time matters, the lesson's functions take the time as
     a parameter, and the checks pass it in.
   - logsNow() gives everything printed so far. `logs` is what was printed before the checks.
   - fetch is the runner's stand-in: fixed answers from https://hq.example.test, no network.
     Checks may replace a learner's top-level function, e.g. loadMenu = () => Promise.resolve(...).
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
  const SLEEP = function (ms) { return R`await new Promise(r => setTimeout(r, ` + ms + R`)); `; };

  /* ===================================================================== 6.1 */
  add({
    id: "6.1",
    title: "setTimeout and the event loop",
    building: "HQ's first timer: a reminder that shows up later, while the rest of the page keeps working.",
    idea: {
      text: L(
        "`setTimeout(fn, ms)` asks the browser to run a function **later**, after a number of milliseconds. Your code does not wait: it goes straight on to the next line.",
        "",
        "JavaScript does one thing at a time. A function that is due has to wait in a queue until the code that is running now has finished. The part of the browser that takes the next job from the queue is the [[event loop]]."
      ),
      example: L(
        'console.log("1. Pizza in the oven");',
        '',
        'setTimeout(() => {',
        '  console.log("3. Timer: take the pizza out");',
        '}, 1000);',
        '',
        'console.log("2. Set the table");'
      ),
      after: L(
        "- 1000 milliseconds is 1 second.",
        "- Pass a function. `setTimeout(ring, 1000)` is right. `setTimeout(ring(), 1000)` calls `ring` now and passes its result.",
        "- `setTimeout` returns an id. `clearTimeout(id)` cancels the timer, if it has not run yet.",
        "- Even with `0` milliseconds the function runs **after** the current code. It still has to go through the queue.",
        "- The time is a minimum. If other code is busy, the function runs later than asked.",
        "",
        "A function you hand over to be called later is a [[callback]]. Click handlers work the same way: they wait in the same queue."
      )
    },
    tryIt: {
      prompt: L(
        "- Run it and watch the order.",
        "- Change `1000` to `0`. Does line 3 now print before line 2?",
        "- Save the id: `const id = setTimeout(...)`. Add `clearTimeout(id);` as the last line. What is printed now?"
      )
    },
    bug: {
      story: L(
        "Claude's reminder should come one second after the timer is set. Run it: the reminder prints first, right away.",
        "",
        "It should print `Timer set`, and a second later `Reminder: Zoe, pack your bag`."
      ),
      speed: 20,
      waitMs: 300,
      code: L(
        'function remind(name) {',
        '  console.log(`Reminder: ${name}, pack your bag`);',
        '}',
        '',
        'setTimeout(remind("Zoe"), 1000);',
        'console.log("Timer set");'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints Timer set first, then the reminder", check: logsAre(["Timer set", "Reminder: Zoe, pack your bag"]) },
        { name: "The reminder comes from a timer", check: R`return /setTimeout\s*\(/.test(src) || "Keep setTimeout";` }
      ],
      hints: [
        "`remind(\"Zoe\")` with parentheses runs the function right now. What is left for `setTimeout` to call later?",
        "Wrap the call in a function: `setTimeout(() => remind(\"Zoe\"), 1000);`."
      ],
      fix: L(
        'function remind(name) {',
        '  console.log(`Reminder: ${name}, pack your bag`);',
        '}',
        '',
        'setTimeout(() => remind("Zoe"), 1000);',
        'console.log("Timer set");'
      ),
      explain: "`remind(\"Zoe\")` was called while the line was being read, and its result, `undefined`, was what `setTimeout` got. Same mistake as `addEventListener(\"click\", save())` in lesson 4.5. When something that should happen later happens at once, look for a pair of parentheses after the function name."
    },
    write: {
      task: L(
        "Write a function `remindLater(name, ms)`.",
        "- After `ms` milliseconds it prints `Time's up, Zoe!` (with the name it was given).",
        "- It **returns** the timer id, so the caller can cancel it.",
        "",
        "Leave the lines under the comment as they are. With them, it should print:",
        "```",
        "Timers set",
        "Time's up, Evan!",
        "```"
      ),
      speed: 20,
      waitMs: 300,
      starter: L(
        '// Write remindLater(name, ms) here',
        '',
        '',
        '// Leave these lines as they are',
        'const zoeTimer = remindLater("Zoe", 2000);',
        'const evanTimer = remindLater("Evan", 1000);',
        'clearTimeout(zoeTimer);',
        'console.log("Timers set");'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints Timers set, then Time's up, Evan!", check: logsAre(["Timers set", "Time's up, Evan!"]) },
        { name: "Zoe's timer was cancelled", check: SLEEP(3000) + R`const all = logsNow(); return all.indexOf("Time's up, Zoe!") === -1 || "Zoe's reminder still printed. Does remindLater return the timer id?";` }
      ],
      hints: [
        "`setTimeout` gives back the id. Hand it on: `return setTimeout(...)`.",
        L("The whole body can be one statement:", "```", "return setTimeout(() => {", "  console.log(`Time's up, ${name}!`);", "}, ms);", "```")
      ],
      solution: L(
        'function remindLater(name, ms) {',
        '  return setTimeout(() => {',
        '    console.log(`Time\'s up, ${name}!`);',
        '  }, ms);',
        '}',
        '',
        '// Leave these lines as they are',
        'const zoeTimer = remindLater("Zoe", 2000);',
        'const evanTimer = remindLater("Evan", 1000);',
        'clearTimeout(zoeTimer);',
        'console.log("Timers set");'
      ),
      wrong: [
        { label: "prints right away, no timer", code: L('function remindLater(name, ms) {', '  console.log(`Time\'s up, ${name}!`);', '}', 'const zoeTimer = remindLater("Zoe", 2000);', 'const evanTimer = remindLater("Evan", 1000);', 'clearTimeout(zoeTimer);', 'console.log("Timers set");') },
        { label: "doesn't return the id", code: L('function remindLater(name, ms) {', '  setTimeout(() => {', '    console.log(`Time\'s up, ${name}!`);', '  }, ms);', '}', 'const zoeTimer = remindLater("Zoe", 2000);', 'const evanTimer = remindLater("Evan", 1000);', 'clearTimeout(zoeTimer);', 'console.log("Timers set");') },
        { label: "calls console.log instead of passing a function", code: L('function remindLater(name, ms) {', '  return setTimeout(console.log(`Time\'s up, ${name}!`), ms);', '}', 'const zoeTimer = remindLater("Zoe", 2000);', 'const evanTimer = remindLater("Evan", 1000);', 'clearTimeout(zoeTimer);', 'console.log("Timers set");') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('console.log("A");', 'setTimeout(() => console.log("B"), 0);', 'console.log("C");'),
        options: ["A\nC\nB", "A\nB\nC", "B\nA\nC", "A\nC"], answer: 0,
        explain: "Zero milliseconds still means *after the current code*. The callback waits in the queue until line 3 is done."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('setTimeout(() => console.log("slow"), 600);', 'setTimeout(() => console.log("fast"), 200);', 'console.log("start");'),
        options: ["start\nfast\nslow", "slow\nfast\nstart", "start\nslow\nfast", "fast\nslow\nstart"], answer: 0,
        explain: "Neither timer blocks. `start` prints at once, then each callback when its time is up: the shorter one first."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const id = setTimeout(() => console.log("ring"), 300);', 'clearTimeout(id);', 'console.log("done");'),
        options: ["done", "ring\ndone", "done\nring", "Nothing"], answer: 0,
        explain: "The timer was cancelled before it could run."
      },
      {
        q: "A timer is set for 1000 ms. The page is busy with a long loop for 3 seconds. When does the callback run?",
        options: ["After the loop is finished, about 3 seconds in", "After exactly 1 second, in the middle of the loop", "Never", "Before the loop starts"], answer: 0,
        explain: "One thing at a time. The callback waits in the queue until the running code is done. The delay is a minimum."
      }
    ],
    keyIdeas: [
      "`setTimeout(fn, ms)` runs `fn` later. The next line runs right away.",
      "A callback waits in a queue until the current code is finished, even with 0 ms.",
      "Pass the function, don't call it. Keep the id to cancel with `clearTimeout`."
    ]
  });

  /* ===================================================================== 6.2 */
  const HTML_62 = L(
    '<h2>Stopwatch</h2>',
    '<p id="seconds" class="msg">0 s</p>',
    '<button id="start">Start</button>',
    '<button id="stop">Stop</button>'
  );
  const stopwatch = function (startLines) {
    return L.apply(null, [
      'let seconds = 0;',
      'let timerId = null;',
      '',
      'function render() {',
      '  document.querySelector("#seconds").textContent = `${seconds} s`;',
      '}',
      '',
      'document.querySelector("#start").addEventListener("click", () => {'
    ].concat(startLines, [
      '  timerId = setInterval(() => {',
      '    seconds = seconds + 1;',
      '    render();',
      '  }, 1000);',
      '});',
      '',
      'document.querySelector("#stop").addEventListener("click", () => {',
      '  clearInterval(timerId);',
      '  timerId = null;',
      '});',
      '',
      'render();'
    ]));
  };
  const countdownTail = ['', '// Leave this line as it is', 'countdown(3);'];

  add({
    id: "6.2",
    title: "setInterval",
    building: "HQ's timers start ticking: something that happens every second until it is told to stop.",
    idea: {
      text: L(
        "`setInterval(fn, ms)` runs a function again and again, every `ms` milliseconds, until you stop it.",
        "",
        "It returns an id. `clearInterval(id)` stops it. An interval that is never cleared runs for as long as the page is open."
      ),
      example: L(
        'let secondsLeft = 3;',
        'console.log(secondsLeft);',
        '',
        'const timerId = setInterval(() => {',
        '  secondsLeft = secondsLeft - 1;      // update',
        '  console.log(secondsLeft);           // (a page would render here)',
        '',
        '  if (secondsLeft === 0) {',
        '    clearInterval(timerId);           // stop',
        '    console.log("Go!");',
        '  }',
        '}, 1000);'
      ),
      after: L(
        "- A tick is an event, like a click. Same rule: update the state, then render.",
        "- Keep the id in a variable that the stopping code can reach.",
        "- Every `setInterval` needs an answer to: *what stops this?*",
        "- Starting a second interval does not replace the first. Both run."
      )
    },
    tryIt: {
      prompt: L(
        "- Run it. One number per second.",
        "- Change `1000` to `200`.",
        "- Remove the `clearInterval` line and run. It goes below zero. (This course stops a run after 4 seconds. A real page would count forever.)"
      )
    },
    bug: {
      story: L(
        "Claude's stopwatch. Click **Start** twice, as an impatient kid would: it counts double speed. Then click **Stop**: it keeps counting.",
        "",
        "However often Start is clicked, only one timer may run, and Stop must stop it."
      ),
      html: HTML_62,
      speed: 20,
      code: stopwatch([]),
      tests: [
        NO_ERRORS,
        { name: "Start makes it count", check: R`document.querySelector("#start").click(); ` + SLEEP(3500) + R`const n = parseInt(document.querySelector("#seconds").textContent, 10); document.querySelector("#stop").click(); return n >= 1 || "A few seconds after Start it still says: " + document.querySelector("#seconds").textContent;` },
        { name: "Start, Start, Stop: it really stops", check: R`document.querySelector("#start").click(); document.querySelector("#start").click(); ` + SLEEP(2500) + R`document.querySelector("#stop").click(); const atStop = document.querySelector("#seconds").textContent; ` + SLEEP(4000) + R`const later = document.querySelector("#seconds").textContent; return atStop === later || "At Stop it said " + atStop + ". Four seconds later: " + later;` }
      ],
      hints: [
        "Each click on Start makes a new interval and puts its id in `timerId`. What happened to the id of the first one?",
        "Don't start a second one. First line of the Start handler: `if (timerId !== null) return;`."
      ],
      fix: stopwatch(['  if (timerId !== null) return;   // already running']),
      explain: "Two clicks, two intervals, one variable. The second id overwrote the first, so nothing could ever stop the first interval again. `timerId` doubles as a flag here: `null` means *not running*. A timer that speeds up, or won't stop, almost always means it was started more than once."
    },
    write: {
      task: L(
        "Write a function `countdown(from)`.",
        "- It prints `from` right away.",
        "- Every second it prints the next lower number.",
        "- Where `0` would come, it prints `Go!` and stops.",
        "",
        "`countdown(3)` prints `3`, `2`, `1`, `Go!` and then nothing more."
      ),
      speed: 20,
      waitMs: 500,
      starter: L.apply(null, ['// Write countdown(from) here', ''].concat(countdownTail)),
      tests: [
        NO_ERRORS,
        { name: "Prints 3, 2, 1, Go!", check: R`const got = logs.slice(0, 4); return JSON.stringify(got) === '["3","2","1","Go!"]' || "Printed: " + JSON.stringify(logs);` },
        { name: "Prints nothing after Go!", check: SLEEP(4000) + R`const all = logsNow(); return all.length === 4 || "It kept going: " + JSON.stringify(all.slice(0, 8));` },
        { name: "Prints 3 right away, before the first tick", check: R`const r = captureLogs(() => countdown(2)); return (r.logs.length === 1 && r.logs[0] === "2") || "Right after countdown(2) was called, it had printed: " + JSON.stringify(r.logs);` }
      ],
      hints: [
        "Keep the number in a variable inside the function: `let left = from;`. Print it, then start the interval.",
        "In each tick: `left = left - 1;`. If `left === 0`: `clearInterval(timerId)` and print `Go!`. Otherwise print `left`."
      ],
      solution: L.apply(null, [
        'function countdown(from) {',
        '  let left = from;',
        '  console.log(left);',
        '',
        '  const timerId = setInterval(() => {',
        '    left = left - 1;',
        '    if (left === 0) {',
        '      clearInterval(timerId);',
        '      console.log("Go!");',
        '    } else {',
        '      console.log(left);',
        '    }',
        '  }, 1000);',
        '}'
      ].concat(countdownTail)),
      wrong: [
        { label: "never stops", code: L.apply(null, ['function countdown(from) {', '  let left = from;', '  console.log(left);', '  setInterval(() => {', '    left = left - 1;', '    console.log(left === 0 ? "Go!" : left);', '  }, 1000);', '}'].concat(countdownTail)) },
        { label: "prints 0, then Go!", code: L.apply(null, ['function countdown(from) {', '  let left = from;', '  console.log(left);', '  const timerId = setInterval(() => {', '    left = left - 1;', '    console.log(left);', '    if (left === 0) {', '      clearInterval(timerId);', '      console.log("Go!");', '    }', '  }, 1000);', '}'].concat(countdownTail)) },
        { label: "first number waits for the first tick", code: L.apply(null, ['function countdown(from) {', '  let left = from + 1;', '  const timerId = setInterval(() => {', '    left = left - 1;', '    if (left === 0) {', '      clearInterval(timerId);', '      console.log("Go!");', '    } else {', '      console.log(left);', '    }', '  }, 1000);', '}'].concat(countdownTail)) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('let count = 0;', 'const id = setInterval(() => {', '  count = count + 1;', '  console.log(count);', '  if (count === 3) clearInterval(id);', '}, 200);'),
        options: ["1\n2\n3", "0\n1\n2", "1\n2\n3\n4", "3"], answer: 0,
        explain: "Each tick adds 1 and prints. On the third tick the interval clears itself."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const id = setInterval(() => console.log("tick"), 200);', 'clearInterval(id);', 'console.log("end");'),
        options: ["end", "tick\nend", "end\ntick", "tick"], answer: 0,
        explain: "The interval was cleared before its first tick could run."
      },
      {
        q: "A countdown on the page runs faster and faster each time the user presses Start. What is the most likely cause?",
        options: ["Each press starts another interval, and the old ones keep running", "The computer is speeding up", "`setInterval` gets faster over time", "The state is a `const`"], answer: 0,
        explain: "Three intervals of one second each give three ticks per second. Clear the old one, or refuse to start a second."
      },
      {
        q: "What must you keep, to be able to stop an interval later?",
        options: ["The id that `setInterval` returned", "The callback function", "The number of milliseconds", "Nothing. `clearInterval()` stops all of them."], answer: 0,
        explain: "`clearInterval(id)` needs the id of the one interval to stop."
      }
    ],
    keyIdeas: [
      "`setInterval(fn, ms)` repeats until `clearInterval(id)`. Keep the id.",
      "A tick is an event: update the state, then render.",
      "Never start a second interval while one is running. Faster and faster means doubled timers."
    ]
  });

  /* ===================================================================== 6.3 */
  const FORMAT_OK = [
    'function formatTime(msLeft) {',
    '  const totalSeconds = Math.ceil(msLeft / 1000);',
    '  const minutes = Math.floor(totalSeconds / 60);',
    '  const seconds = totalSeconds % 60;',
    '  return `${minutes}:${String(seconds).padStart(2, "0")}`;',
    '}'
  ];
  const callIs = function (call, want) {
    return R`{ const r = captureLogs(() => ` + call + R`); if (r.error) return r.error.name + ": " + r.error.message; if (r.value !== ` + JSON.stringify(want) + R`) return ` + JSON.stringify(call + " returned ") + R` + fmt(r.value); } `;
  };

  add({
    id: "6.3",
    title: "Countdown math",
    building: "The math behind HQ's \"leave for school\" timer: how much time is left, shown as 4:05.",
    idea: {
      text: L(
        "Don't count ticks to keep time. Ticks come late when the page is busy, and browsers slow them down in a background tab.",
        "",
        "Ask the clock. `Date.now()` gives the current time as one number: milliseconds since 1970. Store **when the timer ends**. Time left is then a subtraction, right at any moment:",
        "",
        "`msLeft = endTime - Date.now()`"
      ),
      example: L.apply(null, FORMAT_OK.concat([
        '',
        'const endTime = Date.now() + 5 * 60 * 1000;   // five minutes from now',
        'const msLeft = endTime - Date.now();',
        '',
        'console.log(formatTime(msLeft));',
        'console.log(formatTime(65000));',
        'console.log(formatTime(9000));'
      ])),
      after: L(
        "- `5 * 60 * 1000`: minutes, to seconds, to milliseconds. Written out so a reader can check it.",
        "- `Math.ceil` rounds up: 4.2 seconds left shows as 5. A countdown should reach 0:00 only when it is over.",
        "- `Math.floor(totalSeconds / 60)` is the whole minutes. `totalSeconds % 60` is what's left over. `%` is the [[remainder]] operator.",
        "- `String(5).padStart(2, \"0\")` gives `\"05\"`.",
        "",
        "The interval's only job is now to say *draw again*. If a tick is late, the next picture is still right."
      )
    },
    tryIt: {
      prompt: L(
        "- Print `Date.now()` twice in a row. Then print `125 % 60` and `Math.floor(125 / 60)`.",
        "- Call `formatTime(600000)`. Ten minutes.",
        "- Change `Math.ceil` to `Math.floor` and call `formatTime(500)`. Half a second left: what should a countdown show?"
      )
    },
    bug: {
      story: L(
        "Claude's `formatTime` passed its first try: `formatTime(65000)` gives `1:05`. With 90 seconds left, the timer shows `2:30`.",
        "",
        "Ninety seconds is `1:30`."
      ),
      code: L(
        'function formatTime(msLeft) {',
        '  const totalSeconds = Math.ceil(msLeft / 1000);',
        '  const minutes = Math.round(totalSeconds / 60);',
        '  const seconds = totalSeconds % 60;',
        '  return `${minutes}:${String(seconds).padStart(2, "0")}`;',
        '}',
        '',
        'console.log(formatTime(65000));',
        'console.log(formatTime(90000));'
      ),
      tests: [
        NO_ERRORS,
        { name: "Prints 1:05, then 1:30", check: logsAre(["1:05", "1:30"]) },
        { name: "`formatTime` is right for other times", check: callIs("formatTime(59000)", "0:59") + callIs("formatTime(119000)", "1:59") + callIs("formatTime(600000)", "10:00") + callIs("formatTime(0)", "0:00") + R`return true;` }
      ],
      hints: [
        "90 seconds divided by 60 is 1.5. What does `Math.round` do with 1.5? And with 1.08, for 65 seconds?",
        "Minutes are **whole** minutes, never rounded up: `Math.floor(totalSeconds / 60)`."
      ],
      fix: L.apply(null, FORMAT_OK.concat(['', 'console.log(formatTime(65000));', 'console.log(formatTime(90000));'])),
      explain: "`Math.round` goes up from the half. Every time with 30 or more seconds in it showed a minute too many, and every other time looked fine. The one example that was tried happened to be on the good side. For math like this, try the values around an edge: 29, 30 and 31 seconds, and 59, 60 and 61."
    },
    write: {
      task: L(
        "Two small functions for the timer. Both take the current time as a parameter, so they can be checked with any time.",
        "",
        "`endTimeFor(minutes, now)` returns the end time: `now` plus that many minutes, in milliseconds.",
        "",
        "`timeLeft(endTime, now)` returns the milliseconds left. Once the end has passed, it returns `0`, never a negative number."
      ),
      starter: L(
        '// Write endTimeFor(minutes, now) and timeLeft(endTime, now) here',
        ''
      ),
      tests: [
        NO_ERRORS,
        { name: "endTimeFor adds the minutes, in milliseconds", check: callIs("endTimeFor(5, 1000)", 301000) + callIs("endTimeFor(1, 0)", 60000) + callIs("endTimeFor(0, 777)", 777) + R`return true;` },
        { name: "timeLeft is the end time minus now", check: callIs("timeLeft(301000, 1000)", 300000) + callIs("timeLeft(5000, 4999)", 1) + R`return true;` },
        { name: "timeLeft never goes below 0", check: callIs("timeLeft(5000, 5000)", 0) + callIs("timeLeft(5000, 9000)", 0) + R`return true;` }
      ],
      hints: [
        "`endTimeFor`: `return now + minutes * 60 * 1000;`.",
        "`timeLeft`: `return Math.max(0, endTime - now);`. `Math.max` gives the larger of the two."
      ],
      solution: L(
        'function endTimeFor(minutes, now) {',
        '  return now + minutes * 60 * 1000;',
        '}',
        '',
        'function timeLeft(endTime, now) {',
        '  return Math.max(0, endTime - now);',
        '}'
      ),
      wrong: [
        { label: "goes negative", code: L('function endTimeFor(minutes, now) {', '  return now + minutes * 60 * 1000;', '}', 'function timeLeft(endTime, now) {', '  return endTime - now;', '}') },
        { label: "minutes times 1000", code: L('function endTimeFor(minutes, now) {', '  return now + minutes * 1000;', '}', 'function timeLeft(endTime, now) {', '  return Math.max(0, endTime - now);', '}') },
        { label: "ignores now, asks the clock", code: L('function endTimeFor(minutes, now) {', '  return Date.now() + minutes * 60 * 1000;', '}', 'function timeLeft(endTime, now) {', '  return Math.max(0, endTime - Date.now());', '}') }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('console.log(Math.floor(125 / 60), 125 % 60);'),
        options: ["2 5", "2.08 5", "2 25", "3 5"], answer: 0,
        explain: "125 seconds is 2 whole minutes, with 5 seconds left over."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('console.log(String(7).padStart(2, "0"), String(12).padStart(2, "0"));'),
        options: ["07 12", "7 12", "07 012", "70 12"], answer: 0,
        explain: "`padStart(2, \"0\")` adds zeros in front until the text is 2 long. `12` is already 2 long."
      },
      {
        type: "predict", q: "The end time has passed. What will this print?",
        code: L('const endTime = 10000;', 'const now = 12500;', 'console.log(endTime - now, Math.max(0, endTime - now));'),
        options: ["-2500 0", "2500 0", "-2500 -2500", "0 0"], answer: 0,
        explain: "The plain subtraction goes negative. `Math.max(0, ...)` holds it at zero, so the page never shows `-1:-30`."
      },
      {
        q: "Why store the **end time**, and not count down a number on every tick?",
        options: ["Ticks can come late or get skipped. The clock is always right.", "Counting is slower", "`setInterval` can't change variables", "The end time uses less memory"], answer: 0,
        explain: "A counter drifts whenever a tick is late. `endTime - Date.now()` is right whenever you ask."
      }
    ],
    keyIdeas: [
      "Store when the timer ends. Time left is `endTime - Date.now()`.",
      "Minutes: `Math.floor(s / 60)`. Seconds: `s % 60`. Two digits: `padStart(2, \"0\")`.",
      "Take the time as a parameter, so the math can be checked with any time."
    ]
  });

  /* ===================================================================== 6.4 */
  const HTML_64 = L(
    '<h2>Leave for school</h2>',
    '<p id="time" class="msg"></p>',
    '<div style="background:#3a3c3f;border-radius:8px;height:16px">',
    '  <div id="bar" style="background:#f4d35e;border-radius:8px;height:16px;width:100%"></div>',
    '</div>',
    '<p id="warning" class="beth"></p>'
  );
  const timerCode = function (opts) {
    return L.apply(null, [
      'const TOTAL_MS = ' + (opts.total || '6 * 60 * 1000') + ';',
      'const WARNING_MS = 5 * 60 * 1000;',
      '',
      'const state = { endTime: Date.now() + TOTAL_MS };',
      ''
    ].concat(FORMAT_OK, opts.extraFunction || [], [
      '',
      'function render(now) {',
      '  const msLeft = Math.max(0, state.endTime - now);',
      '  document.querySelector("#time").textContent = formatTime(msLeft);'
    ], opts.barLines || ['  document.querySelector("#bar").style.width = `${(msLeft / TOTAL_MS) * 100}%`;'], [
      '',
      '  let warning = "";',
      '  if (msLeft === 0) {',
      '    warning = "Time to go!";',
      '  } else if (' + (opts.warningTest || 'msLeft <= WARNING_MS') + ') {',
      '    warning = "Under 5 minutes!";',
      '  }',
      '  document.querySelector("#warning").textContent = warning;',
      '  return msLeft;',
      '}',
      '',
      'const timerId = setInterval(() => {',
      '  const msLeft = render(Date.now());',
      '  if (msLeft === 0) clearInterval(timerId);',
      '}, 1000);',
      '',
      'render(Date.now());'
    ]));
  };
  // Check code: draw the page as it would look with `ms` left.
  const at = function (ms) { return R`render(state.endTime - ` + ms + R`); `; };
  const elText = function (selector, want, label) {
    return R`{ const t = document.querySelector('` + selector + R`').textContent; if (t !== ` + JSON.stringify(want) + R`) return "` + label + R`: " + JSON.stringify(t); } `;
  };

  add({
    id: "6.4",
    title: "Countdown bar and 5-minute warning",
    building: "HQ's \"leave for school\" timer: the time left, a bar that shrinks, and a warning under five minutes.",
    idea: {
      text: L(
        "The timer is the Unit 5 pattern with a clock in it.",
        "",
        "- State: one number, `endTime`.",
        "- `render(now)` draws everything for the moment `now`: the time, the bar, the warning. All three are derived.",
        "- The interval calls `render(Date.now())` once a second, and stops at zero."
      ),
      html: HTML_64,
      example: timerCode({}),
      after: L(
        "- The bar is a `<div>` inside a `<div>`. Its width is the part of the time that is left, as a percentage: `msLeft / TOTAL_MS * 100`.",
        "- `style.width` needs a string with a unit: `\"40%\"`. A bare number is ignored.",
        "- The warning is not a second timer. It is one `if` in `render`: *are we under five minutes?*",
        "- `render` takes `now` as a parameter. So you can draw the page for any moment, without waiting for it."
      )
    },
    tryIt: {
      prompt: L(
        "- Run it. Six minutes, ticking down. The warning comes after one minute.",
        "- Don't wait: change `TOTAL_MS` to `5 * 60 * 1000 + 5000`. The warning turns on after 5 seconds.",
        "- Add `render(state.endTime);` as the last line. That draws the last moment right now."
      )
    },
    bug: {
      story: L(
        "Claude's timer counts down fine, and the warning never shows. Not at 5:00, not at 3:00.",
        "",
        "`Under 5 minutes!` should show from 5:00 down, until `Time to go!` takes over at zero."
      ),
      html: HTML_64,
      code: timerCode({ warningTest: 'msLeft === WARNING_MS' }),
      tests: [
        NO_ERRORS,
        { name: "No warning with 5:01 left", check: at(301000) + elText("#warning", "", "With 5:01 left the warning says") + R`return true;` },
        { name: "Warning at 4:59.5 left", check: at(299500) + elText("#warning", "Under 5 minutes!", "With 4:59.5 left the warning says") + R`return true;` },
        { name: "Warning with 3:00 and with 0:01 left", check: at(180000) + elText("#warning", "Under 5 minutes!", "With 3:00 left the warning says") + at(1000) + elText("#warning", "Under 5 minutes!", "With 0:01 left the warning says") + R`return true;` },
        { name: "Time to go! at zero", check: at(0) + elText("#warning", "Time to go!", "At zero the warning says") + R`return true;` }
      ],
      hints: [
        "The test is `msLeft === WARNING_MS`: exactly 300000 milliseconds left. Ticks come about once a second. How likely is one to land on that exact millisecond?",
        "Ask *at or under*, not *exactly*: `msLeft <= WARNING_MS`."
      ],
      fix: timerCode({}),
      explain: "`===` asked for one exact millisecond out of 360000, and ticks are never that precise: a tick lands at 300012 or 299981, never on the dot. With time (and with any number that moves in steps you don't control) compare with `<=` or `>=`, not `===`. A good review question for timer code: *what if this check runs a little late?*"
    },
    write: {
      task: L(
        "The bar in this version is wrong. Write it properly.",
        "",
        "1. Write `barPercent(msLeft, totalMs)`. It returns the part that is left as a whole number from `0` to `100`. Round with `Math.round`. Never below 0 or above 100.",
        "2. In `render`, use it to set the width of `#bar`, as a string with `%`."
      ),
      html: HTML_64,
      starter: timerCode({
        extraFunction: ['', '// Write barPercent(msLeft, totalMs) here', ''],
        barLines: ['  // Set the width of #bar here']
      }),
      tests: [
        NO_ERRORS,
        { name: "barPercent gives the part that is left", check: R`if (typeof barPercent !== "function") return "There is no function named barPercent"; ` + callIs("barPercent(30000, 60000)", 50) + callIs("barPercent(60000, 60000)", 100) + callIs("barPercent(20000, 60000)", 33) + R`return true;` },
        { name: "barPercent stays between 0 and 100", check: callIs("barPercent(0, 60000)", 0) + callIs("barPercent(-500, 60000)", 0) + callIs("barPercent(90000, 60000)", 100) + R`return true;` },
        { name: "The bar is full at the start and a quarter wide with a quarter left", check: at("TOTAL_MS") + R`{ const w = document.querySelector("#bar").style.width; if (w !== "100%") return "With all the time left the width is " + JSON.stringify(w); } ` + at("TOTAL_MS / 4") + R`const w = document.querySelector("#bar").style.width; return w === "25%" || "With a quarter left the width is " + JSON.stringify(w);` },
        { name: "The bar is empty at zero", check: at(0) + R`const w = document.querySelector("#bar").style.width; return w === "0%" || "At zero the width is " + JSON.stringify(w);` }
      ],
      hints: [
        "`const percent = Math.round((msLeft / totalMs) * 100);` then hold it between the limits: `Math.max(0, Math.min(100, percent))`.",
        L("In `render`:", "```", 'document.querySelector("#bar").style.width = `${barPercent(msLeft, TOTAL_MS)}%`;', "```")
      ],
      solution: timerCode({
        extraFunction: ['', 'function barPercent(msLeft, totalMs) {', '  const percent = Math.round((msLeft / totalMs) * 100);', '  return Math.max(0, Math.min(100, percent));', '}'],
        barLines: ['  document.querySelector("#bar").style.width = `${barPercent(msLeft, TOTAL_MS)}%`;']
      }),
      wrong: [
        { label: "the part that has passed, not the part left", code: timerCode({ extraFunction: ['', 'function barPercent(msLeft, totalMs) {', '  const percent = Math.round(((totalMs - msLeft) / totalMs) * 100);', '  return Math.max(0, Math.min(100, percent));', '}'], barLines: ['  document.querySelector("#bar").style.width = `${barPercent(msLeft, TOTAL_MS)}%`;'] }) },
        { label: "no limits", code: timerCode({ extraFunction: ['', 'function barPercent(msLeft, totalMs) {', '  return Math.round((msLeft / totalMs) * 100);', '}'], barLines: ['  document.querySelector("#bar").style.width = `${barPercent(msLeft, TOTAL_MS)}%`;'] }) },
        { label: "width without the % sign", code: timerCode({ extraFunction: ['', 'function barPercent(msLeft, totalMs) {', '  const percent = Math.round((msLeft / totalMs) * 100);', '  return Math.max(0, Math.min(100, percent));', '}'], barLines: ['  document.querySelector("#bar").style.width = barPercent(msLeft, TOTAL_MS);'] }) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('const WARNING_MS = 300000;', 'const msLeft = 299500;', 'console.log(msLeft === WARNING_MS, msLeft <= WARNING_MS);'),
        options: ["false true", "true true", "false false", "true false"], answer: 0,
        explain: "Half a second past the mark, `===` has already missed it. `<=` is true from the mark on."
      },
      {
        type: "predict", q: "What will this print?",
        html: '<div id="bar" style="width: 100%"></div>',
        code: L('const bar = document.querySelector("#bar");', 'bar.style.width = 40;', 'console.log(bar.style.width);', 'bar.style.width = "40%";', 'console.log(bar.style.width);'),
        options: ["100%\n40%", "40\n40%", "40px\n40%", "40%\n40%"], answer: 0,
        explain: "A width needs a unit. The bare `40` is ignored without an error, so the old value stays."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('const percent = Math.round((90000 / 60000) * 100);', 'console.log(percent, Math.max(0, Math.min(100, percent)));'),
        options: ["150 100", "150 150", "100 100", "150 0"], answer: 0,
        explain: "`Math.min(100, 150)` is 100, and `Math.max(0, 100)` is 100. This pair holds a number between two limits. It is called clamping."
      },
      {
        q: "Why does `render` take `now` as a parameter instead of calling `Date.now()` inside?",
        options: ["You can draw and check any moment without waiting for it", "`Date.now()` doesn't work inside functions", "It makes the interval faster", "Parameters are required for all functions"], answer: 0,
        explain: "With the time passed in, *what does the page look like with 4:59 left?* is one function call. With the clock inside, you would have to wait a minute to see."
      }
    ],
    keyIdeas: [
      "One piece of state: `endTime`. Time text, bar and warning are all derived in `render(now)`.",
      "Compare times with `<=` or `>=`, never `===`. Ticks are not exact.",
      "`style.width` needs a string with a unit: `\"40%\"`."
    ]
  });

  /* ===================================================================== 6.5 */
  const LOADERS = [
    '// Stand-ins for a server. Each answers after a short wait.',
    'function loadMenu() {',
    '  return new Promise((resolve) => {',
    '    setTimeout(() => resolve({ dinner: "tacos" }), 500);',
    '  });',
    '}',
    '',
    'function loadCook(dinner) {',
    '  return new Promise((resolve, reject) => {',
    '    setTimeout(() => {',
    '      if (dinner === "tacos") resolve({ dinner: "tacos", cook: "Nick" });',
    '      else reject(new Error(`no cook for ${dinner}`));',
    '    }, 500);',
    '  });',
    '}'
  ];
  const withLoaders = function (lines) { return L.apply(null, LOADERS.concat([''], lines)); };
  // Check code: call a learner function that returns a promise and compare what it resolves to.
  const resolvesTo = function (call, want, label) {
    return R`{ let text; try { text = await ` + call + R`; } catch (err) { return "` + label + R` the promise was rejected: " + err.message; } if (text !== ` + JSON.stringify(want) + R`) return "` + label + R` it gave: " + fmt(text); } `;
  };
  const SUSHI = R`loadMenu = () => Promise.resolve({ dinner: "sushi" }); `;

  add({
    id: "6.5",
    title: "Promises",
    building: "HQ asks for tonight's menu and carries on. The answer arrives later, and the code is ready for it.",
    idea: {
      text: L(
        "Some answers take time: a server has to be asked. A function can't return a value it doesn't have yet. So it returns a [[promise]]: an object that stands for a result that will arrive later.",
        "",
        "- `promise.then(fn)` says what to do with the result once it is there.",
        "- `promise.catch(fn)` says what to do when it fails."
      ),
      example: withLoaders([
        'const promise = loadMenu();',
        'console.log(promise);',
        '',
        'promise.then((menu) => {',
        '  console.log("Tonight:", menu.dinner);',
        '});',
        '',
        'console.log("Asked for the menu");'
      ]),
      after: L(
        "A promise is in one of three states:",
        "- **pending**: no answer yet.",
        "- **fulfilled**: the result is there. `.then` functions run.",
        "- **rejected**: it failed. `.catch` functions run.",
        "",
        "`.then` returns a new promise, so steps can be chained. What one step returns goes into the next:",
        "```",
        "loadMenu()",
        "  .then((menu) => loadCook(menu.dinner))",
        "  .then((info) => console.log(info.cook))",
        "  .catch((error) => console.log(error.message));",
        "```",
        "One `.catch` at the end covers every step above it.",
        "",
        "You will rarely write `new Promise` yourself. You will **use** promises all the time: `fetch` returns one."
      )
    },
    tryIt: {
      prompt: L(
        "- Run it. Which line prints last, and why?",
        "- Under the last line, add the chain from the text above. It prints the cook.",
        "- In that chain, change `menu.dinner` to `\"sushi\"`. Which function runs now?"
      )
    },
    bug: {
      story: L(
        "Claude used what `loadMenu()` returns as if it were the menu. Run it: `Tonight: undefined`.",
        "",
        "It should print `Tonight: tacos`."
      ),
      speed: 20,
      waitMs: 300,
      code: withLoaders([
        'const menu = loadMenu();',
        'console.log(`Tonight: ${menu.dinner}`);'
      ]),
      tests: [
        NO_ERRORS,
        { name: "Prints: Tonight: tacos", check: logsAre(["Tonight: tacos"]) }
      ],
      hints: [
        "Add `console.log(menu);`. It is not the menu. It is the promise **of** a menu.",
        L("The menu arrives inside `.then`:", "```", "loadMenu().then((menu) => {", "  console.log(`Tonight: ${menu.dinner}`);", "});", "```")
      ],
      fix: withLoaders([
        'loadMenu().then((menu) => {',
        '  console.log(`Tonight: ${menu.dinner}`);',
        '});'
      ]),
      explain: "`loadMenu()` returns at once, long before the answer exists. What it returns is the promise. A promise has no `.dinner`, so you get `undefined` and no error. When a value that comes from a server, a file or a timer is `undefined` or prints as `Promise`, the code is reading it too early."
    },
    write: {
      task: L(
        "Write a function `describeDinner()` that **returns a promise**.",
        "1. Load the menu with `loadMenu()`.",
        "2. Then load the cook for that dinner with `loadCook(dinner)`. It answers with an object like `{ dinner: \"tacos\", cook: \"Nick\" }`.",
        "3. The promise's result is the text `tacos by Nick`.",
        "4. If anything fails, the result is the text `Could not load: ` and the error's message.",
        "",
        "Leave the last line as it is."
      ),
      speed: 20,
      waitMs: 300,
      starter: withLoaders([
        '// Write describeDinner() here',
        '',
        '',
        '// Leave this line as it is',
        'describeDinner().then((text) => console.log(text));'
      ]),
      tests: [
        NO_ERRORS,
        { name: "Prints: tacos by Nick", check: logsAre(["tacos by Nick"]) },
        { name: "describeDinner() returns a promise of the text", check: R`const p = describeDinner(); if (!(p instanceof Promise)) return "describeDinner() returned " + fmt(p) + ", not a promise"; ` + resolvesTo("p", "tacos by Nick", "For tacos") + R`return true;` },
        { name: "A failure becomes: Could not load: no cook for sushi", check: SUSHI + resolvesTo("describeDinner()", "Could not load: no cook for sushi", "With sushi on the menu") + R`return true;` }
      ],
      hints: [
        "Start with `return loadMenu()` and chain on it. Each `.then` returns what the next step needs: first `loadCook(menu.dinner)`, then the text.",
        L("End the chain with a `.catch`. What it returns becomes the result:", "```", ".catch((error) => `Could not load: ${error.message}`);", "```")
      ],
      solution: withLoaders([
        'function describeDinner() {',
        '  return loadMenu()',
        '    .then((menu) => loadCook(menu.dinner))',
        '    .then((info) => `${info.dinner} by ${info.cook}`)',
        '    .catch((error) => `Could not load: ${error.message}`);',
        '}',
        '',
        '// Leave this line as it is',
        'describeDinner().then((text) => console.log(text));'
      ]),
      wrong: [
        { label: "no return in front of the chain", code: withLoaders(['function describeDinner() {', '  loadMenu()', '    .then((menu) => loadCook(menu.dinner))', '    .then((info) => `${info.dinner} by ${info.cook}`)', '    .catch((error) => `Could not load: ${error.message}`);', '  return Promise.resolve(undefined);', '}', 'describeDinner().then((text) => console.log(text));']) },
        { label: "no .catch", code: withLoaders(['function describeDinner() {', '  return loadMenu()', '    .then((menu) => loadCook(menu.dinner))', '    .then((info) => `${info.dinner} by ${info.cook}`);', '}', 'describeDinner().then((text) => console.log(text));']) },
        { label: "a step forgets to return", code: withLoaders(['function describeDinner() {', '  return loadMenu()', '    .then((menu) => { loadCook(menu.dinner); })', '    .then((info) => `${info.dinner} by ${info.cook}`)', '    .catch((error) => `Could not load: ${error.message}`);', '}', 'describeDinner().then((text) => console.log(text));']) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('Promise.resolve("B").then((value) => console.log(value));', 'console.log("A");'),
        options: ["A\nB", "B\nA", "A", "B"], answer: 0,
        explain: "A `.then` function never runs in the middle of the current code, even when the result is ready. It waits until the code is done."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('Promise.resolve(2)', '  .then((n) => n * 3)', '  .then((n) => n + 1)', '  .then((n) => console.log(n));'),
        options: ["7", "2", "6", "undefined"], answer: 0,
        explain: "Each step gets what the step before returned: 2, then 6, then 7."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('Promise.reject(new Error("no milk"))', '  .then(() => console.log("then"))', '  .catch((error) => console.log("catch:", error.message));'),
        options: ["catch: no milk", "then", "then\ncatch: no milk", "an error"], answer: 0,
        explain: "A rejected promise skips every `.then` and goes to the next `.catch`."
      },
      {
        q: "A promise is **pending**. What does that mean?",
        options: ["The result has not arrived yet", "It failed", "It was cancelled", "It has a result, but no `.then`"], answer: 0,
        explain: "Pending: still waiting. It will become fulfilled (a result) or rejected (an error), once."
      }
    ],
    keyIdeas: [
      "A promise stands for a result that arrives later. Read the result in `.then`.",
      "Chain steps: what one `.then` returns goes into the next. Return the chain from your function.",
      "One `.catch` at the end handles a failure in any step."
    ]
  });

  /* ===================================================================== 6.6 */
  add({
    id: "6.6",
    title: "async/await and try/catch",
    building: "The same waiting code, written top to bottom so it reads like ordinary steps.",
    idea: {
      text: L(
        "`async` and `await` are a second way to write promise code. Same promises, easier to read.",
        "",
        "- `await promise` pauses **this function** until the result is there, and gives you the result.",
        "- `await` only works inside a function marked `async`.",
        "- Failures are caught with [[try and catch|try/catch]]: code in `try` runs, and if something in it throws or a promise is rejected, the `catch` block runs."
      ),
      example: withLoaders([
        'async function showMenu() {',
        '  console.log("Loading...");',
        '  try {',
        '    const menu = await loadMenu();',
        '    const info = await loadCook(menu.dinner);',
        '    console.log(`${info.dinner} by ${info.cook}`);',
        '  } catch (error) {',
        '    console.log("Could not load:", error.message);',
        '  }',
        '}',
        '',
        'showMenu();',
        'console.log("showMenu was called");'
      ]),
      after: L(
        "- Only `showMenu` pauses. The line after the call runs right away: the page stays alive while it waits.",
        "- An `async` function always returns a promise. A caller that wants the result has to `await` it, or use `.then`.",
        "- `try/catch` catches a rejected promise only when it is **awaited** inside the `try`.",
        "- `finally { ... }` after `catch` runs in both cases. Good for *hide the loading text*.",
        "",
        "Leaving out `await` is not an error. You get the promise where you expected the value."
      )
    },
    tryIt: {
      prompt: L(
        "- Run it and note the order of the three lines.",
        "- Change `menu.dinner` to `\"sushi\"`. The `catch` block runs.",
        "- Remove the `await` in front of `loadMenu()`. Read the message you get. Why does it say `undefined`?"
      )
    },
    bug: {
      story: L(
        "Claude wrapped the call in `try/catch`, so a failure should be handled. Run it: an uncaught error anyway.",
        "",
        "It should print `Could not load: no cook for sushi`."
      ),
      speed: 20,
      waitMs: 300,
      code: withLoaders([
        'async function showCook(dinner) {',
        '  try {',
        '    loadCook(dinner).then((info) => {',
        '      console.log(`${info.dinner} by ${info.cook}`);',
        '    });',
        '  } catch (error) {',
        '    console.log("Could not load:", error.message);',
        '  }',
        '}',
        '',
        'showCook("sushi");'
      ]),
      tests: [
        NO_ERRORS,
        { name: "Prints: Could not load: no cook for sushi", check: logsAre(["Could not load: no cook for sushi"]) },
        { name: "Still works when there is a cook", check: R`const before = logsNow().length; await showCook("tacos"); ` + SLEEP(100) + R`const added = logsNow().slice(before); return JSON.stringify(added) === '["tacos by Nick"]' || "showCook(\"tacos\") printed: " + JSON.stringify(added);` }
      ],
      hints: [
        "The `try` block finishes at once: it only **starts** the loading. The rejection comes later, when nobody is in the `try` any more.",
        "Wait inside the `try`: `const info = await loadCook(dinner);` and print on the next line. No `.then` needed."
      ],
      fix: withLoaders([
        'async function showCook(dinner) {',
        '  try {',
        '    const info = await loadCook(dinner);',
        '    console.log(`${info.dinner} by ${info.cook}`);',
        '  } catch (error) {',
        '    console.log("Could not load:", error.message);',
        '  }',
        '}',
        '',
        'showCook("sushi");'
      ]),
      explain: "`try/catch` guards the code that runs **inside** it, while it runs. Without `await`, the block was over long before the promise was rejected, so the failure had nowhere to go. A `try` around a promise call with no `await` in it protects nothing. This is one of the most common faults in AI-written async code: it looks careful and isn't."
    },
    write: {
      task: L(
        "Lesson 6.5's function again, this time with `async` and `await`.",
        "",
        "Write an `async` function `describeDinner()`.",
        "1. Await the menu from `loadMenu()`.",
        "2. Await the cook from `loadCook(dinner)`.",
        "3. Return the text `tacos by Nick`.",
        "4. If anything fails, return `Could not load: ` and the error's message. Use `try/catch`.",
        "",
        "Leave the last line as it is."
      ),
      speed: 20,
      waitMs: 300,
      starter: withLoaders([
        '// Write the async function describeDinner() here',
        '',
        '',
        '// Leave this line as it is',
        'describeDinner().then((text) => console.log(text));'
      ]),
      tests: [
        NO_ERRORS,
        { name: "Prints: tacos by Nick", check: logsAre(["tacos by Nick"]) },
        { name: "Uses async, await and try/catch", check: R`return (/\basync\s+function\s+describeDinner\b/.test(src) && /\bawait\b/.test(src) && /\btry\b/.test(src)) || "Write it as an async function with await and try/catch";` },
        { name: "The result is the text", check: resolvesTo("describeDinner()", "tacos by Nick", "For tacos") + R`return true;` },
        { name: "A failure becomes: Could not load: no cook for sushi", check: SUSHI + resolvesTo("describeDinner()", "Could not load: no cook for sushi", "With sushi on the menu") + R`return true;` }
      ],
      hints: [
        "Inside `try`: `const menu = await loadMenu();` then `const info = await loadCook(menu.dinner);` then `return` the text.",
        L("In `catch (error)`:", "```", "return `Could not load: ${error.message}`;", "```")
      ],
      solution: withLoaders([
        'async function describeDinner() {',
        '  try {',
        '    const menu = await loadMenu();',
        '    const info = await loadCook(menu.dinner);',
        '    return `${info.dinner} by ${info.cook}`;',
        '  } catch (error) {',
        '    return `Could not load: ${error.message}`;',
        '  }',
        '}',
        '',
        '// Leave this line as it is',
        'describeDinner().then((text) => console.log(text));'
      ]),
      wrong: [
        { label: "missing await on loadMenu()", code: withLoaders(['async function describeDinner() {', '  try {', '    const menu = loadMenu();', '    const info = await loadCook(menu.dinner);', '    return `${info.dinner} by ${info.cook}`;', '  } catch (error) {', '    return `Could not load: ${error.message}`;', '  }', '}', 'describeDinner().then((text) => console.log(text));']) },
        { label: "try with no await inside for the cook", code: withLoaders(['async function describeDinner() {', '  const menu = await loadMenu();', '  try {', '    return loadCook(menu.dinner).then((info) => `${info.dinner} by ${info.cook}`);', '  } catch (error) {', '    return `Could not load: ${error.message}`;', '  }', '}', 'describeDinner().then((text) => console.log(text));']) },
        { label: "catch prints, returns nothing", code: withLoaders(['async function describeDinner() {', '  try {', '    const menu = await loadMenu();', '    const info = await loadCook(menu.dinner);', '    return `${info.dinner} by ${info.cook}`;', '  } catch (error) {', '    console.log(`Could not load: ${error.message}`);', '  }', '}', 'describeDinner().then((text) => console.log(text));']) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "What will this print?",
        code: L('async function run() {', '  console.log("1");', '  await null;', '  console.log("3");', '}', '', 'run();', 'console.log("2");'),
        options: ["1\n2\n3", "1\n3\n2", "2\n1\n3", "1\n2"], answer: 0,
        explain: "The function runs until its first `await`, then pauses. The caller carries on. The rest runs after the current code is done."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('async function getNumber() {', '  return 7;', '}', '', 'const result = getNumber();', 'console.log(result instanceof Promise);', 'result.then((n) => console.log(n));'),
        options: ["true\n7", "false\n7", "7", "true"], answer: 0,
        explain: "An `async` function always returns a promise, even for a plain `return 7`. The 7 is inside it."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('async function load() {', '  try {', '    await Promise.reject(new Error("offline"));', '    console.log("loaded");', '  } catch (error) {', '    console.log("failed:", error.message);', '  } finally {', '    console.log("done");', '  }', '}', '', 'load();'),
        options: ["failed: offline\ndone", "loaded\ndone", "failed: offline", "loaded\nfailed: offline\ndone"], answer: 0,
        explain: "The awaited rejection jumps to `catch`, skipping `loaded`. `finally` runs either way."
      },
      {
        q: "`const menu = loadMenu();` inside an `async` function, with no `await`. What is `menu`?",
        options: ["A promise", "The menu object", "`undefined`", "An error is thrown"], answer: 0,
        explain: "Without `await` you hold the promise. `menu.dinner` is then `undefined`, with no error to warn you."
      }
    ],
    keyIdeas: [
      "`await` pauses the `async` function until the promise has a result. The rest of the page carries on.",
      "`try/catch` catches a rejection only if it is awaited inside the `try`.",
      "A missing `await` is no error: you get a promise where you wanted a value."
    ]
  });

  /* ===================================================================== 6.7 */
  const HTML_67 = L(
    '<h2>Weather</h2>',
    '<p id="weather" class="msg"></p>'
  );
  const weatherCode = function (okLines) {
    return L.apply(null, [
      'const WEATHER_URL = "https://hq.example.test/api/weather";',
      '',
      'async function loadWeather(url) {',
      '  const box = document.querySelector("#weather");',
      '  box.textContent = "Loading...";',
      '  try {',
      '    const response = await fetch(url);'
    ].concat(okLines, [
      '    const data = await response.json();',
      '    box.textContent = `${data.tempF}°F, ${data.summary}`;',
      '  } catch (error) {',
      '    box.textContent = `Weather unavailable (${error.message})`;',
      '  }',
      '}',
      '',
      'loadWeather(WEATHER_URL);'
    ]));
  };
  const OK_CHECK = [
    '    if (!response.ok) {',
    '      throw new Error(`Server said ${response.status}`);',
    '    }'
  ];
  const HTML_67_MENU = L(
    '<h2>Tonight\'s menu</h2>',
    '<p id="menu" class="msg"></p>'
  );
  const menuFetch = function (bodyLines) {
    return L.apply(null, [
      'const MENU_URL = "https://hq.example.test/api/menu";',
      ''
    ].concat(bodyLines, ['', '// Leave this line as it is', 'loadMenu(MENU_URL);']));
  };
  const MENU_OK = [
    'async function loadMenu(url) {',
    '  const box = document.querySelector("#menu");',
    '  box.textContent = "Loading...";',
    '  try {',
    '    const response = await fetch(url);',
    '    if (!response.ok) {',
    '      throw new Error(`Server said ${response.status}`);',
    '    }',
    '    const data = await response.json();',
    '    box.textContent = `Tonight: ${data.dinner} (${data.cook} cooks)`;',
    '  } catch (error) {',
    '    box.textContent = "Menu unavailable";',
    '  }',
    '}'
  ];
  const after = function (call, selector, want, label) {
    return R`{ try { await ` + call + R`; } catch (err) { return "` + label + R` the function threw: " + err.message; } const t = document.querySelector("` + selector + R`").textContent; if (t !== ` + JSON.stringify(want) + R`) return "` + label + R` the page says: " + JSON.stringify(t); } `;
  };

  add({
    id: "6.7",
    title: "fetch the weather",
    building: "HQ shows today's weather, loaded from a server, with a plan for when the server says no.",
    idea: {
      text: L(
        "[[fetch]] asks a server for something, by its address. It returns a promise of a **response**.",
        "",
        "Getting data takes two awaits:",
        "1. `const response = await fetch(url);` The answer has arrived: status and headers.",
        "2. `const data = await response.json();` The body, read and parsed from JSON.",
        "",
        "In between, check `response.ok`. A `404` or `500` is still an answer, so `fetch` does **not** fail by itself."
      ),
      html: HTML_67,
      example: weatherCode(OK_CHECK),
      after: L(
        "**In this course, `fetch` is a stand-in.** It answers from a fixed list of addresses at `https://hq.example.test` and sends nothing over the network. It behaves like the real one.",
        "",
        "- `response.status` is the [[status code]]: `200` fine, `404` not found, `500` the server broke.",
        "- `response.ok` is `true` for 200 to 299.",
        "- `fetch` rejects only when **no answer** arrives: no network, wrong host. The error is a `TypeError`.",
        "- `throw new Error(...)` sends your own failure to the `catch` block, so one place handles every kind of trouble.",
        "- A page has three looks while it loads data: loading, loaded, failed. Write all three."
      )
    },
    tryIt: {
      prompt: L(
        "- Run it. `Loading...` shows for a moment, then the weather.",
        "- Add `?day=tomorrow` to the end of the address.",
        "- Change `weather` to `wether`. Then change the host to `offline.example.test`. Two different failures, one `catch`."
      )
    },
    bug: {
      story: L(
        "Claude's weather box works when all is well. When the server answers with an error, the page says `undefined°F, undefined`.",
        "",
        "For an answer that is not ok, it should say `Weather unavailable (Server said 404)`, with the real status."
      ),
      html: HTML_67,
      speed: 20,
      waitMs: 200,
      code: weatherCode([]),
      tests: [
        NO_ERRORS,
        { name: "Still shows the weather", check: after('loadWeather("https://hq.example.test/api/weather")', "#weather", "41°F, cloudy", "For the weather address") + R`return true;` },
        { name: "A 404 shows: Weather unavailable (Server said 404)", check: after('loadWeather("https://hq.example.test/api/wether")', "#weather", "Weather unavailable (Server said 404)", "For an address that is not found") + R`return true;` },
        { name: "A 500 shows: Weather unavailable (Server said 500)", check: after('loadWeather("https://hq.example.test/api/broken")', "#weather", "Weather unavailable (Server said 500)", "For a broken server") + R`return true;` },
        { name: "No connection still shows a message", check: after('loadWeather("https://offline.example.test/api/weather")', "#weather", "Weather unavailable (Failed to fetch)", "With no connection") + R`return true;` }
      ],
      hints: [
        "A 404 is an answer. `fetch` is satisfied, `response.json()` reads the error body, and that body has no `tempF`.",
        L("After the `fetch` line:", "```", "if (!response.ok) {", "  throw new Error(`Server said ${response.status}`);", "}", "```")
      ],
      fix: weatherCode(OK_CHECK),
      explain: "`fetch` only fails when it gets no answer at all. *Not found* and *server error* arrive as normal responses with `ok` set to `false`. The `try/catch` was there, and was never triggered. Between `await fetch(...)` and `response.json()` there should always be a check of `response.ok`. In AI-written fetch code, look for that line first."
    },
    write: {
      task: L(
        "Write an `async` function `loadMenu(url)` for the menu box `#menu`.",
        "1. First set the box to `Loading...`.",
        "2. Fetch `url`. If the response is not ok, treat it as a failure.",
        "3. Read the JSON. It looks like `{ \"dinner\": \"tacos\", \"cook\": \"Nick\" }`.",
        "4. Set the box to `Tonight: tacos (Nick cooks)`.",
        "5. On any failure, set the box to `Menu unavailable`.",
        "",
        "Leave the last line as it is."
      ),
      html: HTML_67_MENU,
      speed: 20,
      waitMs: 200,
      starter: menuFetch(['// Write the async function loadMenu(url) here', '']),
      tests: [
        NO_ERRORS,
        { name: "Shows: Tonight: tacos (Nick cooks)", check: after('loadMenu("https://hq.example.test/api/menu")', "#menu", "Tonight: tacos (Nick cooks)", "For the menu address") + R`return true;` },
        { name: "Says Loading... while it waits", check: R`const p = loadMenu("https://hq.example.test/api/menu"); const t = document.querySelector("#menu").textContent; try { await p; } catch (err) {} return t === "Loading..." || "Right after the call the page says: " + JSON.stringify(t);` },
        { name: "A 404 shows: Menu unavailable", check: after('loadMenu("https://hq.example.test/api/nothing-here")', "#menu", "Menu unavailable", "For an address that is not found") + R`return true;` },
        { name: "No connection shows: Menu unavailable", check: after('loadMenu("https://offline.example.test/api/menu")', "#menu", "Menu unavailable", "With no connection") + R`return true;` }
      ],
      hints: [
        "Same shape as the weather function: set `Loading...`, then `try { fetch, check ok, json, set the text } catch { set the failure text }`.",
        "The check: `if (!response.ok) { throw new Error(\"not ok\"); }`. The `catch` block then sets `Menu unavailable`."
      ],
      solution: menuFetch(MENU_OK),
      wrong: [
        { label: "no check of response.ok", code: menuFetch(MENU_OK.slice(0, 5).concat(MENU_OK.slice(8))) },
        { label: "no try/catch", code: menuFetch(['async function loadMenu(url) {', '  const box = document.querySelector("#menu");', '  box.textContent = "Loading...";', '  const response = await fetch(url);', '  if (!response.ok) {', '    box.textContent = "Menu unavailable";', '    return;', '  }', '  const data = await response.json();', '  box.textContent = `Tonight: ${data.dinner} (${data.cook} cooks)`;', '}']) },
        { label: "missing await on response.json()", code: menuFetch(MENU_OK.slice(0, 8).concat(['    const data = response.json();'], MENU_OK.slice(9))) },
        { label: "no Loading... text", code: menuFetch(MENU_OK.slice(0, 2).concat(MENU_OK.slice(3))) }
      ]
    },
    quiz: [
      {
        type: "predict", q: "This address does not exist on the server. What will this print?",
        code: L('fetch("https://hq.example.test/api/missing").then((response) => {', '  console.log(response.ok, response.status);', '});'),
        options: ["false 404", "true 404", "an error", "false 200"], answer: 0,
        explain: "A 404 is an answer, so the promise is fulfilled and `.then` runs. `ok` is `false`."
      },
      {
        type: "predict", q: "What will this print?",
        code: L('console.log("before");', 'fetch("https://hq.example.test/api/weather")', '  .then((response) => response.json())', '  .then((data) => console.log(data.summary));', 'console.log("after");'),
        options: ["before\nafter\ncloudy", "before\ncloudy\nafter", "cloudy\nbefore\nafter", "before\nafter"], answer: 0,
        explain: "`fetch` returns at once. The answer comes later, long after `after`."
      },
      {
        type: "predict", q: "This host can't be reached. What will this print?",
        code: L('fetch("https://offline.example.test/api/weather")', '  .then(() => console.log("then"))', '  .catch((error) => console.log("catch:", error.name));'),
        options: ["catch: TypeError", "then", "catch: 404", "catch: Error"], answer: 0,
        explain: "No answer at all: now the promise is rejected, with a `TypeError`."
      },
      {
        q: "What does `await response.json()` do?",
        options: ["Reads the body of the response and parses it from JSON", "Sends JSON to the server", "Checks that the status is 200", "Turns the response into a string"], answer: 0,
        explain: "The body arrives separately from the status, so reading it is a second wait. It also throws if the body is not valid JSON."
      }
    ],
    keyIdeas: [
      "`await fetch(url)`, check `response.ok`, then `await response.json()`.",
      "A 404 or 500 does not reject. Only *no answer at all* does.",
      "Write three looks: loading, loaded, failed."
    ]
  });
})();
