// my learning: show only enrolled courses with progress
(function () {
  var data = Progress.all(), count = 0;
  document.querySelectorAll(".learn-card").forEach(function (card) {
    var c = card.dataset.course;
    if (!data[c]) return;
    var p = Progress.pct(c);
    card.hidden = false;
    card.querySelector(".bar div").style.width = p + "%";
    card.querySelector(".pct").textContent = p + "% completed";
    card.querySelector(".go").textContent = p >= 100 ? "Review" : (p > 0 ? "Continue" : "Start");
    count++;
  });
  document.getElementById("count").textContent = count + (count === 1 ? " course" : " courses");
  document.getElementById("none").hidden = count > 0;
})();
