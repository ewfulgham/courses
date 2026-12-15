/* Lesson page: one step per screen, always in the same order.
   0 Warm-up · 1 The idea · 2 Try it · 3 Find the bug · 4 Write it · 5 Quiz · 6 Key ideas
   Your step, code drafts, hints and answers are saved as you go. */
window.JSC = window.JSC || {};

(function () {
  const STEPS = ["Warm-up", "The idea", "Try it", "Find the bug", "Write it", "Quiz", "Key ideas"];
  const md = function (s) { return JSC.md.render(s); };
  const esc = function (s) { return JSC.md.escapeHtml(s); };

  function questionsOf(lessonId) {
    const l = JSC.course.lessons[lessonId];
    if (!l || !l.quiz) return [];
    return l.quiz.map(function (q, i) {
      return Object.assign({ id: lessonId + "-q" + (i + 1), lessonId: lessonId }, q);
    });
  }

  function findQuestion(qid) {
    const lessonId = qid.split("-q")[0];
    return questionsOf(lessonId).find(function (q) { return q.id === qid; });
  }

  /* ---------- Spaced review: pick 2 questions from earlier lessons ---------- */
  function pickWarmup(lessonId) {
    const idx = JSC.course.order.indexOf(lessonId);
    const earlier = JSC.course.order.slice(0, idx);
    let pool = [];
    earlier.forEach(function (id) { pool = pool.concat(questionsOf(id)); });
    if (!pool.length) return [];
    const missed = JSC.store.state.missed;
    // Questions you got wrong first, then a random mix that leans toward older lessons
    // (they are the ones you are most likely to forget).
    const wrong = pool.filter(function (q) { return missed.indexOf(q.id) !== -1; });
    const rest = pool.filter(function (q) { return missed.indexOf(q.id) === -1; })
      .map(function (q) {
        const age = idx - JSC.course.order.indexOf(q.lessonId); // 1 = last lesson
        return { q: q, score: Math.random() * (1 + Math.min(age, 6) * 0.3) };
      })
      .sort(function (a, b) { return b.score - a.score; })
      .map(function (x) { return x.q; });
    shuffle(wrong);
    return wrong.concat(rest).slice(0, 2).map(function (q) { return q.id; });
  }

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---------- Quiz question widget ---------- */
  // saved: index chosen before (or undefined). onAnswer(choice, correct)
  function questionWidget(q, saved, onAnswer, label) {
    const box = document.createElement("div");
    box.className = "quiz-q";
    const name = "q-" + q.id + "-" + Math.random().toString(36).slice(2, 7);
    const isPredict = q.type === "predict";
    box.innerHTML =
      '<fieldset><legend><span class="tag">' + esc(label || (isPredict ? "What will this print?" : "Question")) + "</span>" +
      '<div class="md">' + md(q.q) + "</div></legend>" +
      (q.html ? '<div class="console-label">HTML</div><pre class="code-sample html-sample"><code>' + esc(q.html) + "</code></pre>" +
        (q.code ? '<div class="console-label">JavaScript</div>' : "") : "") +
      (q.code ? '<pre class="code-sample"><code>' + esc(q.code) + "</code></pre>" : "") +
      '<div class="options"></div></fieldset><div class="feedback" aria-live="polite"></div>';
    const optsEl = box.querySelector(".options");
    const feedback = box.querySelector(".feedback");
    q.options.forEach(function (opt, i) {
      const lab = document.createElement("label");
      lab.className = "option";
      lab.innerHTML = '<input type="radio" name="' + name + '" value="' + i + '">' +
        (isPredict ? '<pre><code>' + esc(opt) + "</code></pre>" : "<span>" + JSC.md.inline(opt) + "</span>");
      optsEl.appendChild(lab);
    });

    function show(choice) {
      const right = choice === q.answer;
      optsEl.querySelectorAll(".option").forEach(function (lab, i) {
        lab.classList.toggle("right", i === q.answer);
        lab.classList.toggle("wrong", i === choice && !right);
        lab.querySelector("input").checked = i === choice;
        lab.querySelector("input").disabled = true;
      });
      feedback.innerHTML =
        '<span class="verdict ' + (right ? "good" : "bad") + '">' + (right ? "Right!" : "Not quite.") + "</span> " +
        '<div class="md">' + md(q.explain || "") + "</div>" +
        (right ? "" : '<button type="button" class="btn btn-quiet" data-act="retry">Try again</button>');
      const retry = feedback.querySelector('[data-act="retry"]');
      if (retry) retry.addEventListener("click", function () {
        optsEl.querySelectorAll(".option").forEach(function (lab) {
          lab.classList.remove("right", "wrong");
          lab.querySelector("input").disabled = false;
          lab.querySelector("input").checked = false;
        });
        feedback.innerHTML = "";
        optsEl.querySelector("input").focus();
      });
    }

    optsEl.addEventListener("change", function (e) {
      const choice = Number(e.target.value);
      show(choice);
      onAnswer(choice, choice === q.answer);
    });

    if (saved !== undefined && saved !== null) show(saved);
    box.querySelectorAll("pre.code-sample:not(.html-sample)").forEach(JSC.editor.highlight);
    return box;
  }

  function recordAnswer(qid, correct) {
    const missed = JSC.store.state.missed;
    const at = missed.indexOf(qid);
    if (correct && at !== -1) missed.splice(at, 1);
    if (!correct && at === -1) missed.push(qid);
  }

  /* ---------- Hints: nudge, then bigger hint, then solution (only after you try) ---------- */
  function hintsWidget(kind, section, lp, mount) {
    const hints = section.hints || [];
    const box = document.createElement("div");
    box.className = "hints";
    mount.appendChild(box);

    function draw() {
      const runs = lp.runs[kind] || 0;
      const open = lp.hints[kind] || 0; // how many are open (hints + solution)
      const total = hints.length + 1;    // +1 for the solution
      let html = "";
      for (let i = 0; i < open && i < hints.length; i++) {
        html += '<div class="hint"><h4>' + (i === 0 ? "Nudge" : "Bigger hint") + '</h4><div class="md">' + md(hints[i]) + "</div></div>";
      }
      if (open >= total) {
        html += '<div class="hint"><h4>Solution</h4><pre class="code-sample"><code>' + esc(section.solution || section.fix) + "</code></pre>" +
          (section.solutionNote ? '<div class="md">' + md(section.solutionNote) + "</div>" : "") + "</div>";
      } else {
        const nextIsSolution = open >= hints.length;
        const needRuns = nextIsSolution ? 2 : 1;
        const label = nextIsSolution ? "Show the solution" : open === 0 ? "Get a nudge" : "Get a bigger hint";
        const locked = runs < needRuns;
        html += '<div class="btn-row"><button type="button" class="btn btn-quiet" data-act="hint"' + (locked ? " disabled" : "") + ">" + label + "</button>" +
          (locked ? '<span class="hint-lock">' + (runs === 0 ? "Hints open after your first Run. Try it first!" : "The solution opens after you Run one more time.") + "</span>" : "") +
          "</div>";
      }
      box.innerHTML = html;
      box.querySelectorAll("pre.code-sample").forEach(JSC.editor.highlight);
      const btn = box.querySelector('[data-act="hint"]');
      if (btn) btn.addEventListener("click", function () {
        lp.hints[kind] = (lp.hints[kind] || 0) + 1;
        JSC.store.save();
        draw();
        const last = box.querySelectorAll(".hint");
        if (last.length) { last[last.length - 1].setAttribute("tabindex", "-1"); last[last.length - 1].focus(); }
      });
    }
    draw();
    return { redraw: draw };
  }

  /* ---------- Step renderers ---------- */
  function stepWarmup(lesson, lp, body) {
    if (!lp.warmup || !lp.warmup.ids) {
      lp.warmup = { ids: pickWarmup(lesson.id), answers: {} };
      JSC.store.save();
    }
    const ids = lp.warmup.ids.filter(findQuestion);
    if (!ids.length) {
      body.innerHTML = '<div class="md">' + md("First lesson, so no warm-up yet. From the next lesson on, you get **two quick questions** from earlier lessons here. It takes one minute and helps the ideas stick.") + "</div>";
      return;
    }
    body.innerHTML = '<div class="md">' + md("One minute. Two quick questions from earlier lessons.") + "</div>";
    ids.forEach(function (qid, i) {
      const q = findQuestion(qid);
      const label = "From " + q.lessonId + " " + JSC.course.titleOf(q.lessonId);
      body.appendChild(questionWidget(q, lp.warmup.answers[qid], function (choice, correct) {
        lp.warmup.answers[qid] = choice;
        recordAnswer(qid, correct);
        JSC.store.save();
      }, label));
    });
    const again = document.createElement("div");
    again.className = "btn-row";
    again.innerHTML = '<button type="button" class="btn btn-quiet">New warm-up questions</button>';
    again.querySelector("button").addEventListener("click", function () {
      lp.warmup = null;
      JSC.store.save();
      body.innerHTML = "";
      stepWarmup(lesson, lp, body);
    });
    body.appendChild(again);
  }

  function stepIdea(lesson, lp, body) {
    body.innerHTML = '<div class="md">' + md(lesson.idea.text) + "</div>" +
      (lesson.idea.html ? '<div class="console-label">HTML</div><pre class="code-sample html-sample"><code>' + esc(lesson.idea.html) + "</code></pre>" +
        '<div class="console-label">JavaScript</div>' : "") +
      (lesson.idea.example ? '<pre class="code-sample"><code>' + esc(lesson.idea.example) + "</code></pre>" : "") +
      (lesson.idea.after ? '<div class="md">' + md(lesson.idea.after) + "</div>" : "");
  }

  function stepTry(lesson, lp, body) {
    body.innerHTML = '<div class="md">' + md(lesson.tryIt.prompt) + "</div>" + filesPeek(lesson.tryIt.files || lesson.idea.files);
    const original = lesson.tryIt.code || lesson.idea.example;
    JSC.editor.playground({
      mount: body,
      code: lp.drafts.try !== undefined ? lp.drafts.try : original,
      original: original,
      label: "Try it code editor",
      html: lesson.tryIt.html || lesson.idea.html,
      files: lesson.tryIt.files || lesson.idea.files,
      onChange: function (code) { lp.drafts.try = code; JSC.store.save(); }
    });
  }

  // Extra files a lesson's code can import from (JavaScript Unit 7), shown read-only.
  function filesPeek(files) {
    return Object.keys(files || {}).map(function (name) {
      return '<details class="html-peek"><summary>Show ' + esc(name) + "</summary>" +
        '<pre class="code-sample"><code>' + esc(files[name]) + "</code></pre></details>";
    }).join("");
  }

  function challenge(kind, section, lesson, lp, body) {
    const doneFlag = kind === "bug" ? "bugFixed" : "writePassed";
    body.innerHTML = '<div class="md">' + md(kind === "bug" ? section.story : section.task) + "</div>" +
      (section.html ? '<details class="html-peek"><summary>Show the page\'s HTML</summary>' +
        '<pre class="code-sample html-sample"><code>' + esc(section.html) + "</code></pre></details>" : "") +
      filesPeek(section.files);
    const original = kind === "bug" ? section.code : (section.starter || "");
    let hints;
    const pg = JSC.editor.playground({
      mount: body,
      code: lp.drafts[kind] !== undefined ? lp.drafts[kind] : original,
      original: original,
      label: kind === "bug" ? "Find the bug code editor" : "Write it yourself code editor",
      tests: section.tests,
      html: section.html,
      waitMs: section.waitMs,
      speed: section.speed,
      files: section.files,
      showTests: true,
      runLabel: kind === "bug" ? "Run and check" : "Run and check",
      onChange: function (code) { lp.drafts[kind] = code; JSC.store.save(); },
      onRun: function (result) {
        lp.runs[kind] = (lp.runs[kind] || 0) + 1;
        const all = result.results && result.results.length && result.results.every(function (r) { return r.pass; });
        if (all) lp[doneFlag] = true;
        JSC.store.save();
        showBanner(all);
        hints.redraw();
      }
    });
    function showBanner(all) {
      const slot = pg.resultSlot;
      if (all) {
        slot.innerHTML = '<div class="result-banner good">' + (kind === "bug" ? "Bug fixed! All checks pass." : "All checks pass. You wrote that yourself!") + "</div>" +
          '<div class="md">' + md(kind === "bug" ? section.explain : (section.after || "")) + "</div>";
      } else {
        slot.innerHTML = '<div class="result-banner notyet">Not yet. Read the ✖ lines above, change the code, and Run again.</div>';
      }
    }
    if (lp[doneFlag]) {
      pg.resultSlot.innerHTML = '<div class="result-banner good">' + (kind === "bug" ? "You fixed this one before." : "You passed this one before.") + " Run again any time.</div>";
    }
    hints = hintsWidget(kind, section, lp, body);
  }

  function stepQuiz(lesson, lp, body) {
    const qs = questionsOf(lesson.id);
    body.innerHTML = '<div class="md">' + md("Pick an answer. You find out right away. Wrong answers come back later in warm-ups.") + "</div>";
    const score = document.createElement("p");
    score.setAttribute("aria-live", "polite");
    function updateScore() {
      let right = 0, answered = 0;
      qs.forEach(function (q) {
        const a = lp.quiz[q.id];
        if (a !== undefined) { answered++; if (a === q.answer) right++; }
      });
      score.innerHTML = answered === qs.length ? "<strong>Score: " + right + " / " + qs.length + "</strong>" : "";
    }
    qs.forEach(function (q) {
      body.appendChild(questionWidget(q, lp.quiz[q.id], function (choice, correct) {
        lp.quiz[q.id] = choice;
        recordAnswer(q.id, correct);
        JSC.store.save();
        updateScore();
      }));
    });
    body.appendChild(score);
    updateScore();
  }

  function stepKeyIdeas(lesson, lp, body) {
    const done = !!JSC.store.state.completed[lesson.id];
    body.innerHTML = '<ul class="key-ideas">' + lesson.keyIdeas.map(function (k) { return "<li>" + JSC.md.inline(k) + "</li>"; }).join("") + "</ul>" +
      '<p class="unit-meta">These stay here. Come back any time, or see the <a href="#/cheatsheets/' + lesson.id.split(".")[0] + '">Unit ' + lesson.id.split(".")[0] + " cheat sheet</a>.</p>";
    const todo = [];
    if (!lp.bugFixed) todo.push("Find the bug");
    if (!lp.writePassed) todo.push("Write it");
    const qs = questionsOf(lesson.id);
    if (qs.some(function (q) { return lp.quiz[q.id] === undefined; })) todo.push("Quiz");
    if (todo.length && !done) {
      body.innerHTML += '<div class="callout note"><div class="md">' + md("Still open: **" + todo.join(", ") + "**. You can finish the lesson anyway and come back later.") + "</div></div>";
    }
    const row = document.createElement("div");
    row.className = "btn-row";
    row.innerHTML = done
      ? '<span class="badge"><strong>Done</strong> Finished ' + new Date(JSC.store.state.completed[lesson.id]).toLocaleDateString() + "</span>"
      : '<button type="button" class="btn btn-big" data-act="finish">Finish lesson</button>';
    body.appendChild(row);
    const btn = row.querySelector('[data-act="finish"]');
    if (btn) btn.addEventListener("click", function () { JSC.app.finishLesson(lesson.id); });
  }

  const RENDERERS = [
    stepWarmup,
    stepIdea,
    stepTry,
    function (l, lp, b) { challenge("bug", l.bug, l, lp, b); },
    function (l, lp, b) { challenge("write", l.write, l, lp, b); },
    stepQuiz,
    stepKeyIdeas
  ];

  /* ---------- Page ---------- */
  function render(main, lessonId, stepArg) {
    // Only real lesson ids like 1.3 (so an address like #/lesson/__proto__ can't reach
    // built-in object properties).
    const known = /^\d+\.\d+$/.test(lessonId || "") && Object.prototype.hasOwnProperty.call(JSC.course.lessons, lessonId);
    const lesson = known ? JSC.course.lessons[lessonId] : null;
    if (!lesson) {
      main.innerHTML = "<h1>Coming soon</h1><p>Lesson " + esc(lessonId) + " is not built yet.</p><p><a href=\"#/\">Back to the course map</a></p>";
      return;
    }
    const lp = JSC.store.lesson(lessonId);
    let step = stepArg === undefined || stepArg === null || isNaN(stepArg) ? lp.step : Number(stepArg);
    step = Math.max(0, Math.min(STEPS.length - 1, step || 0));
    lp.step = step;
    if (lp.seen.indexOf(step) === -1) lp.seen.push(step);
    JSC.store.state.last = { lesson: lessonId, step: step };
    JSC.store.save();

    const unit = JSC.course.unitOf(lessonId);
    main.innerHTML =
      '<div class="lesson-top"><span class="crumb"><a href="#/">Course map</a> / Unit ' + unit.id + ": " + esc(unit.title) + "</span></div>" +
      "<h1>" + esc(lesson.id + " " + lesson.title) + "</h1>" +
      '<div class="building"><b>What we\'re building:</b> ' + JSC.md.inline(lesson.building) + "</div>" +
      '<nav aria-label="Lesson steps"><ol class="steps">' +
      STEPS.map(function (s, i) {
        return '<li><button type="button" data-step="' + i + '" class="' + (lp.seen.indexOf(i) !== -1 ? "seen" : "") + '"' +
          (i === step ? ' aria-current="step"' : "") + ">" + (i + 1) + ". " + s + "</button></li>";
      }).join("") +
      "</ol></nav>" +
      '<h2 class="step-title" tabindex="-1">' + (step + 1) + ". " + STEPS[step] + "</h2>" +
      '<div class="step-body"></div>' +
      '<div class="step-nav">' +
        (step > 0 ? '<button type="button" class="btn btn-quiet" data-go="' + (step - 1) + '">← Back: ' + STEPS[step - 1] + "</button>" : "<span></span>") +
        (step < STEPS.length - 1 ? '<button type="button" class="btn" data-go="' + (step + 1) + '">Next: ' + STEPS[step + 1] + " →</button>" : "<span></span>") +
      "</div>";

    const body = main.querySelector(".step-body");
    RENDERERS[step](lesson, lp, body);
    body.querySelectorAll("pre.code-sample:not(.html-sample)").forEach(JSC.editor.highlight);

    main.querySelectorAll("[data-step],[data-go]").forEach(function (b) {
      b.addEventListener("click", function () {
        const to = b.dataset.step !== undefined ? b.dataset.step : b.dataset.go;
        location.hash = "#/lesson/" + lessonId + "/" + to;
      });
    });
  }

  JSC.lesson = { render: render, STEPS: STEPS, questionsOf: questionsOf, focusTitle: function (main) {
    const t = main.querySelector(".step-title");
    if (t) t.focus({ preventScroll: false });
  } };
})();
