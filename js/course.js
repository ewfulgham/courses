/* Picks the course named in the address (course.html?course=python) and holds its outline.
   - JSC.config is that course's entry from js/registry.js.
   - The course's outline.js calls JSC.course.setUnits([...]) with every unit and lesson title.
   - Lessons that are built register their full content with JSC.course.addLesson().
     Lessons without content show as "Coming soon" on the map. */
window.JSC = window.JSC || {};

(function () {
  const wanted = new URLSearchParams(location.search).get("course");
  JSC.config = JSC.registry.find(function (c) { return c.id === wanted; }) || null;

  const units = [];     // filled by setUnits()
  const lessons = {};   // id -> full lesson content
  const order = [];     // all lesson ids, in course order

  function setUnits(list) {
    list.forEach(function (u) {
      u.lessonIds = u.lessons.map(function (l) { order.push(l[0]); return l[0]; });
      units.push(u);
    });
  }

  function addLesson(lesson) {
    lessons[lesson.id] = lesson;
  }

  function titleOf(id) {
    for (const u of units) for (const l of u.lessons) if (l[0] === id) return l[1];
    return id;
  }

  function unitOf(id) {
    return units.find(function (u) { return u.lessonIds.indexOf(id) !== -1; });
  }

  // Joins lines with newlines. Lessons use it for code and for multi-line text.
  function lines() { return Array.prototype.slice.call(arguments).join("\n"); }

  JSC.course = {
    units: units,
    lessons: lessons,
    order: order,
    setUnits: setUnits,
    addLesson: addLesson,
    titleOf: titleOf,
    unitOf: unitOf
  };
  JSC.lines = lines;
})();
