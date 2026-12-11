// Progress store: enrolled courses + completed lessons.
// Same localStorage key and data format as the original website (progress.js):
//   upskill_progress = { "<courseId>": { done: ["c1-s0", ...], total: 10 }, ... }

const KEY = "upskill_progress";

// React components subscribe here so they re-render whenever progress changes.
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());

export const Progress = {
  // subscription helpers used by the useProgress() hook
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  // raw stored string (used as a cheap, stable snapshot by React)
  raw() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  },

  all() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  },
  save(d) {
    localStorage.setItem(KEY, JSON.stringify(d));
    notify();
  },
  // "Reset my learning data" button
  reset() {
    localStorage.removeItem(KEY);
    notify();
  },
  enroll(c, total) {
    const d = this.all();
    d[c] = d[c] || { done: [] };
    d[c].total = total;
    this.save(d);
  },
  mark(c, step) {
    const d = this.all();
    if (d[c] && d[c].done.indexOf(step) === -1) { d[c].done.push(step); this.save(d); }
  },
  pct(c) {
    return pctOf(this.all(), c);
  },
  stats() {
    return statsOf(this.all());
  },
};

// Pure helpers (work on a progress object, used by the hook)
export function pctOf(data, c) {
  const x = data[c];
  return x && x.total ? Math.round((x.done.length / x.total) * 100) : 0;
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
