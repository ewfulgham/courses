/* Sandbox runner.
   Your code runs in a fresh <iframe sandbox="allow-scripts allow-forms"> each time you press Run.
   - No "allow-same-origin", so the code cannot read or change the course page,
     its saved progress, or cookies.
   - "allow-forms" lets forms fire their submit event (Lesson 4.7). Without it the
     browser blocks submission before your handler ever runs.
   - The iframe sends console output, errors and test results back with postMessage.
   - Loops get a guard, so an infinite loop stops after about 1.5 seconds
     instead of freezing the course.
   - Three stand-ins make later units work inside the locked iframe (Units 5 to 9):
       localStorage  a small copy of the real API. The real one is blocked in a sandbox.
                     The course page keeps what your code saved and hands it to the next
                     Run, so "Run again" acts like reloading the page.
       fetch         answers from a fixed list of addresses at https://hq.example.test.
                     Nothing is sent over the network.
       files         a lesson can come with extra files (opts.files). They are real ES
                     modules: your code can import from "./name.js".
   - Timers are counted. A run with no checks ends when no timer is waiting any more
     (4 seconds at most). opts.speed makes time run faster, for checks and the self-test.
*/
window.JSC = window.JSC || {};

(function () {
  /* ---------- Loop guard: adds __jscLoopGuard(); at the start of every loop body (or, with no { } body, to the loop's condition) ---------- */
  function instrumentLoops(code) {
    let out = "";
    let i = 0;
    const n = code.length;

    function skipString(start) {
      const q = code[start];
      let j = start + 1;
      while (j < n) {
        if (code[j] === "\\") { j += 2; continue; }
        if (code[j] === q) return j + 1;
        if (q !== "`" && code[j] === "\n") return j; // unterminated string: stop at line end
        j++;
      }
      return n;
    }

    function skipComment(start) {
      if (code[start + 1] === "/") {
        const end = code.indexOf("\n", start);
        return end === -1 ? n : end;
      }
      const end = code.indexOf("*/", start + 2);
      return end === -1 ? n : end + 2;
    }

    function isCommentStart(j) {
      return code[j] === "/" && (code[j + 1] === "/" || code[j + 1] === "*");
    }

    // From an opening "(" return the index just after its matching ")".
    // while (cond)  becomes  while (__jscLoopGuard(), (cond))
    // for (a; b; c) becomes  for (a; __jscLoopGuard(), (b); c)   (an empty b means true)
    // for...of and for...in are left alone: they always end.
    function guardHeader(word, open, close) {
      const inner = code.slice(open + 1, close - 1);
      if (word === "while") return "(__jscLoopGuard(), (" + inner + "))";
      const semis = [];
      let depth = 0;
      let j = open + 1;
      while (j < close - 1) {
        const c = code[j];
        if (c === '"' || c === "'" || c === "`") { j = skipString(j); continue; }
        if (isCommentStart(j)) { j = skipComment(j); continue; }
        if (c === "(" || c === "[" || c === "{") depth++;
        else if (c === ")" || c === "]" || c === "}") depth--;
        else if (c === ";" && depth === 0) semis.push(j);
        j++;
      }
      if (semis.length !== 2) return null;
      const init = code.slice(open + 1, semis[0]);
      const test = code.slice(semis[0] + 1, semis[1]);
      const update = code.slice(semis[1] + 1, close - 1);
      return "(" + init + "; __jscLoopGuard(), (" + (test.trim() || "true") + ");" + update + ")";
    }

    function skipParens(start) {
      let depth = 0;
      let j = start;
      while (j < n) {
        const c = code[j];
        if (c === '"' || c === "'" || c === "`") { j = skipString(j); continue; }
        if (isCommentStart(j)) { j = skipComment(j); continue; }
        if (c === "(") depth++;
        if (c === ")") { depth--; if (depth === 0) return j + 1; }
        j++;
      }
      return n;
    }

    function skipSpace(j) {
      while (j < n) {
        if (/\s/.test(code[j])) { j++; continue; }
        if (isCommentStart(j)) { j = skipComment(j); continue; }
        break;
      }
      return j;
    }

    while (i < n) {
      const c = code[i];
      if (c === '"' || c === "'" || c === "`") {
        const end = skipString(i);
        out += code.slice(i, end);
        i = end;
        continue;
      }
      if (isCommentStart(i)) {
        const end = skipComment(i);
        out += code.slice(i, end);
        i = end;
        continue;
      }
      if (/[A-Za-z_$]/.test(c)) {
        let j = i;
        while (j < n && /[\w$]/.test(code[j])) j++;
        const word = code.slice(i, j);
        const prev = out.replace(/\s+$/, "").slice(-1);
        if ((word === "for" || word === "while" || word === "do") && prev !== ".") {
          let k = skipSpace(j);
          if (word !== "do") {
            if (code[k] !== "(") { out += code.slice(i, k); i = k; continue; }
            const open = k;
            k = skipParens(k);
            const close = k; // just after ")"
            k = skipSpace(k);
            // No { } body, e.g. while (true) x++;  or  for (;;);  or the while of do...while:
            // put the guard in the loop's condition instead, since the body has no start to mark.
            if (code[k] !== "{") {
              const guarded = guardHeader(word, open, close);
              if (guarded !== null) {
                out += code.slice(i, open) + guarded;
                i = close;
                continue;
              }
            }
          }
          if (code[k] === "{") {
            out += code.slice(i, k + 1) + "__jscLoopGuard();";
            i = k + 1;
          } else {
            out += code.slice(i, k);
            i = k;
          }
          continue;
        }
        out += word;
        i = j;
        continue;
      }
      out += c;
      i++;
    }
    return out;
  }

  /* ---------- Code that runs inside the iframe, before your code ---------- */
  // Kept as a real function so it is easy to read; it is turned into text with toString().
  function sandboxBoot(RUN_ID, SOURCE, INSTRUMENTED, TESTS, WAIT_MS, EXTRA) {
    EXTRA = EXTRA || {};
    const realConsole = {};
    const entries = [];
    const errors = [];
    let captureBuf = null; // when set, console output goes here instead (used by runWith)

    function send(msg) {
      msg.__jsc = true;
      msg.runId = RUN_ID;
      parent.postMessage(msg, "*");
    }

    function fmt(v, top, depth, seen) {
      depth = depth || 0;
      seen = seen || [];
      if (typeof v === "string") return top ? v : "'" + v + "'";
      if (typeof v === "number") return Object.is(v, -0) ? "-0" : String(v);
      if (typeof v === "bigint") return v + "n";
      if (v === undefined) return "undefined";
      if (v === null) return "null";
      if (typeof v === "boolean" || typeof v === "symbol") return String(v);
      if (typeof v === "function") return "ƒ " + (v.name || "anonymous") + "()";
      if (seen.indexOf(v) !== -1) return "[Circular]";
      if (v instanceof Error) return v.name + ": " + v.message;
      if (v instanceof Date) return isNaN(v) ? "Invalid Date" : v.toString();
      if (typeof Element !== "undefined" && v instanceof Element) {
        const html = v.outerHTML;
        return html.length > 120 ? html.slice(0, 117) + "..." : html;
      }
      if (depth > 3) return Array.isArray(v) ? "[Array]" : "{...}";
      const next = seen.concat([v]);
      if (Array.isArray(v)) {
        return "[" + v.map(function (x) { return fmt(x, false, depth + 1, next); }).join(", ") + "]";
      }
      if (v instanceof Map) {
        const parts = [];
        v.forEach(function (val, key) { parts.push(fmt(key, false, depth + 1, next) + " => " + fmt(val, false, depth + 1, next)); });
        return "Map(" + v.size + ") {" + parts.join(", ") + "}";
      }
      if (v instanceof Set) {
        const parts = [];
        v.forEach(function (val) { parts.push(fmt(val, false, depth + 1, next)); });
        return "Set(" + v.size + ") {" + parts.join(", ") + "}";
      }
      if (typeof Promise !== "undefined" && v instanceof Promise) return "Promise {<pending>}";
      const keys = Object.keys(v);
      const name = v.constructor && v.constructor !== Object && v.constructor.name ? v.constructor.name + " " : "";
      return name + "{" + keys.map(function (k) {
        const safeKey = /^[A-Za-z_$][\w$]*$/.test(k) ? k : "'" + k + "'";
        return safeKey + ": " + fmt(v[k], false, depth + 1, next);
      }).join(", ") + "}";
    }

    ["log", "info", "warn", "error"].forEach(function (type) {
      realConsole[type] = console[type];
      console[type] = function () {
        const args = Array.prototype.slice.call(arguments);
        const text = args.map(function (a) { return fmt(a, true); }).join(" ");
        if (captureBuf) { captureBuf.push({ type: type, text: text }); return; }
        entries.push({ type: type, text: text });
        send({ kind: "console", type: type, text: text });
        realConsole[type].apply(console, args);
      };
    });
    console.table = console.log;

    function reportError(err, line) {
      const name = err && err.name ? err.name : "Error";
      const message = err && err.message !== undefined ? err.message : String(err);
      const info = { name: name, message: message, line: line || null };
      errors.push(info);
      entries.push({ type: "error", text: "Uncaught " + name + ": " + message });
      send({ kind: "error", name: name, message: message, line: info.line });
    }

    window.addEventListener("error", function (e) {
      const offset = window.__jscOffset || 0;
      const line = e.lineno && e.lineno > offset ? e.lineno - offset : null;
      reportError(e.error || { name: "Error", message: e.message }, line);
      e.preventDefault();
    });
    // A module that can't be loaded (a wrong file name in an import line) fires "error"
    // on the script element, not on window. Report it like the browser's console would.
    window.addEventListener("error", function (e) {
      if (!e.target || e.target.tagName !== "SCRIPT") return;
      const known = EXTRA.fileNames || [];
      const asked = (SOURCE.match(/(?:from|import)\s*["'][^"']+["']/g) || []).map(function (s) { return s.replace(/^.*?["']|["']$/g, ""); });
      const missing = asked.filter(function (s) { return known.indexOf(s.replace(/^\.\//, "")) === -1; });
      reportError({ name: "Error", message: missing.length
        ? "Failed to load " + missing[0] + " (404 Not Found). No file has that name."
        : "A module failed to load." }, null);
    }, true);
    window.addEventListener("unhandledrejection", function (e) {
      const r = e.reason;
      reportError(r instanceof Error ? r : { name: "Error", message: "Unhandled promise rejection: " + fmt(r, true) }, null);
      e.preventDefault();
    });

    /* ----- Timers: counted, so a run can wait for them. SPEED > 1 makes time run faster. ----- */
    const SPEED = EXTRA.speed > 1 ? EXTRA.speed : 1;
    const RealDate = Date;
    const RealURL = URL;   // lesson code may declare its own `URL`
    const realSetTimeout = window.setTimeout.bind(window);
    const realSetInterval = window.setInterval.bind(window);
    const realClearTimeout = window.clearTimeout.bind(window);
    const realClearInterval = window.clearInterval.bind(window);
    const waitingTimers = new Set();
    const liveIntervals = new Set();

    window.setTimeout = function (fn, ms) {
      const args = Array.prototype.slice.call(arguments, 2);
      const id = realSetTimeout(function () {
        waitingTimers.delete(id);
        if (typeof fn === "function") fn.apply(null, args);
      }, (Number(ms) || 0) / SPEED);
      waitingTimers.add(id);
      return id;
    };
    window.setInterval = function (fn, ms) {
      const args = Array.prototype.slice.call(arguments, 2);
      const id = realSetInterval(function () {
        if (typeof fn === "function") fn.apply(null, args);
      }, (Number(ms) || 0) / SPEED);
      liveIntervals.add(id);
      return id;
    };
    window.clearTimeout = window.clearInterval = function (id) {
      waitingTimers.delete(id);
      liveIntervals.delete(id);
      realClearTimeout(id);
      realClearInterval(id);
    };

    if (SPEED > 1) {
      // Keep the clock in step with the faster timers, so countdown math still adds up.
      const t0 = RealDate.now();
      const fastNow = function () { return Math.round(t0 + (RealDate.now() - t0) * SPEED); };
      window.Date = class extends RealDate {
        constructor() {
          if (arguments.length === 0) super(fastNow());
          else super(...arguments);
        }
        static now() { return fastNow(); }
      };
    }

    // Resolves when no timer is waiting any more, or after 4 real seconds.
    function quiet() {
      return new Promise(function (resolve) {
        const started = RealDate.now();
        (function poll() {
          const idle = waitingTimers.size === 0 && liveIntervals.size === 0;
          if (idle || RealDate.now() - started > 4000) { realSetTimeout(resolve, 0); return; }
          realSetTimeout(poll, 15);
        })();
      });
    }

    /* ----- Stand-in for localStorage (the real one is blocked in a sandboxed iframe) ----- */
    const stored = Object.assign({}, EXTRA.storage || {});
    function storageChanged() { send({ kind: "storage", data: Object.assign({}, stored) }); }
    const fakeStorage = {
      getItem: function (key) { key = String(key); return Object.prototype.hasOwnProperty.call(stored, key) ? stored[key] : null; },
      setItem: function (key, value) { stored[String(key)] = String(value); storageChanged(); },
      removeItem: function (key) { delete stored[String(key)]; storageChanged(); },
      clear: function () { Object.keys(stored).forEach(function (k) { delete stored[k]; }); storageChanged(); },
      key: function (i) { const k = Object.keys(stored)[i]; return k === undefined ? null : k; },
      get length() { return Object.keys(stored).length; }
    };
    try {
      Object.defineProperty(window, "localStorage", { value: fakeStorage, configurable: true });
    } catch (e) { /* leave the browser's own in place */ }

    /* ----- Stand-in for fetch: fixed answers, no network ----- */
    const API_HOST = "hq.example.test";
    const STATUS_TEXT = { 200: "OK", 201: "Created", 400: "Bad Request", 404: "Not Found", 500: "Internal Server Error" };
    const WEATHER = {
      today: { day: "today", tempF: 41, summary: "cloudy", rainChance: 20 },
      tomorrow: { day: "tomorrow", tempF: 36, summary: "snow", rainChance: 80 }
    };
    function makeResponse(status, body, url) {
      const isText = typeof body === "string";
      const text = isText ? body : JSON.stringify(body);
      let used = false;
      function take() {
        if (used) return Promise.reject(new TypeError("Failed to read the response: body stream already read"));
        used = true;
        return Promise.resolve(text);
      }
      return {
        ok: status >= 200 && status < 300,
        status: status,
        statusText: STATUS_TEXT[status] || "",
        url: url,
        headers: { get: function (name) { return String(name).toLowerCase() === "content-type" ? (isText ? "text/html" : "application/json") : null; } },
        text: take,
        json: function () { return take().then(function (t) { return JSON.parse(t); }); }
      };
    }
    function answerFor(url, options) {
      const method = String(options.method || "GET").toUpperCase();
      const path = url.pathname;
      const full = url.href;
      if (path === "/api/weather") {
        const day = url.searchParams.get("day") || "today";
        return WEATHER[day] ? makeResponse(200, WEATHER[day], full) : makeResponse(400, { error: "Unknown day: " + day }, full);
      }
      if (path === "/api/slow") return makeResponse(200, WEATHER.today, full);
      if (path === "/api/menu") return makeResponse(200, { dinner: "tacos", cook: "Nick" }, full);
      if (path === "/api/groceries" && method === "GET") {
        return makeResponse(200, [{ name: "milk", qty: 1 }, { name: "eggs", qty: 12 }], full);
      }
      if (path === "/api/groceries" && method === "POST") {
        let item;
        try { item = JSON.parse(options.body); } catch (e) { return makeResponse(400, { error: "Body is not JSON" }, full); }
        if (!item || !item.name) return makeResponse(400, { error: "Missing name" }, full);
        return makeResponse(201, { saved: true, item: item }, full);
      }
      if (path === "/api/broken") return makeResponse(500, "<h1>Internal Server Error</h1>", full);
      return makeResponse(404, { error: "Not found" }, full);
    }
    window.fetch = function (input, options) {
      options = options || {};
      const call = { url: String(input), method: String(options.method || "GET").toUpperCase(), headers: options.headers || {}, body: options.body };
      window.fetch.calls.push(call);
      return new Promise(function (resolve, reject) {
        let url;
        try { url = new RealURL(String(input), "https://" + API_HOST); } catch (e) { reject(new TypeError("Failed to fetch")); return; }
        if (url.hostname !== API_HOST) {
          // Any other host acts like a server that can't be reached.
          window.setTimeout(function () { reject(new TypeError("Failed to fetch")); }, 50);
          return;
        }
        window.setTimeout(function () { resolve(answerFor(url, options)); }, url.pathname === "/api/slow" ? 3000 : 100);
      });
    };
    window.fetch.calls = [];

    // Infinite-loop protection. Resets at the end of every task.
    let loopStart = 0;
    let lastGuard = 0;
    window.__jscLoopGuard = function () {
      const now = RealDate.now();
      if (!loopStart) {
        loopStart = now;
        realSetTimeout(function () { loopStart = 0; }, 0);
      } else if (now - lastGuard > 400) {
        // A long gap between two rounds is a pause at a breakpoint (Lesson 8.3), not a
        // runaway loop: a runaway loop comes back here many times a millisecond.
        loopStart += now - lastGuard;
      }
      lastGuard = now;
      if (now - loopStart > 1500) {
        throw new RangeError("Loop stopped: it ran for over 1.5 seconds. Is it an infinite loop?");
      }
    };

    // Re-run your code with some variables set to other values. Used by tests.
    function runWith(vars) {
      let code = INSTRUMENTED;
      Object.keys(vars || {}).forEach(function (name) {
        const re = new RegExp("((?:let|const|var)\\s+" + name + "\\s*=\\s*)[^;\\n]+");
        code = code.replace(re, function (_, head) { return head + JSON.stringify(vars[name]); });
      });
      return runCode(code);
    }

    // Re-run your code after an edit, e.g. runEdited(c => c.replace("qty: 6", "qty: 10")).
    // For data that spans several lines, where runWith can't reach.
    function runEdited(edit) {
      return runCode(edit(INSTRUMENTED));
    }

    // Everything printed so far (not errors). For checks that wait and then look again;
    // `logs` is only what was printed before the checks started.
    function logsNow() {
      return entries.filter(function (e) { return e.type !== "error" || !/^Uncaught /.test(e.text); })
        .map(function (e) { return e.text; });
    }

    // "Reload the page": put the HTML back as it started and run your code again.
    // What your code saved in localStorage is still there, as after a real reload.
    // Timers of the first run are stopped.
    function reload() {
      // A real reload ends every timer of the old page.
      waitingTimers.forEach(function (id) { realClearTimeout(id); });
      liveIntervals.forEach(function (id) { realClearInterval(id); });
      waitingTimers.clear();
      liveIntervals.clear();
      document.body.innerHTML = EXTRA.html || "";
      return runCode(INSTRUMENTED);
    }

    function runCode(code) {
      const out = [];
      const before = captureBuf;
      captureBuf = out;
      let error = null;
      try {
        new Function(code)();
      } catch (err) {
        error = { name: err.name, message: err.message };
      }
      captureBuf = before;
      return {
        logs: out.map(function (e) { return e.text; }),
        entries: out,
        error: error
      };
    }

    // Call your function and collect what it prints. Used by tests.
    // Returns { value, logs, error }.
    function captureLogs(fn) {
      const out = [];
      const before = captureBuf;
      captureBuf = out;
      let value, error = null;
      try {
        value = fn();
      } catch (err) {
        error = { name: err.name, message: err.message };
      }
      captureBuf = before;
      return { value: value, logs: out.map(function (e) { return e.text; }), error: error };
    }

    // Run an action that fires event handlers (like el.click()) and report any error
    // a handler threw. Handler errors don't reach the caller, so this listens for them.
    // Returns the error ({ name, message }) or null.
    function tryEvent(fn) {
      let caught = null;
      function onError(e) {
        caught = { name: e.error ? e.error.name : "Error", message: e.error ? e.error.message : e.message };
      }
      window.addEventListener("error", onError);
      try {
        fn();
      } catch (err) {
        caught = { name: err.name, message: err.message };
      }
      window.removeEventListener("error", onError);
      return caught;
    }

    // Submit a form the way pressing Enter would. Reports whether your handler called
    // preventDefault(), then stops the real page reload so the tests can keep going.
    // Returns { prevented, error }.
    function submitForm(form) {
      let prevented = false;
      function last(e) {
        prevented = e.defaultPrevented;
        e.preventDefault();
      }
      window.addEventListener("submit", last);
      const error = tryEvent(function () { form.requestSubmit(); });
      window.removeEventListener("submit", last);
      return { prevented: prevented, error: error };
    }

    window.__jscRunTests = async function () {
      if (!TESTS || !TESTS.length) {
        // A live preview reports right away and keeps running. A hidden run waits for its timers.
        if (!EXTRA.live) await quiet();
        send({ kind: "done" });
        return;
      }
      if (WAIT_MS) await new Promise(function (r) { realSetTimeout(r, WAIT_MS); });
      const logs = entries.filter(function (e) { return e.type !== "error" || !/^Uncaught /.test(e.text); })
        .map(function (e) { return e.text; });
      const results = [];
      for (const t of TESTS) {
        let pass = false;
        let why = "";
        try {
          const fn = new Function("logs", "entries", "errors", "src", "runWith", "runEdited", "captureLogs", "tryEvent", "submitForm", "fmt", "reload", "logsNow",
            "return (async function () {\n" + t.check + "\n})();");
          const r = await fn(logs, entries.slice(), errors.slice(), SOURCE, runWith, runEdited, captureLogs, tryEvent, submitForm, fmt, reload, logsNow);
          pass = r === true;
          if (!pass) why = typeof r === "string" ? r : "";
        } catch (err) {
          why = err.name + ": " + err.message;
        }
        results.push({ name: t.name, pass: pass, why: why });
      }
      send({ kind: "tests", results: results });
      send({ kind: "done" });
    };
  }

  /* ---------- Build the iframe document ---------- */
  function escapeForScript(text) {
    return text.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--");
  }

  function jsonForScript(value) {
    return JSON.stringify(value).replace(/</g, "\\u003c");
  }

  const BASE_STYLE =
    "body{margin:0;padding:12px 16px;background:#18191a;color:#f1efe6;" +
    "font:18px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}" +
    "h1,h2,h3{font-family:'Cabin Sketch','Comic Sans MS',cursive;color:#f6f4ea}" +
    "button{font:inherit}";

  // Shared chalkboard styles for page previews (Unit 4 on), so lessons look like HQ.
  const HQ_STYLE =
    "h1{font-size:2rem;margin:.2em 0}h2{font-size:1.5rem;margin:.6em 0 .3em}p{margin:.4em 0}" +
    ".list{list-style:none;padding:0;margin:.4em 0}" +
    ".list li{font-size:20px;padding:6px 10px;border-bottom:1px dashed rgba(241,239,230,.25);display:flex;gap:10px;align-items:center}" +
    ".done{text-decoration:line-through;opacity:.55}" +
    "button{background:transparent;color:#f1efe6;border:2px solid rgba(241,239,230,.6);border-radius:999px;padding:3px 12px;cursor:pointer}" +
    "button:hover{background:rgba(255,255,255,.08)}button:focus-visible,input:focus-visible{outline:3px solid #f4d35e;outline-offset:2px}" +
    "input{font:inherit;padding:4px 8px;border-radius:8px;border:2px solid rgba(241,239,230,.5);background:#0f1011;color:#f1efe6}" +
    "label{margin-right:6px}.msg{color:#f4d35e;min-height:1.5em}" +
    ".beth{color:#e8675e}.nick{color:#6aa8ea}.zoe{color:#f290cf}.evan{color:#7acb7b}.yoshi{color:#b98a58}";

  function fontFace() {
    return window.JSC && JSC.chalkFont
      ? "@font-face{font-family:'Cabin Sketch';src:url(" + JSC.chalkFont + ") format('woff2');font-weight:700}"
      : "";
  }

  let counter = 0;

  // The run frame may not talk to the outside world: no requests of any kind (fetch is
  // the course's stand-in, but XMLHttpRequest, WebSocket, sendBeacon, images, fonts and
  // form posts would otherwise reach the real network). Scripts may be inline, built
  // with new Function (the checks), or data: URLs (the module files).
  // Not covered: code that sends the whole frame to another address (location = ...).
  const CSP_META = "<meta http-equiv=\"Content-Security-Policy\" content=\"" +
    "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' data:; style-src 'unsafe-inline'; " +
    "font-src data:; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'\">";

  function buildDoc(opts, runId) {
    const source = opts.code || "";
    const instrumented = instrumentLoops(source);
    const tests = (opts.tests || []).map(function (t) { return { name: t.name, check: t.check }; });
    const boot =
      "(" + sandboxBoot.toString() + ")(" +
      jsonForScript(runId) + "," + jsonForScript(source) + "," + jsonForScript(instrumented) + "," +
      jsonForScript(tests) + "," + Number(opts.waitMs || 0) + "," +
      jsonForScript({ speed: Number(opts.speed || 1), storage: opts.storage || null, html: opts.html || "", live: !!opts.mount, fileNames: Object.keys(opts.files || {}) }) + ");";

    // Extra files (Unit 7) are real ES modules. An import map points "./name.js" at each one.
    const files = opts.files || null;
    const scriptTag = files ? "<script type=\"module\">" : "<script>";

    // The line offset is set in the boot script (not your script), so it is known
    // even when your code has a SyntaxError and never runs.
    const prefix =
      "<!DOCTYPE html><html><head><meta charset=\"utf-8\">" + CSP_META + "<style>" + BASE_STYLE +
      (opts.html ? fontFace() + HQ_STYLE : "") + (opts.css || "") + "</style>\n" +
      (files ? "<script type=\"importmap\">" + jsonForScript({ imports: moduleUrls(files) }) + "<\/script>" : "") +
      "<script>window.__jscOffset=__OFFSET__;" + escapeForScript(boot) + "<\/script>\n" +
      "</head><body>\n" + (opts.html || "") + "\n" +
      scriptTag + "\n";
    const offset = prefix.split("\n").length - 1; // your line 1 comes right after this
    return prefix.replace("__OFFSET__", String(offset)) + escapeForScript(instrumented) +
      "\n<\/script>\n" + scriptTag + "window.__jscRunTests();<\/script>\n</body></html>";
  }

  // { "./name.js": "data:text/javascript,..." } for every extra file. A file can import
  // from files listed before it: those import lines are pointed at the data URLs too,
  // because "./x.js" can't be resolved from inside a data URL.
  function moduleUrls(files) {
    const urls = {};
    Object.keys(files).forEach(function (name) {
      const code = files[name].replace(/(from\s*|import\s*)(["'])\.\/([\w.-]+)\2/g, function (all, head, quote, other) {
        return urls["./" + other] ? head + quote + urls["./" + other] + quote : all;
      });
      urls["./" + name] = "data:text/javascript;charset=utf-8," + encodeURIComponent(code);
    });
    return urls;
  }

  /* ---------- Run code ---------- */
  const listeners = {};

  window.addEventListener("message", function (e) {
    const d = e.data;
    if (!d || d.__jsc !== true || !listeners[d.runId]) return;
    listeners[d.runId](d, e);
  });

  /**
   * Run code in a fresh sandbox.
   * opts: { code, html, css, tests, waitMs, timeoutMs, mount (element for a visible preview),
   *         speed (time runs this many times faster), storage (what localStorage starts with),
   *         files ({ "name.js": code } your code can import from), onConsole(entry), onError(err) }
   * Returns a Promise of { entries, errors, results, timedOut, storage }.
   */
  function run(opts) {
    const runId = "run" + (++counter) + "-" + Date.now();
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts allow-forms");
    frame.setAttribute("title", opts.html ? "Result of your code" : "Code runner (hidden)");
    if (opts.mount) {
      frame.className = "preview-frame";
      opts.mount.innerHTML = "";
      opts.mount.appendChild(frame);
    } else {
      frame.className = "sandbox-hidden";
      frame.setAttribute("aria-hidden", "true");
      frame.tabIndex = -1;
      document.body.appendChild(frame);
    }

    const result = { entries: [], errors: [], results: null, timedOut: false, storage: null };

    const promise = new Promise(function (resolve) {
      let finished = false;
      function finish() {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        // Keep visible previews alive (timers, clicks). Remove hidden runners.
        if (!opts.mount) setTimeout(function () { delete listeners[runId]; frame.remove(); }, 50);
        resolve(result);
      }
      const timer = setTimeout(function () { result.timedOut = true; finish(); }, opts.timeoutMs || 5000);

      listeners[runId] = function (d, e) {
        if (e.source !== frame.contentWindow) return;
        if (d.kind === "console") {
          const entry = { type: d.type, text: d.text };
          result.entries.push(entry);
          opts.onConsole && opts.onConsole(entry);
        } else if (d.kind === "error") {
          const err = { name: d.name, message: d.message, line: d.line };
          result.errors.push(err);
          result.entries.push({ type: "error", text: "Uncaught " + d.name + ": " + d.message, line: d.line });
          opts.onError && opts.onError(err);
        } else if (d.kind === "storage") {
          result.storage = d.data;
          opts.onStorage && opts.onStorage(d.data);
        } else if (d.kind === "tests") {
          result.results = d.results;
        } else if (d.kind === "done") {
          finish();
        }
      };
    });

    frame.srcdoc = buildDoc(opts, runId);
    return { promise: promise, frame: frame, stop: function () { delete listeners[runId]; frame.remove(); } };
  }

  JSC.sandbox = { run: run, instrumentLoops: instrumentLoops, buildDoc: buildDoc };
})();
