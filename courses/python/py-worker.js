/* Web Worker: loads Pyodide (Python compiled to WebAssembly) and runs lesson code.
   It lives in a worker, not the page, for one reason: Python code runs in one go and
   can't be interrupted. If your code loops forever, the page ends this whole worker
   (worker.terminate()) and starts a new one.

   Messages in:   { type: "run", runId, code, tests }
   Messages out:  { kind: "ready" } | { kind: "fatal", message }
                  { kind: "console", runId, type, text }
                  { kind: "error", runId, name, message, line, traceback }
                  { kind: "tests", runId, results }
                  { kind: "done", runId }
*/
// This is a module worker (started with { type: "module" }): Pyodide 314 no longer
// supports classic workers, so it is loaded with import instead of importScripts().
import { loadPyodide } from "../../vendor/pyodide-314.0.8/pyodide.mjs";

const PYODIDE_DIR = new URL("../../vendor/pyodide-314.0.8/", import.meta.url).href;
const HARNESS_URL = new URL("harness.py", import.meta.url).href;
// A stand-in for the requests library that answers from a fixed list (no network).
const FAKE_REQUESTS_URL = new URL("fake_requests.py", import.meta.url).href;

let harness = null;
let currentRun = null;

const ready = (async function () {
  const pyodide = await loadPyodide({ indexURL: PYODIDE_DIR });
  const response = await fetch(HARNESS_URL);
  if (!response.ok) throw new Error("Could not load harness.py (" + response.status + ")");
  pyodide.FS.mkdirTree("/course");
  pyodide.FS.writeFile("/course/course_harness.py", await response.text());
  const fake = await fetch(FAKE_REQUESTS_URL);
  if (!fake.ok) throw new Error("Could not load fake_requests.py (" + fake.status + ")");
  pyodide.FS.writeFile("/course/requests.py", await fake.text());
  pyodide.runPython("import sys; sys.path.insert(0, '/course')");
  harness = pyodide.pyimport("course_harness");
  // Python calls this for every printed line and for an error.
  harness.set_sender(function (kind, json) {
    const msg = JSON.parse(json);
    msg.kind = kind;
    msg.runId = currentRun;
    self.postMessage(msg);
  });
})();

// Lesson code can reach the worker's JavaScript (Pyodide's `js` module). Once Python and
// the course files are loaded, take away the browser's storage and network tools, so
// pasted code can't read this site's saved data or sign-in (kept in IndexedDB), start a
// fresh worker that still has them, or send anything to another site.
const LOCKED = ["indexedDB", "caches", "fetch", "XMLHttpRequest", "WebSocket", "EventSource",
  "WebTransport", "Worker", "SharedWorker", "BroadcastChannel", "importScripts"];
function lockDown() {
  let proto = Object.getPrototypeOf(self);
  while (proto && proto !== Object.prototype) {
    LOCKED.forEach(function (name) {
      if (Object.prototype.hasOwnProperty.call(proto, name)) delete proto[name];
    });
    proto = Object.getPrototypeOf(proto);
  }
  LOCKED.forEach(function (name) {
    Object.defineProperty(self, name, { value: undefined, writable: false, configurable: false });
  });
  if (self.navigator) {
    ["storage", "locks", "serviceWorker"].forEach(function (name) {
      Object.defineProperty(self.navigator, name, { value: undefined, writable: false, configurable: false });
    });
  }
}

// Runs wait for this, so no lesson code ever runs before the lock-down.
const locked = ready.then(lockDown);
locked.then(
  function () { self.postMessage({ kind: "ready" }); },
  function (err) { self.postMessage({ kind: "fatal", message: String(err && err.message || err) }); }
);

self.onmessage = async function (e) {
  const msg = e.data;
  if (!msg || msg.type !== "run") return;
  try {
    await locked;
  } catch (err) {
    return; // "fatal" was already sent
  }
  currentRun = msg.runId;
  try {
    const out = JSON.parse(harness.run_job(JSON.stringify({ code: msg.code, tests: msg.tests || [] })));
    if (out.results) self.postMessage({ kind: "tests", runId: msg.runId, results: out.results });
  } catch (err) {
    // The harness itself broke. Show it instead of hiding it.
    self.postMessage({ kind: "error", runId: msg.runId, name: "CourseError", line: null,
      message: String(err && err.message || err), traceback: "Course runner error: " + String(err && err.message || err) });
  }
  self.postMessage({ kind: "done", runId: msg.runId });
};
