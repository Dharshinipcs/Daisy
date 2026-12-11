import { Link } from "react-router-dom";
import Header from "../components/Header.jsx";
import usePageTitle from "../hooks/usePageTitle.js";
import useProgress from "../hooks/useProgress.js";
import { courses } from "../data/courses.js";
import "../styles/my-learning/my-learning.css";

// My Learning page: only the courses the student has enrolled in, with progress
export default function MyLearning() {
  usePageTitle("My Learning | UpSkill");
  const { data, pct } = useProgress();

  const count = courses.filter((c) => data[c.id]).length;

  return (
    <div className="page-my-learning">
      <Header active="my-learning" />

      <main className="container">
        <h1>My Learning</h1>
        <p className="muted" id="count">{count + (count === 1 ? " course" : " courses")}</p>
        <p id="none" className="empty" hidden={count > 0}>You have not enrolled in any course yet. <Link to="/courses"><u>Browse courses</u></Link></p>
        <div className="cards">
          {courses.map((c) => {
            const enrolled = !!data[c.id];
            const p = enrolled ? pct(c.id) : 0;
            return (
              <div className="learn-card" data-course={c.id} key={c.id} hidden={!enrolled}>
                <img src={c.image} alt={c.alt} />
                <div className="body">
                  <span className="tag">{c.tag}</span>
                  <h3>{c.title}</h3>
                  <div className="bar"><div style={enrolled ? { width: p + "%" } : undefined}></div></div>
                  <span className="pct">{p}% completed</span>
                  <div className="btn-row">
                    <Link className="btn go" to={{ pathname: "/lessons", hash: `c${c.id}-s0` }}>
                      {enrolled ? (p >= 100 ? "Review" : p > 0 ? "Continue" : "Start") : "Start"}
                    </Link>
                    <Link className="btn btn-outline" to={{ pathname: "/course-details", hash: "c" + c.id }}>Details</Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
