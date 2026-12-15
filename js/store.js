/* Progress storage. Each course has its own localStorage key (storageKey in js/registry.js),
   so courses never share progress. Everything for one course lives in that key as JSON.
   Shape:
   {
     version: 1,
     last: { lesson: "1.3", step: 4 },          // where you left off
     completed: { "1.1": "2026-12-09T..." },     // finished lessons
     badges: { "1": "2026-12-09T..." },          // finished units
     missed: ["1.2-q3"],                         // quiz questions you got wrong (warm-up favors these)
     lessons: {
       "1.3": {
         step: 4, seen: [0,1,2],
         drafts: { try: "...", bug: "...", write: "..." },
         runs: { bug: 2, write: 1 },
         hints: { bug: 1, write: 2 },            // how many hints are open
         bugFixed: true, writePassed: false,
         quiz: { "1.3-q1": 2 },                  // chosen option per question
         warmup: { ids: ["1.1-q2", "1.2-q1"], answers: { "1.1-q2": 0 } }
       }
     }
   }
*/
window.JSC = window.JSC || {};

(function () {
  const KEY = JSC.config.storageKey;

  function fresh() {
    return { version: 1, last: null, completed: {}, badges: {}, missed: [], lessons: {} };
  }

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return fresh();
      return normalize(JSON.parse(raw));
    } catch (err) {
      console.warn("Could not read saved progress, starting fresh:", err);
      return fresh();
    }
  }

  // Fill in anything missing, so older or hand-edited files still work.
  // Everything here may come from an imported file, so each value is checked for the
  // shape the app expects, and anything else is dropped. Values end up inside the page,
  // so a doctored file must not be able to smuggle HTML in.
  const LESSON_ID = /^\d+\.\d+$/;
  const STEP_COUNT = 7;
  function isObj(v) { return !!v && typeof v === "object" && !Array.isArray(v); }
  function isStep(v) { return Number.isInteger(v) && v >= 0 && v < STEP_COUNT; }
  function isCount(v) { return Number.isInteger(v) && v >= 0; }
  // Copy the entries of an object whose key and value both pass a test.
  function pick(obj, keyOk, valueOk) {
    const out = {};
    if (!isObj(obj)) return out;
    Object.keys(obj).forEach(function (k) {
      if (keyOk(k) && valueOk(obj[k])) out[k] = obj[k];
    });
    return out;
  }
  function anyKey() { return true; }
  function isText(v) { return typeof v === "string"; }
  function isDate(v) { return typeof v === "string" && !isNaN(Date.parse(v)); }

  function cleanLesson(l) {
    if (!isObj(l)) return null;
    const out = {
      step: isStep(l.step) ? l.step : 0,
      seen: Array.isArray(l.seen) ? l.seen.filter(isStep) : [0],
      drafts: pick(l.drafts, anyKey, isText),
      runs: pick(l.runs, anyKey, isCount),
      hints: pick(l.hints, anyKey, isCount),
      quiz: pick(l.quiz, anyKey, isCount),
      bugFixed: l.bugFixed === true,
      writePassed: l.writePassed === true
    };
    if (isObj(l.warmup) && Array.isArray(l.warmup.ids)) {
      out.warmup = { ids: l.warmup.ids.filter(isText), answers: pick(l.warmup.answers, anyKey, isCount) };
    }
    return out;
  }

  function normalize(data) {
    const base = fresh();
    if (!data || typeof data !== "object") return base;
    const lessons = {};
    if (isObj(data.lessons)) {
      Object.keys(data.lessons).forEach(function (id) {
        const l = LESSON_ID.test(id) ? cleanLesson(data.lessons[id]) : null;
        if (l) lessons[id] = l;
      });
    }
    const last = data.last;
    return {
      version: 1,
      last: isObj(last) && typeof last.lesson === "string" && LESSON_ID.test(last.lesson) && isStep(last.step)
        ? { lesson: last.lesson, step: last.step } : null,
      completed: pick(data.completed, function (k) { return LESSON_ID.test(k); }, isDate),
      badges: pick(data.badges, function (k) { return /^\d+$/.test(k); }, isDate),
      missed: Array.isArray(data.missed) ? data.missed.filter(isText) : [],
      lessons: lessons
    };
  }

  // Called after every save (js/sync.js uses this to send changes to your account).
  const saveListeners = [];
  function onSave(fn) { saveListeners.push(fn); }

  let saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 250);
  }
  function saveNow() {
    clearTimeout(saveTimer);
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (err) {
      console.error("Could not save progress:", err);
      JSC.toast && JSC.toast("Could not save progress. Use Export as a backup.");
    }
    saveListeners.forEach(function (fn) {
      try { fn(); } catch (err) { console.error("Save listener failed:", err); }
    });
  }
  // Save when leaving the page. iPhone Safari and Home Screen apps often skip
  // beforeunload, so also save on pagehide and when the page goes to the background.
  window.addEventListener("beforeunload", saveNow);
  window.addEventListener("pagehide", saveNow);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") saveNow();
  });

  function lesson(id) {
    if (!state.lessons[id]) {
      state.lessons[id] = { step: 0, seen: [0], drafts: {}, runs: {}, hints: {}, quiz: {}, bugFixed: false, writePassed: false };
    }
    const l = state.lessons[id];
    l.drafts = l.drafts || {}; l.runs = l.runs || {}; l.hints = l.hints || {}; l.quiz = l.quiz || {}; l.seen = l.seen || [0];
    return l;
  }

  function exportJson() {
    saveNow();
    return JSON.stringify(Object.assign({ course: JSC.config.id, exportedAt: new Date().toISOString() }, state), null, 2);
  }

  function importJson(text) {
    const data = JSON.parse(text); // throws on bad JSON; the caller shows the message
    if (!data || data.version !== 1 || typeof data.lessons !== "object") {
      throw new Error("This file does not look like a course progress export.");
    }
    // Exports made by this app name their course. Older exports don't, and are accepted.
    if (data.course && data.course !== JSC.config.id) {
      throw new Error("This file is progress for the \"" + data.course + "\" course. Open that course and import it there.");
    }
    state = normalize(data);
    saveNow();
  }

  function reset() {
    state = fresh();
    saveNow();
  }

  JSC.store = {
    get state() { return state; },
    lesson: lesson,
    save: save,
    saveNow: saveNow,
    exportJson: exportJson,
    importJson: importJson,
    reset: reset,
    onSave: onSave,
    // For js/sync.js: the same checks an imported file goes through.
    cleanLesson: cleanLesson,
    normalize: normalize
  };
})();
