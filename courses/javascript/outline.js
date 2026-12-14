/* Course outline for the JavaScript course: every unit and lesson title, in order.
   The units below are the same data as in the original course.js. */
(function () {
  JSC.course.setUnits([
    {
      id: 1, title: "Basics",
      badge: "You can now read the top of any AI-written script and say what every value is and why each line runs.",
      lessons: [
        ["1.1", "Where JS lives"],
        ["1.2", "let and const"],
        ["1.3", "Strings"],
        ["1.4", "Numbers"],
        ["1.5", "Booleans and comparisons"],
        ["1.6", "Template literals"],
        ["1.7", "if/else, truthy and falsy"],
        ["1.8", "Reading your first error"]
      ]
    },
    {
      id: 2, title: "Data",
      badge: "You can now read any array or object code AI writes.",
      lessons: [
        ["2.1", "Arrays"], ["2.2", "Objects"], ["2.3", "Arrays of objects"], ["2.4", "Loops"],
        ["2.5", "includes and find"], ["2.6", "filter and map"], ["2.7", "Copy vs change"],
        ["2.8", "Reading AI-style data code"]
      ]
    },
    {
      id: 3, title: "Functions",
      badge: "You can now write and check small functions on your own.",
      lessons: [
        ["3.1", "Functions"], ["3.2", "Parameters and return"], ["3.3", "Arrow functions and callbacks"],
        ["3.4", "Default and object parameters"], ["3.5", "Scope"], ["3.6", "Pure functions"]
      ]
    },
    {
      id: 4, title: "The page (DOM)",
      badge: "You can now make a page react to clicks and forms.",
      lessons: [
        ["4.1", "The DOM tree"], ["4.2", "Changing the page"], ["4.3", "Creating elements"],
        ["4.4", "Rendering a list"], ["4.5", "Click events"], ["4.6", "Event delegation"], ["4.7", "Forms and submit"]
      ]
    },
    {
      id: 5, title: "State",
      badge: "You can now keep app data in one place and save it across reloads.",
      lessons: [
        ["5.1", "State vs screen"], ["5.2", "Update, then render"], ["5.3", "The pantry"],
        ["5.4", "Kids' checklists"], ["5.5", "JSON"], ["5.6", "localStorage"], ["5.7", "Tonight's menu"]
      ]
    },
    {
      id: 6, title: "Time and waiting",
      badge: "You can now build timers and read async code without guessing.",
      lessons: [
        ["6.1", "setTimeout and the event loop"], ["6.2", "setInterval"], ["6.3", "Countdown math"],
        ["6.4", "Countdown bar and 5-minute warning"], ["6.5", "Promises"], ["6.6", "async/await and try/catch"],
        ["6.7", "fetch the weather"]
      ]
    },
    {
      id: 7, title: "Organizing code",
      badge: "You can now find your way around a multi-file project.",
      lessons: [
        ["7.1", "Why split code"], ["7.2", "Modules"], ["7.3", "HQ file layout"], ["7.4", "Classes, just enough"],
        ["7.5", "Reading someone else's code"]
      ]
    },
    {
      id: 8, title: "Debugging",
      badge: "You can now debug on your own, step by step, with no AI.",
      lessons: [
        ["8.1", "Errors and stack traces"], ["8.2", "DevTools tour"], ["8.3", "Breakpoints"],
        ["8.4", "console.log strategies"], ["8.5", "Async and network bugs"], ["8.6", "Reviewing AI code"]
      ]
    },
    {
      id: 9, title: "Capstone",
      badge: "You built mini Nitecki HQ and can explain real-world code.",
      lessons: [
        ["9.1", "Plan mini HQ"], ["9.2", "Build: lists and pantry"], ["9.3", "Build: checklists and menu"],
        ["9.4", "Build: timers and saving"], ["9.5", "Read real code"], ["9.6", "Final boss"]
      ]
    }
  ]);
})();
