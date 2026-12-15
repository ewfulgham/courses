/* Sync between devices, through Firebase (Google sign-in + Realtime Database).
   ---------------------------------------------------------------------------
   Progress is always saved in this browser first (js/store.js), so a course works
   the same signed out or offline. When signed in, this course's progress is also kept at
   users/<your account id>/courses/<course id>/ as:
     lessons/<1_3>  { v: the lesson's saved data as JSON text, t: when it last changed }
     done/<1_3>     when the lesson was finished
     badges/<1>     when the unit was finished
     meta           { v: JSON text of { last, missed }, t: when it last changed }
   (Lesson ids use _ for . because Firebase keys can't contain dots.)

   Merging rules:
   - Lessons: for each lesson, the newest change wins (last-write-wins). A lesson this
     device has no copy of is always taken from the account.
   - Finished lessons and badges: combined from every device, so nothing finished is lost.
   - Where you left off and missed quiz questions: the newest change wins.
   Reset only clears this device: while signed in, your progress comes back from your account.
   An open lesson isn't redrawn when another device changes it; the change is picked up
   when you next open that lesson. The course map redraws right away.

   Change times live in their own localStorage key (<storageKey>-sync), so export files
   and the saved progress format are unchanged. */
(function () {
  "use strict";
  const cfg = JSC.firebaseConfig, fb = window.firebase;
  const box = document.getElementById("sync-box");
  if (!cfg || !fb || !fb.initializeApp || !box) return;

  const COURSE = JSC.config.id;
  const STAMP_KEY = JSC.config.storageKey + "-sync";
  const LESSON_ID = /^\d+\.\d+$/;
  const store = JSC.store;

  let auth, db;
  try {
    const app = fb.initializeApp(cfg);
    auth = fb.auth(app);
    db = fb.database(app);
  } catch (err) {
    console.error("Course sync: Firebase did not start", err);
    return;
  }

  let ref = null, user = null, offset = 0, online = false, status = "", lastSync = 0, lastRemote = null;
  db.ref(".info/serverTimeOffset").on("value", function (s) { offset = s.val() || 0; });
  db.ref(".info/connected").on("value", function (s) { online = !!s.val(); draw(); });
  function now() { return Date.now() + offset; }

  function enc(id) { return id.replace(".", "_"); }
  function dec(key) { return key.replace("_", "."); }

  /* ---------- Change times ---------- */
  function loadStamps() {
    try {
      const s = JSON.parse(localStorage.getItem(STAMP_KEY) || "null");
      if (s && typeof s === "object" && s.lessons && typeof s.lessons === "object") {
        return { lessons: s.lessons, meta: typeof s.meta === "number" ? s.meta : 0 };
      }
    } catch (err) {
      console.warn("Course sync: change times unreadable, starting over", err);
    }
    return { lessons: {}, meta: 0 };
  }
  function saveStamps(s) {
    try { localStorage.setItem(STAMP_KEY, JSON.stringify(s)); }
    catch (err) { console.error("Course sync: could not save change times", err); }
  }

  /* ---------- What was last saved, to spot what changed ---------- */
  function metaJson(st) { return JSON.stringify({ last: st.last, missed: st.missed }); }
  const snap = { lessons: {}, done: {}, badges: {}, meta: "" };
  (function takeSnapshot() {
    const st = store.state;
    Object.keys(st.lessons).forEach(function (id) { snap.lessons[id] = JSON.stringify(st.lessons[id]); });
    Object.keys(st.completed).forEach(function (id) { snap.done[id] = true; });
    Object.keys(st.badges).forEach(function (n) { snap.badges[n] = true; });
    snap.meta = metaJson(st);
  })();

  // After every save: stamp what changed and send it to the account.
  store.onSave(function () {
    const st = store.state, stamps = loadStamps(), t = now(), up = {};
    Object.keys(st.lessons).forEach(function (id) {
      const j = JSON.stringify(st.lessons[id]);
      if (snap.lessons[id] === j) return;
      snap.lessons[id] = j;
      stamps.lessons[id] = t;
      up["lessons/" + enc(id)] = { v: j, t: t };
    });
    Object.keys(st.completed).forEach(function (id) {
      if (snap.done[id]) return;
      snap.done[id] = true;
      up["done/" + enc(id)] = st.completed[id];
    });
    Object.keys(st.badges).forEach(function (n) {
      if (snap.badges[n]) return;
      snap.badges[n] = true;
      up["badges/" + n] = st.badges[n];
    });
    const m = metaJson(st);
    if (m !== snap.meta) {
      snap.meta = m;
      stamps.meta = t;
      up.meta = { v: m, t: t };
    }
    saveStamps(stamps);
    queue(up);
  });

  // Changes are stamped at once (above) but sent at most every few seconds, so typing in
  // an editor doesn't send the whole lesson after every pause. Leaving the page sends now.
  const SEND_WAIT_MS = 3000;
  let pending = {}, sendTimer = null;
  function queue(up) {
    Object.assign(pending, up);
    if (!sendTimer && Object.keys(pending).length) sendTimer = setTimeout(flush, SEND_WAIT_MS);
  }
  function flush() {
    clearTimeout(sendTimer);
    sendTimer = null;
    const up = pending;
    pending = {};
    send(up);
  }
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") flush();
  });

  function send(up) {
    if (!ref || !Object.keys(up).length) return;
    ref.update(up).then(function () { lastSync = Date.now(); draw(); }, fail);
  }

  // The lesson open on screen right now, if any (left alone until you move off it).
  function openLesson() {
    const m = location.hash.match(/^#\/lesson\/(\d+\.\d+)/);
    return m ? m[1] : null;
  }

  /* ---------- Merge what's in the account with this device ---------- */
  function merge(remote) {
    lastRemote = remote = remote || {};
    const st = store.state, stamps = loadStamps(), open = openLesson(), up = {};
    let changed = false;

    // Lessons: newest change wins.
    const rl = remote.lessons || {};
    Object.keys(rl).forEach(function (key) {
      const id = dec(key), r = rl[key];
      if (!LESSON_ID.test(id) || !r || typeof r.t !== "number" || typeof r.v !== "string") return;
      // Take the account's copy when it's newer, or when this device has no copy at all
      // (after Reset, or another tab in this browser saved over it).
      if (id === open || (st.lessons[id] && r.t <= (stamps.lessons[id] || 0))) return;
      let clean = null;
      try { clean = store.cleanLesson(JSON.parse(r.v)); }
      catch (err) { console.warn("Course sync: skipped unreadable lesson " + id, err); }
      if (!clean) return;
      st.lessons[id] = clean;
      snap.lessons[id] = JSON.stringify(clean);
      stamps.lessons[id] = r.t;
      changed = true;
    });
    Object.keys(st.lessons).forEach(function (id) {
      const r = rl[enc(id)], t = stamps.lessons[id] || 0;
      if (!r || t > r.t) up["lessons/" + enc(id)] = { v: JSON.stringify(st.lessons[id]), t: t };
    });

    // Finished lessons and badges: combined from both sides.
    function union(remoteMap, localMap, path, toLocal, keyOk) {
      remoteMap = remoteMap || {};
      Object.keys(remoteMap).forEach(function (key) {
        const id = toLocal(key), v = remoteMap[key];
        if (!keyOk(id) || typeof v !== "string" || isNaN(Date.parse(v)) || localMap[id]) return;
        localMap[id] = v;
        changed = true;
      });
      Object.keys(localMap).forEach(function (id) {
        const key = path === "done" ? enc(id) : id;
        if (!remoteMap[key]) up[path + "/" + key] = localMap[id];
      });
    }
    union(remote.done, st.completed, "done", dec, function (id) { return LESSON_ID.test(id); });
    union(remote.badges, st.badges, "badges", function (k) { return k; }, function (n) { return /^\d+$/.test(n); });
    Object.keys(st.completed).forEach(function (id) { snap.done[id] = true; });
    Object.keys(st.badges).forEach(function (n) { snap.badges[n] = true; });

    // Where you left off and missed questions: newest change wins.
    const rm = remote.meta;
    if (rm && typeof rm.t === "number" && typeof rm.v === "string" && rm.t > stamps.meta) {
      try {
        const parsed = JSON.parse(rm.v);
        const clean = store.normalize({ last: parsed.last, missed: parsed.missed });
        st.last = clean.last;
        st.missed = clean.missed;
        stamps.meta = rm.t;
        changed = true;
      } catch (err) {
        console.warn("Course sync: skipped unreadable meta", err);
      }
    } else if (!rm || stamps.meta > rm.t) {
      up.meta = { v: metaJson(st), t: stamps.meta };
    }
    snap.meta = metaJson(st);

    saveStamps(stamps);
    if (changed) {
      store.saveNow(); // nothing new to send: the snapshot already matches
      JSC.refreshMap && JSC.refreshMap();
    }
    send(up);
    lastSync = Date.now();
    draw();
  }

  // Moving off a lesson picks up anything that arrived for it while it was open.
  window.addEventListener("hashchange", function () { if (ref && lastRemote) merge(lastRemote); });

  function fail(err) {
    status = "Sync error: " + ((err && (err.code || err.message)) || "unknown") + ". Progress is still saved in this browser.";
    console.warn("Course sync", err);
    draw();
  }

  auth.onAuthStateChanged(function (u) {
    if (ref) { ref.off(); ref = null; }
    lastRemote = null;
    user = u && !u.isAnonymous ? u : null;
    status = "";
    if (user) {
      ref = db.ref("users/" + user.uid + "/courses/" + COURSE);
      ref.on("value", function (s) { merge(s.val()); }, fail);
    }
    draw();
  });

  function signIn() {
    const p = new fb.auth.GoogleAuthProvider();
    p.setCustomParameters({ prompt: "select_account" });
    status = "";
    auth.signInWithPopup(p).catch(function (err) {
      const code = err && err.code;
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return;
      // Home Screen apps can block pop-ups: fall back to a full-page sign-in.
      if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
        return auth.signInWithRedirect(p).catch(fail);
      }
      fail(err);
    });
  }

  /* ---------- The sync line in the footer ---------- */
  function draw() {
    const esc = JSC.md.escapeHtml;
    let h;
    if (!user) {
      h = '<button type="button" class="btn btn-quiet" id="sync-in">Sign in to sync</button>' +
        '<span class="sync-note">Keeps this course the same on every device.</span>';
    } else {
      const when = lastSync ? new Date(lastSync).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "";
      h = '<span class="sync-note">Syncing as <b>' + esc(user.email || user.displayName || "your Google account") + "</b>. " +
        (online ? "Online" + (when ? ", last synced " + when : "") + "." : "Offline: changes sync when you're back online.") + "</span>" +
        '<button type="button" class="btn btn-quiet" id="sync-out">Sign out</button>';
    }
    if (status) h += '<span class="sync-note sync-error" role="alert">' + esc(status) + "</span>";
    box.innerHTML = h;
    const inBtn = box.querySelector("#sync-in");
    if (inBtn) inBtn.addEventListener("click", signIn);
    const outBtn = box.querySelector("#sync-out");
    if (outBtn) outBtn.addEventListener("click", function () { auth.signOut(); });
  }
  draw();
})();
