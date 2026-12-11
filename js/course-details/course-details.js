//course details: shows saved progress for each course
document.querySelectorAll(".course").forEach(function (sec) {
  var c = sec.dataset.course, x = Progress.all()[c], p = Progress.pct(c);
  sec.querySelector(".pct").textContent = p + "%";
  sec.querySelector(".bar div").style.width = p + "%";
  if (x) {
    sec.querySelector(".pct-label").textContent = x.done.length + " of " + x.total + " lessons completed";
    sec.querySelector(".enroll").innerHTML = (p >= 100 ? "REVIEW COURSE" : "CONTINUE LEARNING") + " →";
  }
});
