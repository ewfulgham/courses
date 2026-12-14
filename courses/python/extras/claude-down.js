/* "When Claude is down": debugging Python on your own, step by step.
   Grows as the course grows (try/except and tests land with Unit 5). */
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
          "Write it down: *\"The checker says shop.example.test is down, but the site loads fine.\"*",
          "",
          "Name what you **expected** and what **happened**. If you can't say it, you can't test a fix."
        )
      },
      {
        title: "Make it happen again",
        body: L(
          "Run the script again, the same way, with the same input:",
          "```",
          "python3 check.py",
          "```",
          "A bug you can trigger every time is half fixed. If it only happens sometimes, note when: with one site? With an empty file? Only the first run?"
        )
      },
      {
        title: "Find the traceback and read it from the bottom",
        body: L(
          "Look in the terminal for `Traceback (most recent call last):`. Go to the **last line** first: the error type and message. Then the lines just above it: file name, line number, and the code.",
          "",
          "A long traceback lists every call on the way. Find the lowest line that names **your** file, not a library's. Start there.",
          "",
          "No traceback at all? Then the code runs, but does the wrong thing. Skip to step 6."
        )
      },
      {
        title: "Read the error: type, message, line",
        body: L(
          "- `NameError`: a name doesn't exist. Look for a typo or a half-done rename.",
          "- `TypeError`: wrong type for the job. Often text where a number should be, or `None` where you expected a value.",
          "- `ValueError`: right type, bad value, like `int(\"200 OK\")`.",
          "- `SyntaxError` or `IndentationError`: nothing in the file ran. Check the named line and **one line up** for a missing colon, quote or bracket.",
          "- `KeyError`, `IndexError`, `AttributeError`: you asked for something that isn't there. Print the thing you asked it from."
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
          "Read the diff slowly. Look for: a renamed variable, a line that lost or gained 4 spaces, a missing `f` before a quote, a missing `int()` or `float()`, a string method with no `=` in front."
        )
      },
      {
        title: "Print the values",
        body: L(
          "Put `print()` right before the broken line. Label it, so you know which print is which:",
          "```",
          'print("status is", repr(status), type(status))',
          "```",
          "`repr()` shows quotes and hidden spaces, so `'200 '` and `200` look different. `type()` tells you if it's a `str` or an `int`. Together they catch the `\"200\" == 200` bug."
        )
      },
      {
        title: "Cut the problem in half",
        body: "Add a print halfway through the code. Does the value look right there? If yes, the bug is after it. If no, it's before. Repeat. Ten prints can search a thousand lines."
      },
      {
        title: "Explain the code out loud, line by line",
        body: "Say what each line does to the person next to you, or to the dog. (Programmers call this *rubber duck debugging*.) Say which block each line is in, too. The line where your explanation and the code disagree is the bug."
      },
      {
        title: "Search the exact error message",
        body: L(
          "Copy the last line of the traceback, minus your own variable names, and search it. Prefer these sources:",
          "- [Python docs: built-in exceptions](https://docs.python.org/3/library/exceptions.html)",
          "- [Python docs: the tutorial](https://docs.python.org/3/tutorial/)",
          "- This course's [cheat sheets](#/cheatsheets) and [glossary](#/glossary)"
        )
      },
      {
        title: "Make the smallest fix, then test again",
        body: "Change **one** thing. Run it. Repeat step 2. If it didn't help, undo it before you try the next idea. Stacked guesses make new bugs."
      }
    ],
    outro: "Still stuck after 30 minutes? Write down what you tried and what you saw, and keep the full traceback. Take a break. It counts as progress: that note is exactly what you'd paste into Claude later."
  };
})();
