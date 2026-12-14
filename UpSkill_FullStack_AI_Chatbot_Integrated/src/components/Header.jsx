import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useProgress from "../hooks/useProgress.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useChatbot } from "./chatbot/ChatbotContext.jsx";

// Shared header + profile popup shown on every page after login.
// `active` = which menu item is highlighted: "courses" or "my-learning"
export default function Header({ active }) {
  const [open, setOpen] = useState(false); // profile popup (was the #profile :target)
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { stats, reset } = useProgress();
  const { user, logout } = useAuth();
  const { openChat } = useChatbot();
  const hasName = user && user.name;

  const openProfile = (e) => { e.preventDefault(); setOpen(true); };
  const closeProfile = (e) => { e.preventDefault(); setOpen(false); };

  const resetData = async () => {
    if (window.confirm("Reset all enrolled courses and progress?")) {
      try {
        await reset(); // deletes this user's enrollments in MongoDB
      } catch (e) {
        window.alert(e.message);
        return;
      }
      setOpen(false);
      navigate(pathname); // same page, without the #hash (the original reloaded location.pathname)
    }
  };

  return (
    <>
      <header className="header">
        <Link to="/courses" className="brand">UpSkill</Link>
        <nav className="menu">
          <Link to="/">Home</Link>
          <Link to="/courses" className={active === "courses" ? "active" : undefined}>Courses</Link>
          <Link to="/my-learning" className={active === "my-learning" ? "active" : undefined}>My Learning</Link>
        </nav>
        <div className="upskill-header-actions"><button type="button" className="upskill-ask-ai" onClick={openChat}>✦ Ask AI</button><a href="#profile" className="profile-btn" onClick={openProfile}>Profile</a></div>
      </header>

      {/* profile popup */}
      <div id="profile" className={open ? "modal open" : "modal"}>
        <div className="modal-card">
          <a href="#" className="modal-close" onClick={closeProfile}>&times;</a>
          <div className="avatar" id="pAvatar">{hasName ? user.name.charAt(0).toUpperCase() : "S"}</div>
          <h2 id="pName">{hasName ? user.name : "Student"}</h2>
          <div className="modal-stats">
            <div><strong id="pEnrolled">{stats.enrolled}</strong><span>Enrolled</span></div>
            <div><strong id="pCompleted">{stats.completed}</strong><span>Completed</span></div>
            <div><strong id="pProgress">{stats.avg}%</strong><span>Progress</span></div>
          </div>
          <button id="resetData" className="btn btn-outline" onClick={resetData}>Reset my learning data</button>
          <Link to="/" className="btn" onClick={logout}>Log out</Link>
        </div>
      </div>
    </>
  );
}
