import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header.jsx";
import usePageTitle from "../hooks/usePageTitle.js";
import useProgress from "../hooks/useProgress.js";
import ApiState from "../components/ApiState.jsx";
import useAsync from "../hooks/useAsync.js";
import { fetchCourses } from "../api/upskill.js";
import { useAuth } from "../context/AuthContext.jsx";
import "../styles/courses/courses.css";

// Courses page: welcome message, search, stats and the 5 course cards
export default function Courses() {
  usePageTitle("Courses | UpSkill");
  const { stats } = useProgress();
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(fetchCourses, []);
  const courses = data || [];
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  // the original searched the text of the whole card (tag, title, info line and button)
  const matches = (c) =>
    `${c.tag} ${c.title} ★ ${c.rating} · ${c.learners} learners · ${c.modules} modules Details`.toLowerCase().indexOf(q) !== -1;
  const shown = courses.filter(matches).length;

  return (
    <div className="page-courses">
      <Header active="courses" />

      <main className="container">
        <div className="welcome">
          <h1 id="welcome">{user && user.name ? "Welcome back, " + user.name + "!" : "Welcome back!"}</h1>
        </div>

        <input
          type="search"
          id="search"
          className="search"
          placeholder="Search courses"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <div className="stats">
          <div className="box"><strong>{courses.length}</strong><span>Available courses</span></div>
          <div className="box"><strong id="statEnrolled">{stats.enrolled}</strong><span>Enrolled courses</span></div>
          <div className="box"><strong id="statCompleted">{stats.completed}</strong><span>Completed</span></div>
          <div className="box"><strong id="statProgress">{stats.avg}%</strong><span>Average progress</span></div>
        </div>

        <h2 className="list-head">All Courses</h2>
        <ApiState loading={loading} error={error} onRetry={reload} text="Loading courses…" />
        <div className="cards">
          {courses.map((c) => (
            <div className="course-card" key={c.id} hidden={!matches(c)}>
              <img src={c.image} alt={c.alt} />
              <div className="card-body">
                <span className="tag">{c.tag}</span>
                <h3>{c.title}</h3>
                <p className="info"><span className="star">★</span> {c.rating} · {c.learners} learners · {c.modules} modules</p>
                <Link className="btn" to={{ pathname: "/course-details", hash: "c" + c.id }}>Details</Link>
              </div>
            </div>
          ))}
        </div>
        <p id="noResults" className="empty" hidden={loading || !!error || shown > 0}>No courses found. Try another search.</p>
      </main>
    </div>
  );
}
