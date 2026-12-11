// courses page: name, numbers and search
(function () {
  var user = JSON.parse(localStorage.getItem("user") || "null");
  if (user && user.name) document.getElementById("welcome").textContent = "Welcome back, " + user.name + "!";

  var s = Progress.stats();
  document.getElementById("statEnrolled").textContent = s.enrolled;
  document.getElementById("statCompleted").textContent = s.completed;
  document.getElementById("statProgress").textContent = s.avg + "%";

  var cards = document.querySelectorAll(".course-card");
  document.getElementById("search").oninput = function () {
    var q = this.value.trim().toLowerCase(), shown = 0;
    cards.forEach(function (card) {
      var match = card.textContent.toLowerCase().indexOf(q) !== -1;
      card.hidden = !match;
      if (match) shown++;
    });
    document.getElementById("noResults").hidden = shown > 0;
  };
})();
