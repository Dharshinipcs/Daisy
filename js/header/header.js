// UpSkill - header: fills the profile popup
(function () {
  var user = JSON.parse(localStorage.getItem("user") || "null");
  var s = Progress.stats();
  if (user && user.name) {
    document.getElementById("pName").textContent = user.name;
    document.getElementById("pAvatar").textContent = user.name.charAt(0).toUpperCase();
  }
  document.getElementById("pEnrolled").textContent = s.enrolled;
  document.getElementById("pCompleted").textContent = s.completed;
  document.getElementById("pProgress").textContent = s.avg + "%";
  document.getElementById("resetData").onclick = function () {
    if (confirm("Reset all enrolled courses and progress?")) {
      localStorage.removeItem("upskill_progress");
      location.href = location.pathname;
    }
  };
})();
