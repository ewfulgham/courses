/* Python runner.
   Your code runs in Pyodide (real CPython, compiled to WebAssembly) inside a Web Worker.
   See py-worker.js (the worker) and harness.py (the Python side), next to this file.
   - The worker has no access to the course page or its saved progress.
   - Python (about 13.5 MB) starts loading when the first code editor appears (warm()),
     or at the first Run, not on pages without code such as the map or glossary.
   - Runs go one at a time through the same worker.
   - If a run takes over 5 seconds, or you press Stop, the worker is terminated and a
     fresh one starts. That is the only sure way to end an infinite loop.
   - Workers and .wasm files don't load from file://, so the course must be served
     (see README). A banner says so when you open index.html from disk.
*/
window.JSC = window.JSC || {};

(function () {
  const fromDisk = location.protocol === "file:";
  const SERVE_HELP = "Python can't start when the course is opened from disk. In a terminal, run: " +
    "cd ~/Projects/courses && python3 -m http.server 8780   then open http://localhost:8780";

  let worker = null;
  let ready = null;     // Promise: resolves when Pyodide has loaded in the current worker
  let isReady = false;
  let active = null;    // the job that is running now
  let queue = Promise.resolve();
  let counter = 0;

  function spawn() {
    isReady = false;
    if (fromDisk) {
      ready = Promise.reject(new Error(SERVE_HELP));
      ready.catch(function () {});
      return;
    }
    const w = new Worker("courses/python/py-worker.js", { type: "module" });
    worker = w;
    ready = new Promise(function (resolve, reject) {
      w.addEventListener("message", function (e) {
        if (e.data.kind === "ready") { isReady = true; resolve(); }
        if (e.data.kind === "fatal") reject(new Error("Python failed to load: " + e.data.message));
      });
      w.addEventListener("error", function (e) {
        reject(new Error("Python failed to load: " + (e.message || "worker error")));
      });
    });
    ready.catch(function () {});
    w.addEventListener("message", function (e) {
      const d = e.data;
      const job = active;
      if (!job || d.runId !== job.runId) return;
      if (d.kind === "console") {
        const entry = { type: d.type, text: d.text };
        job.result.entries.push(entry);
        job.opts.onConsole && job.opts.onConsole(entry);
      } else if (d.kind === "error") {
        const err = { name: d.name, message: d.message, line: d.line, traceback: d.traceback };
        job.result.errors.push(err);
        job.result.entries.push({ type: "error", text: d.traceback, line: d.line });
        job.opts.onError && job.opts.onError(err);
      } else if (d.kind === "tests") {
        job.result.results = d.results;
      } else if (d.kind === "done") {
        finish(job);
      }
    });
  }

  function finish(job) {
    if (job.done) return;
    job.done = true;
    clearTimeout(job.timer);
    if (active === job) active = null;
    job.resolve(job.result);
  }

  // End a running job by ending the worker, then start a fresh worker.
  function kill(job, why) {
    if (job.done) return;
    if (worker) worker.terminate();
    spawn();
    const entry = {
      type: "warn",
      text: why === "timeout"
        ? "Stopped: your code ran for over " + Math.round(job.timeoutMs / 1000) + " seconds. Is it an infinite loop?"
        : "Stopped."
    };
    job.result.timedOut = why === "timeout";
    job.result.stopped = true;
    job.result.entries.push(entry);
    job.opts.onConsole && job.opts.onConsole(entry);
    finish(job);
  }

  function start(job) {
    if (job.done) return;
    if (!ready) spawn();
    return ready.then(function () {
      if (job.done) return;
      active = job;
      job.runId = ++counter;
      job.timer = setTimeout(function () { kill(job, "timeout"); }, job.timeoutMs);
      worker.postMessage({ type: "run", runId: job.runId, code: job.opts.code || "", tests: job.opts.tests || [] });
      return job.promise;
    }, function (err) {
      const e = { name: "LoadError", message: err.message, line: null, traceback: err.message };
      job.result.errors.push(e);
      job.result.entries.push({ type: "error", text: err.message });
      job.opts.onError && job.opts.onError(e);
      finish(job);
    });
  }

  /**
   * Run Python code.
   * opts: { code, tests: [{name, check}], timeoutMs, onConsole(entry), onError(err) }
   * Returns { promise, stop }. The promise gives
   * { entries, errors, results, timedOut, stopped }.
   */
  function run(opts) {
    const job = {
      opts: opts,
      timeoutMs: opts.timeoutMs || 5000,
      done: false,
      result: { entries: [], errors: [], results: null, timedOut: false, stopped: false }
    };
    job.promise = new Promise(function (resolve) { job.resolve = resolve; });
    queue = queue.then(function () { return start(job); });
    return {
      promise: job.promise,
      stop: function () {
        if (job.done) return;
        if (active === job) kill(job, "stopped");
        else finish(job); // still waiting in the queue: drop it
      }
    };
  }

  if (fromDisk) {
    (function () {
      const box = document.createElement("div");
      box.className = "callout note";
      box.setAttribute("role", "alert");
      box.style.margin = "1rem";
      box.textContent = SERVE_HELP;
      document.body.insertBefore(box, document.getElementById("main"));
    })();
  }

  // Start loading Python early (when a code editor appears), so the first Run is quick.
  function warm() { if (!ready) spawn(); }

  JSC.sandbox = { run: run, warm: warm, isReady: function () { return isReady; } };
})();
