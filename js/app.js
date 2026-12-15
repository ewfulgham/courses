/* App glue for one course (see js/registry.js for the list): hash router, menu button, export/import, finishing lessons, unit badges.
   Routes:
     #/                      course map
     #/lesson/1.3            lesson 1.3 at your saved step
     #/lesson/1.3/4          lesson 1.3, step 5 (steps count from 0)
     #/cheatsheets[/1]       cheat sheets
     #/glossary[/term-slug]  glossary
     #/claude-down           debugging on your own
     #/selftest              checks every lesson (for course maintenance)
*/
window.JSC = window.JSC || {};

(function () {
  const main = document.getElementById("main");
  const config = JSC.config;

  /* ---------- This course's name in the header ---------- */
  // Each course has its own tab icon and Home Screen icon (course.html starts with the Courses ones).
  if (config.icon) document.querySelector('link[rel="icon"]').href = config.icon;
  if (config.touchIcon) document.querySelector('link[rel="apple-touch-icon"]').href = config.touchIcon;

  const brand = document.getElementById("brand");
  brand.textContent = config.brand;
  // The small yellow name after the brand is optional: a course with no brandSub shows none.
  if (config.brandSub) {
    brand.textContent += " ";
    const brandSub = document.createElement("span");
    brandSub.textContent = config.brandSub;
    brand.appendChild(brandSub);
  }
  // The bridge box label ("From JavaScript / PHP") is drawn by CSS from this variable.
  document.documentElement.style.setProperty("--bridge-label", JSON.stringify(config.bridgeLabel));
  // Hide the link when this course has no "When Claude is down" page.
  if (!JSC.claudeDown) document.getElementById("nav-claude-down").hidden = true;

  /* ---------- Menu button: opens and closes the nav ---------- */
  const menuBtn = document.getElementById("menu-toggle");
  const topnav = document.getElementById("topnav");
  function setMenu(open) {
    topnav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  }
  menuBtn.addEventListener("click", function () {
    setMenu(!topnav.classList.contains("open"));
  });
  // Close after picking a link or button, on Escape, and on a click anywhere else.
  // (Not on "Import": that label opens the file picker.)
  topnav.addEventListener("click", function (e) {
    if (e.target.closest("a, button")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && topnav.classList.contains("open")) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  document.addEventListener("click", function (e) {
    if (!topnav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
  });

  function toast(text) {
    const el = document.getElementById("toast");
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { el.classList.remove("show"); }, 2600);
  }
  JSC.toast = toast;

  /* ---------- Router ---------- */
  let lastRoute = null;
  function route() {
    const hash = location.hash.replace(/^#\/?/, "");
    const parts = hash.split("/").filter(Boolean);
    const page = parts[0] || "";
    const sameLesson = lastRoute && lastRoute[0] === "lesson" && page === "lesson" && lastRoute[1] === parts[1];

    document.querySelectorAll(".topnav a").forEach(function (a) {
      const target = a.getAttribute("href").replace(/^#\/?/, "");
      a.toggleAttribute("aria-current", target === page || (target === "" && page === ""));
      if (a.hasAttribute("aria-current")) a.setAttribute("aria-current", "page");
    });

    if (page === "lesson") {
      JSC.lesson.render(main, parts[1], parts[2] !== undefined ? Number(parts[2]) : undefined);
      document.title = parts[1] + " " + JSC.course.titleOf(parts[1]) + " · " + config.short;
    } else if (page === "cheatsheets") {
      JSC.pages.cheatsheets(main, parts[1]);
      document.title = "Cheat sheets · " + config.short;
    } else if (page === "glossary") {
      JSC.pages.glossary(main, parts[1]);
      document.title = "Glossary · " + config.short;
    } else if (page === "claude-down" && JSC.claudeDown) {
      JSC.pages.claudeDown(main);
      document.title = "When Claude is down · " + config.short;
    } else if (page === "selftest") {
      JSC.selftest.render(main);
      document.title = "Self-test · " + config.short;
    } else {
      JSC.pages.map(main);
      document.title = config.title;
    }

    // Move focus for keyboard and screen reader users.
    if (sameLesson) {
      JSC.lesson.focusTitle(main);
    } else {
      window.scrollTo(0, 0);
      if (lastRoute !== null && page !== "glossary") main.focus({ preventScroll: true });
    }
    lastRoute = [page, parts[1]];
  }

  // js/sync.js calls this when progress arrives from another device: the course map
  // redraws, but an open lesson is left alone so nothing jumps while you type.
  JSC.refreshMap = function () {
    if (!location.hash.replace(/^#\/?/, "")) JSC.pages.map(main);
  };

  /* ---------- Finishing lessons and units ---------- */
  function finishLesson(id) {
    const st = JSC.store.state;
    st.completed[id] = new Date().toISOString();
    const unit = JSC.course.unitOf(id);
    const unitDone = unit.lessonIds.every(function (lid) { return st.completed[lid]; });
    let newBadge = false;
    if (unitDone && !st.badges[unit.id]) {
      st.badges[unit.id] = new Date().toISOString();
      newBadge = true;
    }
    const idx = JSC.course.order.indexOf(id);
    const next = JSC.course.order[idx + 1];
    st.last = next && JSC.course.lessons[next] ? { lesson: next, step: JSC.store.lesson(next).step || 0 } : st.last;
    JSC.store.saveNow();

    function go() {
      if (next && JSC.course.lessons[next]) location.hash = "#/lesson/" + next + "/" + (JSC.store.lesson(next).step || 0);
      else location.hash = "#/";
    }
    if (newBadge) showBadge(unit, go);
    else { toast("Lesson " + id + " done!"); go(); }
  }

  function showBadge(unit, then) {
    const dlg = document.createElement("dialog");
    dlg.className = "badge-modal";
    dlg.setAttribute("aria-labelledby", "badge-title");
    dlg.innerHTML =
      '<p class="unit-meta">Unit ' + unit.id + " complete</p>" +
      '<h2 id="badge-title" class="big">You can now...</h2>' +
      "<p>" + JSC.md.escapeHtml(unit.badge.replace(/^You can now /, "...")) + "</p>" +
      '<div class="btn-row" style="justify-content:center"><button type="button" class="btn btn-big">Nice. Keep going</button></div>';
    document.body.appendChild(dlg);
    dlg.querySelector("button").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("close", function () { dlg.remove(); then(); });
    dlg.showModal();
  }

  /* ---------- Export / Import ---------- */
  document.getElementById("export-btn").addEventListener("click", function () {
    const blob = new Blob([JSC.store.exportJson()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = config.exportPrefix + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    toast("Progress exported.");
  });

  const importInput = document.getElementById("import-file");
  importInput.addEventListener("change", function () {
    const file = importInput.files[0];
    if (!file) return;
    file.text().then(function (text) {
      if (!confirm("Replace your " + config.title + " progress with the progress in \"" + file.name + "\"?")) return;
      try {
        JSC.store.importJson(text);
        toast("Progress imported.");
        route();
      } catch (err) {
        alert("Could not import that file.\n\n" + err.message);
      }
    }).finally(function () { importInput.value = ""; });
  });
  // The import label acts as a button: make it keyboard friendly too.
  const importLabel = document.querySelector('label[for="import-file"]');
  importLabel.tabIndex = 0;
  importLabel.setAttribute("role", "button");
  importLabel.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); importInput.click(); }
  });

  window.addEventListener("hashchange", route);
  JSC.app = { finishLesson: finishLesson, route: route };
  route();
})();
