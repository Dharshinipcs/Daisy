//progress store (enrolled courses + completed lessons)
var Progress = {
  all: function () {
    try { return JSON.parse(localStorage.getItem("upskill_progress")) || {}; } catch (e) { return {}; }
  },
  save: function (d) { localStorage.setItem("upskill_progress", JSON.stringify(d)); },
  enroll: function (c, total) {
    var d = this.all();
    d[c] = d[c] || { done: [] };
    d[c].total = total;
    this.save(d);
  },
  mark: function (c, step) {
    var d = this.all();
    if (d[c] && d[c].done.indexOf(step) === -1) { d[c].done.push(step); this.save(d); }
  },
  pct: function (c) {
    var x = this.all()[c];
    return x && x.total ? Math.round(x.done.length / x.total * 100) : 0;
  },
  stats: function () {
    var ids = Object.keys(this.all()), sum = 0, done = 0, self = this;
    ids.forEach(function (c) { var p = self.pct(c); sum += p; if (p >= 100) done++; });
    return { enrolled: ids.length, completed: done, avg: ids.length ? Math.round(sum / ids.length) : 0 };
  }
};
