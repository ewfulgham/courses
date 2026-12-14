/* "When Claude is down": debugging on your own, step by step.
   Grows as the course grows (DevTools details land with Unit 8). */
window.JSC = window.JSC || {};

(function () {
  const L = JSC.lines;
  JSC.claudeDown = {
    intro: L(
      "Something's broken and there's no AI to ask. Work down this list. **One step at a time.** Tick each box as you go, so you don't lose your place.",
      "",
      "> Most bugs fall to steps 1 to 4. You don't need all ten."
    ),
    steps: [
      {
        title: "Stop and say what's wrong in one sentence",
        body: L(
          "Write it down: *\"When I click Add, nothing shows up in the list.\"*",
          "",
          "Name what you **expected** and what **happened**. If you can't say it, you can't test a fix."
        )
      },
      {
        title: "Make it happen again",
        body: "Reload and repeat the exact steps. A bug you can trigger every time is half fixed. If it only happens sometimes, note when: after a reload? With an empty list?"
      },
      {
        title: "Open the Console and look for red",
        body: L(
          "Chrome: `Cmd` + `Option` + `J`. Read the **first** red error, not the last one. One error often causes the others.",
          "",
          "No red at all? Then the code runs, but does the wrong thing. Skip to step 6."
        )
      },
      {
        title: "Read the error: type, message, line",
        body: L(
          "- `ReferenceError`: a name doesn't exist. Look for a typo or a half-done rename.",
          "- `TypeError ... of undefined`: something you expected to exist is `undefined`. Find which value on that line.",
          "- `SyntaxError`: a missing `)`, `}` or quote. Nothing in the file ran.",
          "",
          "Click the file name and line number at the right of the error. It jumps to the exact line. If that line looks fine, look **one line up**."
        )
      },
      {
        title: "Check what changed last",
        body: L(
          "The bug is almost always in the last thing that changed. In a git project:",
          "```",
          "git status",
          "git diff",
          "```",
          "Read the diff slowly. Look for: a renamed variable, `=` where `===` belongs, a missing `Number()`, a string where a number should be."
        )
      },
      {
        title: "Print the values",
        body: L(
          "Put `console.log()` right before the broken line. Label it, so you know which log is which:",
          "```",
          'console.log("qty is", qty, typeof qty);',
          "```",
          "`typeof` tells you if it's a `\"string\"` or a `\"number\"`. That catches the `\"2\" + 1` bug."
        )
      },
      {
        title: "Cut the problem in half",
        body: "Add a log halfway through the code. Does the value look right there? If yes, the bug is after it. If no, it's before. Repeat. Ten logs can search a thousand lines."
      },
      {
        title: "Explain the code out loud, line by line",
        body: "Say what each line does to the person next to you, or to the dog. (Programmers call this *rubber duck debugging*.) The line where your explanation and the code disagree is the bug."
      },
      {
        title: "Search the exact error message",
        body: L(
          "Copy the error message, minus your own variable names, and search it. Prefer these sources:",
          "- [MDN JavaScript errors reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors)",
          "- [MDN JavaScript docs](https://developer.mozilla.org/en-US/docs/Web/JavaScript)",
          "- This course's [cheat sheets](#/cheatsheets) and [glossary](#/glossary)"
        )
      },
      {
        title: "Make the smallest fix, then test again",
        body: "Change **one** thing. Reload. Repeat step 2. If it didn't help, undo it before you try the next idea. Stacked guesses make new bugs."
      }
    ],
    outro: "Still stuck after 30 minutes? Write down what you tried and what you saw. Take a break. It counts as progress: that note is exactly what you'd paste into Claude later."
  };
})();
