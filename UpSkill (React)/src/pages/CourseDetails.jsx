import { Link, useLocation } from "react-router-dom";
import Header from "../components/Header.jsx";
import usePageTitle from "../hooks/usePageTitle.js";
import useProgress from "../hooks/useProgress.js";
import useScrollToHash from "../hooks/useScrollToHash.js";
import { courseDetails, courseIncludes } from "../data/courses.js";
import "../styles/course-details/course-details.css";

// Course Details page: one section per course (#c1 ... #c5). The section named in the
// URL hash is shown (the first course when there is no / an unknown hash).
export default function CourseDetails() {
  usePageTitle("Course Details | UpSkill");
  useScrollToHash();
  const { hash } = useLocation();
  const { data, pct } = useProgress();

  return (
    <div className="page-course-details">
      <Header active="courses" />

      <main className="container">
        <Link to="/courses" className="muted">← All courses</Link>

        {courseDetails.map((c) => {
          const x = data[c.id];
          const p = pct(c.id);
          return (
            <section className={hash === "#c" + c.id ? "course target" : "course"} id={"c" + c.id} data-course={c.id} key={c.id}>
              <div className="intro">
                <span className="tag">{c.tag}</span>
                <h1>{c.title}</h1>
                <p>{c.summary}</p>
                <div className="course-stats">
                  <span><span className="star">★</span> <strong>{c.rating}</strong> {c.ratings}</span>
                  <span><strong>{c.enrolled}</strong> students enrolled</span>
                </div>
              </div>
              <div className="layout">
                <div>
                  <div className="panel">
                    <h2>Learning Path</h2>
                    <p>{c.path.text}</p>
                    <ul className="outcomes">
                      {c.path.outcomes.map((o) => <li key={o}>{o}</li>)}
                    </ul>
                  </div>
                  <div className="panel">
                    <h2>Course Syllabus <span className="muted">({c.modules.length} modules)</span></h2>
                    {c.modules.map((m) => (
                      <details className="module" open={m.open || undefined} key={m.title}>
                        <summary>{m.title} <span>{m.count}</span></summary>
                        <ul>
                          {m.lessons.map((l) => (
                            <li key={l.title}><strong>{l.title}</strong> <small>· {l.type}</small><p>{l.description}</p></li>
                          ))}
                        </ul>
                      </details>
                    ))}
                  </div>
                </div>
                <aside className="panel side">
                  <h3>Learning Progress</h3>
                  <div className="progress-row">
                    <span className="pct-label">{x ? `${x.done.length} of ${x.total} lessons completed` : `0 of ${c.lessonTotal} lessons completed`}</span>
                    <strong className="pct">{p}%</strong>
                  </div>
                  <div className="bar"><div style={{ width: p + "%" }}></div></div>
                  <div className="divider"></div>
                  <Link className="btn enroll" to={{ pathname: "/lessons", hash: `c${c.id}-s0` }}>
                    {x ? (p >= 100 ? "REVIEW COURSE" : "CONTINUE LEARNING") + " →" : "ENROLL ME →"}
                  </Link>
                  <h3>Course Includes</h3>
                  <ul>
                    {courseIncludes.map((i) => <li key={i}>{i}</li>)}
                  </ul>
                  <div className="divider"></div>
                  <h3>Quick Info</h3>
                  <ul>
                    <li>◷ Learn at your own pace</li>
                    <li>◇ {c.modules.length} modules</li>
                    <li>★ {c.rating} rating</li>
                    <li>♙ {c.enrolled} learners</li>
                  </ul>
                </aside>
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}
