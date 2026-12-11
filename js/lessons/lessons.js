// lessons: enrol, mark lessons complete, show progress
function refresh() {
  var step = document.querySelector(".step:target");
  if (!step) return;
  var course = step.closest(".course"), c = course.dataset.course;
  var total = course.querySelectorAll(".step").length;
  if (!Progress.all()[c]) Progress.enroll(c, total);
  var done = Progress.all()[c].done;
  course.querySelectorAll(".outline a").forEach(function (a) {
    a.classList.toggle("done", done.indexOf(a.getAttribute("href").slice(1)) !== -1);
  });
  course.querySelector(".bar div").style.width = Progress.pct(c) + "%";
  course.querySelector(".pct").textContent = done.length + " of " + total + " lessons · " + Progress.pct(c) + "%";
}
document.querySelectorAll(".complete").forEach(function (b) {
  b.onclick = function () {
    var step = b.closest(".step");
    Progress.mark(step.closest(".course").dataset.course, step.id);
    location.hash = b.dataset.next;
    refresh();
  };
});
window.onhashchange = refresh;
refresh();
