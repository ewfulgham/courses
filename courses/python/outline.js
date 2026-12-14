/* Course outline for the Python course: every unit and lesson title, in order.
   The units below are the same data as in the original course.js. */
(function () {
  JSC.course.setUnits([
    {
      id: 1, title: "Basics",
      badge: "You can now read the top of any AI-written Python script, say what each value is, and find the line a traceback points at.",
      lessons: [
        ["1.1", "print and values"], ["1.2", "Variables and types"], ["1.3", "Strings"], ["1.4", "f-strings"],
        ["1.5", "Indentation"], ["1.6", "if, elif, else"], ["1.7", "Reading a traceback"]
      ]
    },
    {
      id: 2, title: "Data",
      badge: "You can now read any list or dict code AI writes.",
      lessons: [
        ["2.1", "Lists"], ["2.2", "Dicts"], ["2.3", "Lists of dicts"], ["2.4", "Loops"],
        ["2.5", "Comprehensions"], ["2.6", "Copy vs change"], ["2.7", "None"]
      ]
    },
    {
      id: 3, title: "Functions",
      badge: "You can now write and check small functions on your own.",
      lessons: [
        ["3.1", "def and return"], ["3.2", "Parameters"], ["3.3", "Default values"],
        ["3.4", "Keyword arguments"], ["3.5", "Scope"], ["3.6", "Type hints"]
      ]
    },
    {
      id: 4, title: "Files and formats",
      badge: "You can now read and write the files a script depends on.",
      lessons: [
        ["4.1", "with and open"], ["4.2", "Paths"], ["4.3", "Reading JSON"], ["4.4", "Writing JSON"], ["4.5", "CSV"]
      ]
    },
    {
      id: 5, title: "Errors and tests",
      badge: "You can now tell handled errors from hidden ones, and prove a function works with a test.",
      lessons: [
        ["5.1", "try and except"], ["5.2", "Catch the right error"], ["5.3", "raise"],
        ["5.4", "assert"], ["5.5", "Writing a small test"]
      ]
    },
    {
      id: 6, title: "APIs",
      badge: "You can now read code that calls an API and check it handles failures and secrets safely.",
      lessons: [
        ["6.1", "HTTP requests"], ["6.2", "Status codes"], ["6.3", "JSON responses"], ["6.4", "Auth headers"],
        ["6.5", "Keeping secrets out of code"], ["6.6", "Timeouts and failures"]
      ]
    },
    {
      id: 7, title: "SQL",
      badge: "You can now read and write basic SQL, and spot an injection risk in AI-written code.",
      lessons: [
        ["7.1", "Tables and SELECT"], ["7.2", "WHERE and ORDER BY"], ["7.3", "sqlite3 from Python"],
        ["7.4", "INSERT and safe parameters"], ["7.5", "JOIN"], ["7.6", "Indexes"], ["7.7", "Saving the check results"]
      ]
    },
    {
      id: 8, title: "Organizing code",
      badge: "You can now find your way around a multi-file Python project.",
      lessons: [
        ["8.1", "Modules and imports"], ["8.2", "The main guard"], ["8.3", "Classes, just enough"],
        ["8.4", "Virtual environments and pip"], ["8.5", "Reading someone else's code"]
      ]
    }
  ]);
})();
