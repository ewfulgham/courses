/* Course self-test (#/selftest). Runs every built lesson of the open course through its real code runner:
   - "The idea" example and "Try it" code run without errors
   - Find the bug: the buggy code FAILS its checks, the fixed code PASSES
   - Write it: the model solution PASSES, the starter and each common wrong answer FAIL
   - Quiz "What will this print?": running the code prints exactly the marked answer
     (or, for error questions, the expected lines and error type)
*/
window.JSC = window.JSC || {};

(function () {
  const esc = function (s) { return JSC.md.escapeHtml(s); };

  // Runs with no checks use speed 10, so lessons with timers don't slow the self-test down.
  function runCode(code, extra) {
    extra = extra || {};
    const speed = extra.speed || (extra.tests ? null : 10);
    return JSC.sandbox.run(Object.assign({ code: code, timeoutMs: 6000 }, extra, { speed: speed })).promise;
  }

  function allPass(res) { return !!(res.results && res.results.length && res.results.every(function (r) { return r.pass; })); }
  function failing(res) { return (res.results || []).filter(function (r) { return !r.pass; }).map(function (r) { return r.name; }); }

  function outputOf(res) {
    return res.entries.map(function (e) { return e.text; }).join("\n");
  }

  async function checkLesson(lesson) {
    const rows = [];
    function add(what, ok, detail) { rows.push({ lesson: lesson.id, what: what, ok: ok, detail: detail || "" }); }

    if (lesson.idea.example) {
      const r = await runCode(lesson.idea.example, { html: lesson.idea.html, files: lesson.idea.files });
      const wantErr = !!lesson.idea.expectError;
      add("Idea example runs", wantErr ? r.errors.length > 0 : r.errors.length === 0,
        r.errors.map(function (e) { return e.name + ": " + e.message; }).join("; "));
    }
    const tryCode = lesson.tryIt.code || lesson.idea.example;
    {
      const r = await runCode(tryCode, { html: lesson.tryIt.html || lesson.idea.html, files: lesson.tryIt.files || lesson.idea.files });
      const wantErr = !!lesson.tryIt.expectError;
      add("Try it code runs", wantErr ? r.errors.length > 0 : r.errors.length === 0,
        r.errors.map(function (e) { return e.name + ": " + e.message; }).join("; "));
    }

    const b = lesson.bug;
    {
      const r = await runCode(b.code, { tests: b.tests, html: b.html, waitMs: b.waitMs, speed: b.speed, files: b.files });
      add("Bug: buggy code fails checks", !allPass(r), "failing: " + failing(r).join(" | "));
      const f = await runCode(b.fix, { tests: b.tests, html: b.html, waitMs: b.waitMs, speed: b.speed, files: b.files });
      add("Bug: fixed code passes checks", allPass(f), failing(f).join(" | "));
    }

    const w = lesson.write;
    {
      const s = await runCode(w.solution, { tests: w.tests, html: w.html, waitMs: w.waitMs, speed: w.speed, files: w.files });
      add("Write: solution passes", allPass(s), failing(s).join(" | "));
      const st = await runCode(w.starter || "", { tests: w.tests, html: w.html, waitMs: w.waitMs, speed: w.speed, files: w.files });
      add("Write: starter fails", !allPass(st), "");
      for (let i = 0; i < (w.wrong || []).length; i++) {
        const wr = w.wrong[i];
        const r = await runCode(wr.code, { tests: w.tests, html: w.html, waitMs: w.waitMs, speed: w.speed, files: w.files });
        add("Write: wrong answer fails (" + wr.label + ")", !allPass(r), "failing: " + failing(r).join(" | "));
      }
    }

    const qs = JSC.lesson.questionsOf(lesson.id);
    if (!qs.some(function (q) { return q.type === "predict"; })) add("Quiz has a 'What will this print?'", false, "");
    if (qs.length < 3 || qs.length > 5) add("Quiz has 3 to 5 questions", false, qs.length + " questions");
    for (const q of qs) {
      const inRange = q.answer >= 0 && q.answer < q.options.length;
      if (!inRange) { add(q.id + " answer index valid", false, ""); continue; }
      if (q.type !== "predict") { add(q.id + " (multiple choice: answer checked by hand)", true, q.options[q.answer]); continue; }
      const r = await runCode(q.code, { html: q.html, files: q.files });
      if (q.verify) {
        const logs = r.entries.filter(JSC.config.isLog).map(function (e) { return e.text; });
        const logsOk = JSON.stringify(logs) === JSON.stringify(q.verify.logs);
        const errOk = q.verify.errorName ? r.errors.some(function (e) { return e.name === q.verify.errorName; }) : r.errors.length === 0;
        add(q.id + " prints as expected", logsOk && errOk, JSON.stringify(logs) + " / " + r.errors.map(function (e) { return e.name; }).join(","));
      } else {
        const out = outputOf(r);
        const ok = out === q.options[q.answer];
        const dupes = q.options.filter(function (o) { return o === out; }).length;
        add(q.id + " prints the marked answer", ok && dupes === 1, "got: " + JSON.stringify(out));
      }
    }
    const slugs = (JSC.glossary || []).map(function (g) { return JSC.md.slug(g.term); });
    const links = (JSON.stringify(lesson).match(/\[\[([^\]|]+)/g) || []).map(function (m) { return m.slice(2); })
      .filter(function (t) { return /^[A-Za-z][\w -]*$/.test(t); }); // skip code like [[...list], x]
    const broken = links.filter(function (t) { return slugs.indexOf(JSC.md.slug(t)) === -1; });
    add("Glossary links resolve (" + links.length + ")", broken.length === 0, broken.join(", "));
    if (!lesson.keyIdeas || lesson.keyIdeas.length !== 3) add("Exactly 3 key ideas", false, "");
    if (!lesson.building) add("Has 'What we're building'", false, "");
    return rows;
  }

  async function runAll(onRow) {
    const all = [];
    // The home page's % uses lessonCount from js/registry.js: it must match the lessons built.
    const built = JSC.course.order.filter(function (id) { return JSC.course.lessons[id]; }).length;
    const countRow = { lesson: "course", what: "lessonCount in registry matches lessons built", ok: JSC.config.lessonCount === built,
      detail: "registry says " + JSC.config.lessonCount + ", built " + built };
    all.push(countRow); onRow && onRow(countRow);
    for (const id of JSC.course.order) {
      const lesson = JSC.course.lessons[id];
      if (!lesson) continue;
      let rows;
      try {
        rows = await checkLesson(lesson);
      } catch (err) {
        rows = [{ lesson: id, what: "Self-test crashed", ok: false, detail: err.message }];
      }
      rows.forEach(function (r) { all.push(r); onRow && onRow(r); });
    }
    return all;
  }

  function render(main) {
    main.innerHTML = "<h1>Course self-test</h1><p>Runs every built lesson of this course through its code runner and checks bugs, checkers and quiz answers.</p>" +
      '<div class="btn-row"><button type="button" class="btn" id="st-run">Run self-test</button><span id="st-summary" aria-live="polite"></span></div>' +
      '<table class="selftest-table"><thead><tr><th>Lesson</th><th>Check</th><th>Result</th><th>Detail</th></tr></thead><tbody></tbody></table>';
    const tbody = main.querySelector("tbody");
    const summary = main.querySelector("#st-summary");
    main.querySelector("#st-run").addEventListener("click", async function () {
      this.disabled = true;
      tbody.innerHTML = "";
      summary.textContent = "Running...";
      const rows = await runAll(function (r) {
        const tr = document.createElement("tr");
        tr.innerHTML = "<td>" + esc(r.lesson) + "</td><td>" + esc(r.what) + '</td><td class="' + (r.ok ? "ok" : "no") + '">' + (r.ok ? "PASS" : "FAIL") + "</td><td>" + esc(r.detail) + "</td>";
        tbody.appendChild(tr);
      });
      const bad = rows.filter(function (r) { return !r.ok; });
      summary.textContent = rows.length + " checks, " + bad.length + " failed.";
      window.__selftestResult = { total: rows.length, failed: bad };
      this.disabled = false;
    });
  }

  JSC.selftest = { render: render, runAll: runAll, checkLesson: checkLesson };
})();
