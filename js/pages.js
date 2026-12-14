/* Non-lesson pages: course map, cheat sheets, glossary, "When Claude is down". */
window.JSC = window.JSC || {};

(function () {
  const md = function (s) { return JSC.md.render(s); };
  const esc = function (s) { return JSC.md.escapeHtml(s); };

  /* ---------- Course map ---------- */
  function map(main) {
    const st = JSC.store.state;
    const built = JSC.course.order.filter(function (id) { return JSC.course.lessons[id]; });
    const doneCount = JSC.course.order.filter(function (id) { return st.completed[id]; }).length;
    const last = st.last && JSC.course.lessons[st.last.lesson] ? st.last : null;
    const firstOpen = built.find(function (id) { return !st.completed[id]; });

    let cont;
    if (last) {
      cont = '<h2>Pick up where you left off</h2><p>' + esc(last.lesson + " " + JSC.course.titleOf(last.lesson)) +
        ", step " + (last.step + 1) + ": " + JSC.lesson.STEPS[last.step] + "</p>" +
        '<a class="btn btn-big" href="#/lesson/' + last.lesson + "/" + last.step + '">Continue</a>' +
        (firstOpen && firstOpen !== last.lesson ? ' <a class="btn btn-quiet" href="#/lesson/' + firstOpen + '">First unfinished: ' + firstOpen + "</a>" : "");
    } else {
      cont = "<h2>Start here</h2><p>About 15 minutes per lesson. Stop any time: your place is saved.</p>" +
        '<a class="btn btn-big" href="#/lesson/1.1">Start lesson 1.1</a>';
    }

    let html = "<h1>" + esc(JSC.config.title) + "</h1>" +
      '<p class="unit-meta">' + doneCount + " of " + JSC.course.order.length + " lessons done · " +
      built.length + " built so far</p>" +
      '<div class="continue-card">' + cont + "</div>";

    JSC.course.units.forEach(function (u) {
      const anyBuilt = u.lessonIds.some(function (id) { return JSC.course.lessons[id]; });
      const unitDone = u.lessonIds.filter(function (id) { return st.completed[id]; }).length;
      html += '<section class="unit' + (anyBuilt ? "" : " locked") + '" aria-labelledby="unit-' + u.id + '">' +
        '<div class="unit-head"><h2 id="unit-' + u.id + '">Unit ' + u.id + ": " + esc(u.title) + "</h2>" +
        '<span class="unit-meta">' + (anyBuilt ? unitDone + " / " + u.lessonIds.length + " done" : "Coming soon") + "</span>" +
        (JSC.cheatsheets && JSC.cheatsheets[u.id] ? '<a class="unit-links" href="#/cheatsheets/' + u.id + '">Cheat sheet</a>' : "") +
        "</div><ul class=\"lesson-list\">";
      u.lessons.forEach(function (pair) {
        const id = pair[0], title = pair[1];
        const isBuilt = !!JSC.course.lessons[id];
        const isDone = !!st.completed[id];
        const isCurrent = last && last.lesson === id;
        const status = isDone ? "✔" : isCurrent ? "▸" : "";
        const label = isDone ? "done" : isCurrent ? "you are here" : isBuilt ? "not started" : "coming soon";
        const inner = '<span class="status" aria-hidden="true">' + status + '</span><span class="num">' + id + "</span><span>" + esc(title) + "</span>" +
          (isCurrent ? '<span class="tag">You are here</span>' : "") +
          '<span class="visually-hidden">(' + label + ")</span>";
        html += "<li>" + (isBuilt
          ? '<a class="lesson-link' + (isDone ? " done" : "") + (isCurrent ? " current" : "") + '" href="#/lesson/' + id + '"' + (isCurrent ? ' aria-current="true"' : "") + ">" + inner + "</a>"
          : '<span class="lesson-link">' + inner + "</span>") + "</li>";
      });
      html += "</ul>";
      if (st.badges[u.id]) {
        html += '<div class="badge"><strong>Unit ' + u.id + " badge</strong><span>" + esc(u.badge) + "</span></div>";
      }
      html += "</section>";
    });
    main.innerHTML = html;
  }

  /* ---------- Cheat sheets ---------- */
  function cheatsheets(main, unitId) {
    const sheets = JSC.cheatsheets || {};
    if (!unitId) {
      main.innerHTML = "<h1>Cheat sheets</h1><p>One page per unit. Short, so you can scan it while you code.</p><ul>" +
        JSC.course.units.map(function (u) {
          return "<li>" + (sheets[u.id] ? '<a href="#/cheatsheets/' + u.id + '">Unit ' + u.id + ": " + esc(u.title) + "</a>" : "Unit " + u.id + ": " + esc(u.title) + " (coming soon)") + "</li>";
        }).join("") + "</ul>";
      return;
    }
    const sheet = sheets[unitId];
    const unit = JSC.course.units.find(function (u) { return String(u.id) === String(unitId); });
    if (!sheet || !unit) {
      main.innerHTML = '<h1>Not built yet</h1><p><a href="#/cheatsheets">All cheat sheets</a></p>';
      return;
    }
    main.innerHTML = '<p class="unit-meta"><a href="#/cheatsheets">All cheat sheets</a></p>' +
      "<h1>Unit " + unit.id + " cheat sheet: " + esc(unit.title) + "</h1>" +
      sheet.map(function (s) { return '<section class="ref-section"><h2>' + esc(s.title) + '</h2><div class="md">' + md(s.body) + "</div></section>"; }).join("");
    main.querySelectorAll("pre.code-sample").forEach(JSC.editor.highlight);
  }

  /* ---------- Glossary ---------- */
  function glossary(main, termSlug) {
    const terms = (JSC.glossary || []).slice().sort(function (a, b) { return a.term.localeCompare(b.term); });
    main.innerHTML = "<h1>Glossary</h1>" +
      '<p><label for="gloss-search">Filter terms </label><input id="gloss-search" class="glossary-search" type="search" autocomplete="off"></p>' +
      '<dl class="glossary">' + terms.map(function (t) {
        const id = JSC.md.slug(t.term);
        return '<div class="gloss-item" data-text="' + esc((t.term + " " + t.def).toLowerCase()) + '">' +
          '<dt id="g-' + id + '" tabindex="-1">' + esc(t.term) + "</dt><dd>" + JSC.md.inline(t.def) +
          (t.see ? ' <span class="see">(Lesson <a href="#/lesson/' + t.see + '/1">' + t.see + "</a>)</span>" : "") + "</dd></div>";
      }).join("") + "</dl>";
    const input = main.querySelector("#gloss-search");
    input.addEventListener("input", function () {
      const q = input.value.toLowerCase().trim();
      main.querySelectorAll(".gloss-item").forEach(function (el) {
        el.hidden = q && el.dataset.text.indexOf(q) === -1;
      });
    });
    if (termSlug) {
      const target = main.querySelector("#g-" + CSS.escape(termSlug));
      if (target) {
        // :target styling without changing the hash route
        target.style.outline = "3px dashed var(--accent)";
        target.style.outlineOffset = "4px";
        setTimeout(function () { target.scrollIntoView({ block: "center" }); target.focus({ preventScroll: true }); }, 0);
      }
    }
  }

  /* ---------- When Claude is down ---------- */
  function claudeDown(main) {
    const page = JSC.claudeDown;
    main.innerHTML = "<h1>When Claude is down</h1>" + '<div class="md">' + md(page.intro) + "</div>" +
      page.steps.map(function (s, i) {
        return '<section class="ref-section"><div class="checklist-step"><input type="checkbox" id="cd-' + i + '" aria-label="Done: ' + esc(s.title) + '">' +
          '<div><h2 style="margin-top:0.3em"><label for="cd-' + i + '">' + (i + 1) + ". " + esc(s.title) + "</label></h2>" +
          '<div class="md">' + md(s.body) + "</div></div></div></section>";
      }).join("") +
      '<div class="md">' + md(page.outro) + "</div>";
    main.querySelectorAll("pre.code-sample").forEach(JSC.editor.highlight);
  }

  JSC.pages = { map: map, cheatsheets: cheatsheets, glossary: glossary, claudeDown: claudeDown };
})();
