/* Code editor + Run button + console panel, used by every playground in a lesson.
   Keyboard:
   - Cmd/Ctrl+Enter runs the code.
   - Esc leaves the editor and moves focus to the Run button (Tab inside the editor indents).
   Language mode, indent size, the output label and the Stop button come from the course's
   entry in js/registry.js. The code itself runs in the course's runner (JSC.sandbox).
*/
window.JSC = window.JSC || {};

(function () {
  const esc = function (s) { return JSC.md.escapeHtml(s); };
  const config = JSC.config;
  const INDENT = config.editor.indent;

  /**
   * Create a playground.
   * opts: {
   *   mount: element, code: starting code, original: code for Reset,
   *   label: accessible name, onChange(code), onRun(result),
   *   tests: [{name, check}], html, waitMs, showTests: bool,
   *   runLabel: "Run"
   * }
   */
  function playground(opts) {
    // A runner that loads slowly (Python) starts loading as soon as an editor appears.
    if (JSC.sandbox && JSC.sandbox.warm) JSC.sandbox.warm();
    const root = document.createElement("div");
    root.className = "playground";
    root.innerHTML =
      '<div class="editor-wrap"></div>' +
      '<div class="run-bar">' +
        '<button type="button" class="btn btn-run" data-act="run">' + esc(opts.runLabel || "Run") + '</button>' +
        (config.stopButton ? '<button type="button" class="btn btn-quiet" data-act="stop" disabled>Stop</button>' : "") +
        '<button type="button" class="btn btn-quiet" data-act="reset">Reset code</button>' +
        '<span class="hint-keys"><kbd>Cmd</kbd>/<kbd>Ctrl</kbd> + <kbd>Enter</kbd> runs. <kbd>Esc</kbd> leaves the editor.</span>' +
      '</div>' +
      (opts.html ? '<div class="console-label">Page</div><div class="preview-mount"></div>' : "") +
      '<div class="console-label">' + esc(config.outputLabel) + '</div>' +
      '<div class="console" role="log" aria-live="polite" aria-label="' + esc(config.outputLabel) + ' output"><span class="empty">Press Run to see output here.</span></div>' +
      (opts.showTests ? '<div class="console-label">Checks</div><ul class="tests" aria-live="polite"></ul><div class="result-slot"></div>' : "");
    opts.mount.appendChild(root);

    const wrap = root.querySelector(".editor-wrap");
    const consoleEl = root.querySelector(".console");
    const testsEl = root.querySelector(".tests");
    const runBtn = root.querySelector('[data-act="run"]');
    const stopBtn = root.querySelector('[data-act="stop"]'); // null when the course has no Stop button
    const resetBtn = root.querySelector('[data-act="reset"]');
    const previewMount = root.querySelector(".preview-mount");

    let cm = null;
    let textarea = null;

    if (window.CodeMirror) {
      cm = window.CodeMirror(wrap, {
        value: opts.code || "",
        mode: config.editor.mode,
        theme: "chalk",
        lineNumbers: true,
        tabSize: INDENT,
        indentUnit: INDENT,
        matchBrackets: true,
        viewportMargin: Infinity,
        screenReaderLabel: opts.label || "Code editor",
        extraKeys: {
          "Cmd-Enter": function () { runNow(); },
          "Ctrl-Enter": function () { runNow(); },
          "Esc": function () { runBtn.focus(); },
          "Tab": function (c) {
            if (c.somethingSelected()) c.indentSelection("add");
            else c.replaceSelection(" ".repeat(INDENT), "end");
          },
          "Shift-Tab": function (c) { c.indentSelection("subtract"); }
        }
      });
      cm.on("change", function () { opts.onChange && opts.onChange(cm.getValue()); });
    } else {
      // Fallback if the editor library failed to load: a plain textarea.
      textarea = document.createElement("textarea");
      textarea.className = "fallback";
      textarea.spellcheck = false;
      textarea.value = opts.code || "";
      textarea.setAttribute("aria-label", opts.label || "Code editor");
      textarea.addEventListener("input", function () { opts.onChange && opts.onChange(textarea.value); });
      textarea.addEventListener("keydown", function (e) {
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); runNow(); }
        if (e.key === "Escape") runBtn.focus();
      });
      wrap.appendChild(textarea);
    }

    function getCode() { return cm ? cm.getValue() : textarea.value; }
    function setCode(code) {
      if (cm) cm.setValue(code); else { textarea.value = code; }
      opts.onChange && opts.onChange(code);
    }

    function clearConsole() { consoleEl.innerHTML = ""; }

    function addLine(entry) {
      const empty = consoleEl.querySelector(".empty");
      if (empty) empty.remove();
      const div = document.createElement("div");
      div.className = "line " + (entry.type || "log");
      div.textContent = entry.text;
      if (entry.line) {
        const where = document.createElement("span");
        where.className = "where";
        where.textContent = "  (line " + entry.line + ")";
        div.appendChild(where);
      }
      consoleEl.appendChild(div);
      consoleEl.scrollTop = consoleEl.scrollHeight;
    }

    // Results arrive in a message from the code being run, which that code could forge.
    // Keep only pass/fail and the reason from it: names come from the lesson's own check
    // list (in the same order), and the reason is always shown as plain text.
    function trustedResults(results) {
      if (!Array.isArray(results) || !opts.tests) return null;
      return opts.tests.map(function (t, i) {
        const r = results[i] || {};
        return { name: t.name, pass: r.pass === true, why: typeof r.why === "string" ? r.why : "" };
      });
    }

    function renderTests(results) {
      if (!testsEl) return;
      testsEl.innerHTML = "";
      (results || []).forEach(function (r) {
        const li = document.createElement("li");
        li.className = r.pending ? "pending" : r.pass ? "pass" : "fail";
        li.innerHTML = '<span class="mark" aria-hidden="true">' + (r.pending ? "○" : r.pass ? "✔" : "✖") + "</span>" +
          "<span>" + JSC.md.inline(r.name) +
          '<span class="visually-hidden">' + (r.pending ? " (not run yet)" : r.pass ? " (passed)" : " (not passing yet)") + "</span>" +
          (r.why && !r.pass ? '<span class="why">' + esc(r.why) + "</span>" : "") + "</span>";
        testsEl.appendChild(li);
      });
    }

    if (opts.showTests) {
      renderTests((opts.tests || []).map(function (t) { return { name: t.name, pending: true }; }));
    }

    let current = null;
    // What the code saved in localStorage (JavaScript course). Handed to the next Run,
    // so running again acts like reloading the page. Reset clears it.
    let storage = null;
    function runNow() {
      // Save what's in the editor first, in case this code hangs the tab.
      JSC.store.saveNow();
      if (current && !opts.html) current.stop();
      clearConsole();
      runBtn.disabled = true;
      if (stopBtn) stopBtn.disabled = false;
      // Some runners need a moment to start (Python loads a few MB the first time).
      if (JSC.sandbox.isReady && !JSC.sandbox.isReady()) {
        consoleEl.innerHTML = '<span class="empty">Starting up. The first run takes a few seconds...</span>';
      }
      const code = getCode();
      // A page preview stays live for you to click. Checks click and type too, so they
      // run in a second, hidden copy of the page and never touch the one you see.
      // Lessons with timers do the same: you watch in real time, the checks run sped up.
      const splitChecks = !!((opts.html || opts.speed) && opts.tests && opts.tests.length);
      const handle = JSC.sandbox.run({
        code: code,
        html: opts.html,
        css: opts.css,
        tests: splitChecks ? null : opts.tests,
        waitMs: opts.waitMs,
        files: opts.files,
        // Checks always start with empty storage, so they give the same result every time.
        speed: splitChecks || !(opts.tests && opts.tests.length) ? null : opts.speed,
        storage: splitChecks || !(opts.tests && opts.tests.length) ? storage : null,
        onStorage: function (data) { storage = data; },
        mount: previewMount || null,
        onConsole: addLine,
        onError: function (err) {
          // A runner may hand over a ready-made report (Python's traceback). Otherwise build one line.
          if (err.traceback) addLine({ type: "error", text: err.traceback });
          else addLine({ type: "error", text: "Uncaught " + err.name + ": " + err.message, line: err.line });
        }
      });
      current = handle;
      const checks = splitChecks
        ? JSC.sandbox.run({ code: code, html: opts.html, css: opts.css, tests: opts.tests, waitMs: opts.waitMs, speed: opts.speed, files: opts.files }).promise
        : null;
      Promise.all([handle.promise, checks]).then(function (both) {
        if (current !== handle) return; // a newer run replaced this one
        const result = both[0];
        if (both[1]) result.results = both[1].results;
        result.results = trustedResults(result.results);
        runBtn.disabled = false;
        if (stopBtn) stopBtn.disabled = true;
        if (!result.entries.length) {
          consoleEl.innerHTML = '<span class="empty">(Nothing was printed.)</span>';
        }
        if (result.timedOut && !result.results && !result.stopped) {
          addLine({ type: "warn", text: "Still running after 5 seconds. Stopped waiting for checks." });
        }
        if (opts.showTests) renderTests(result.results || []);
        opts.onRun && opts.onRun(result);
      });
    }

    runBtn.addEventListener("click", runNow);
    if (stopBtn) stopBtn.addEventListener("click", function () { if (current) current.stop(); });
    resetBtn.addEventListener("click", function () {
      if (getCode() !== opts.original && !confirm("Reset the code to how it started? Your changes here will be lost.")) return;
      setCode(opts.original || "");
      storage = null;
      clearConsole();
      consoleEl.innerHTML = '<span class="empty">Press Run to see output here.</span>';
      if (opts.showTests) renderTests((opts.tests || []).map(function (t) { return { name: t.name, pending: true }; }));
    });

    // CodeMirror measures itself; refresh after it is in the page.
    if (cm) setTimeout(function () { cm.refresh(); }, 0);

    return {
      root: root,
      getCode: getCode,
      setCode: setCode,
      run: runNow,
      focus: function () { cm ? cm.focus() : textarea.focus(); },
      resultSlot: root.querySelector(".result-slot")
    };
  }

  // Syntax-highlight a read-only code sample (used in lesson text and quizzes).
  function highlight(pre) {
    if (!window.CodeMirror || !window.CodeMirror.runMode) return;
    const code = pre.textContent;
    const target = pre.querySelector("code") || pre;
    target.innerHTML = "";
    window.CodeMirror.runMode(code, config.editor.mode, target);
  }

  JSC.editor = { playground: playground, highlight: highlight };
})();
