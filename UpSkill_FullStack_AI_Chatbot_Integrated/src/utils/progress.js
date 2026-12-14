// Progress helpers. The progress itself is stored in MongoDB (enrollments collection) and
// loaded through src/context/ProgressContext.jsx. These pure helpers only derive numbers.
//
// A progress map has the same shape the pages always used:
//   { "<courseId>": { done: ["c1-s0", ...], total: 9, pct: 11, ... }, ... }

// Converts the API's enrollment objects into that map.
export function mapEnrollments(enrollments) {
  const data = {};
  for (const e of enrollments) data[e.courseId] = fromEnrollment(e);
  return data;
}

export function fromEnrollment(e) {
  return {
    done: e.completedLessonIds,
    total: e.totalLessons,
    pct: e.progressPercent,
    status: e.status,
    lastLessonId: e.lastLessonId,
  };
}

export function pctOf(data, c) {
  const x = data[c];
  if (!x) return 0;
  if (typeof x.pct === "number") return x.pct;
  return x.total ? Math.round((x.done.length / x.total) * 100) : 0;
}

export function statsOf(data) {
  const ids = Object.keys(data);
  let sum = 0;
  let done = 0;
  ids.forEach((c) => {
    const p = pctOf(data, c);
    sum += p;
    if (p >= 100) done++;
  });
  return { enrolled: ids.length, completed: done, avg: ids.length ? Math.round(sum / ids.length) : 0 };
}
