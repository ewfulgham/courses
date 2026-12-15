/* The list of courses. To add a course: make a folder in courses/, then add one entry here.
   Everything that differs between courses is in this file or in that course's folder.

   id            used in the address: course.html?course=<id>
   storageKey    the localStorage key for this course's saved progress (never share one)
   exportPrefix  start of the file name for Export progress
   editor        CodeMirror mode and indent size
   outputLabel   heading above the output panel
   bridgeLabel   heading on the "bridge" box, for lessons that have one (a lesson's bridge is optional)
   stopButton    show a Stop button next to Run (for runners that can't stop a loop themselves)
   needsServer   true when the course can't run from file:// (double-click)
   icon          the course's tab icon; touchIcon is its iPhone Home Screen icon
   lessonCount   number of lessons, for the % on the home page (the self-test checks it)
   isLog(entry)  which output entries count as printed lines in the self-test
   scripts       loaded in this order, before the shared shell starts:
                 editor mode, outline, lessons, extras, then the code runner
*/
window.JSC = window.JSC || {};

JSC.registry = [
  {
    id: "javascript",
    title: "JavaScript",
    short: "JavaScript",
    brand: "JavaScript",
    brandSub: "",
    blurb: "Build a family dashboard in the browser: lists, a pantry, checklists and timers.",
    storageKey: "jsc-progress-v1",
    icon: "courses/javascript/favicon.svg",
    touchIcon: "courses/javascript/apple-touch-icon.png",
    lessonCount: 60,
    exportPrefix: "js-course-progress-",
    editor: { mode: "javascript", indent: 2 },
    outputLabel: "Console",
    bridgeLabel: "From what you know",   // unused: lessons have no bridge box now
    stopButton: false,
    needsServer: false,
    isLog: function (e) { return !/^Uncaught /.test(e.text); },
    scripts: [
      "vendor/codemirror-5.65.21/javascript.js",
      "vendor/fonts/cabin-sketch-700-dataurl.js",
      "courses/javascript/outline.js",
      "courses/javascript/lessons/unit1.js",
      "courses/javascript/lessons/unit2.js",
      "courses/javascript/lessons/unit3.js",
      "courses/javascript/lessons/unit4.js",
      "courses/javascript/lessons/unit5.js",
      "courses/javascript/lessons/unit6.js",
      "courses/javascript/lessons/unit7.js",
      "courses/javascript/lessons/unit8.js",
      "courses/javascript/lessons/unit9.js",
      "courses/javascript/extras/cheatsheets.js",
      "courses/javascript/extras/glossary.js",
      "courses/javascript/extras/claude-down.js",
      "courses/javascript/runner.js"
    ]
  },
  {
    id: "python",
    title: "Python",
    short: "Python",
    brand: "Python",
    brandSub: "",
    blurb: "Build a site checker that reads JSON, calls an API and stores results in a database.",
    storageKey: "pyc-progress-v1",
    icon: "courses/python/favicon.svg",
    touchIcon: "courses/python/apple-touch-icon.png",
    lessonCount: 48,
    exportPrefix: "python-course-progress-",
    editor: { mode: "python", indent: 4 },
    outputLabel: "Output",
    bridgeLabel: "From what you know",   // unused: Python lessons have no bridge box
    stopButton: true,
    needsServer: true,
    isLog: function (e) { return e.type === "log"; },
    scripts: [
      "vendor/codemirror-5.65.21/python.js",
      "courses/python/outline.js",
      "courses/python/lessons/unit1.js",
      "courses/python/lessons/unit2.js",
      "courses/python/lessons/unit3.js",
      "courses/python/lessons/unit4.js",
      "courses/python/lessons/unit5.js",
      "courses/python/lessons/unit6.js",
      "courses/python/lessons/unit7.js",
      "courses/python/lessons/unit8.js",
      "courses/python/extras/cheatsheets.js",
      "courses/python/extras/glossary.js",
      "courses/python/extras/claude-down.js",
      "courses/python/runner.js"
    ]
  }
];

