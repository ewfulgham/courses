/* Starts a course page. Runs after md.js, registry.js and course.js.
   Loads the chosen course's own scripts first, then the shared shell.
   Scripts added this way with async = false run one after another, in this order. */
(function () {
  const config = JSC.config;
  if (!config) {
    // No course, or a name that isn't in js/registry.js: go to the home page.
    location.replace("./");
    return;
  }

  const shell = [
    "js/store.js",
    "js/editor.js",
    "js/lesson.js",
    "js/pages.js",
    "js/selftest.js",
    "js/app.js",
    // Sync between devices (Firebase, pinned local copy). Optional: the course works without it.
    "vendor/firebase-10.12.2/firebase-app-compat.js",
    "vendor/firebase-10.12.2/firebase-auth-compat.js",
    "vendor/firebase-10.12.2/firebase-database-compat.js",
    "js/firebase-config.js",
    "js/sync.js"
  ];

  config.scripts.concat(shell).forEach(function (src) {
    const s = document.createElement("script");
    s.src = src;
    s.async = false;
    s.onerror = function () {
      document.getElementById("main").innerHTML =
        "<h1>Could not load the course</h1><p>Missing file: <code>" + src + "</code></p>";
    };
    document.body.appendChild(s);
  });
})();
