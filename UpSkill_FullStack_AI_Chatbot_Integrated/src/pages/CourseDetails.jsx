import { Link, useLocation } from "react-router-dom";
import Header from "../components/Header.jsx";
import ApiState from "../components/ApiState.jsx";
import usePageTitle from "../hooks/usePageTitle.js";
import useProgress from "../hooks/useProgress.js";
import useScrollToHash from "../hooks/useScrollToHash.js";
import useAsync from "../hooks/useAsync.js";
import { fetchCourse, fetchCourses, fetchModules } from "../api/upskill.js";
import "../styles/course-details/course-details.css";

// Course Details page for the course named in the URL hash (#c1 ... #c5), loaded from the API.
// With no / an unknown hash the first course is shown, as before.
export default function CourseDetails() {
  usePageTitle("Course Details | UpSkill");
  useScrollToHash();
  const { hash } = useLocation();
  const { data, pct } = useProgress();

  const list = useAsync(fetchCourses, []);
  const wanted = hash.startsWith("#c") ? hash.slice(2) : null;
  const known = list.data ? list.data.find((c) => c.id === wanted) || list.data[0] : null;
  const activeId = known ? known.id : null;

  const detail = useAsync(
    () => Promise.all([fetchCourse(activeId), fetchModules(activeId)]).then(([course, modules]) => ({ course, modules })),
    [activeId],
    { enabled: !!activeId }
  );

  const loading = list.loading || detail.loading;
  const error = list.error || detail.error;
  const c = detail.data && detail.data.course;
  const modules = detail.data ? detail.data.modules : [];

  const x = c ? data[c.id] : null;
  const p = c ? pct(c.id) : 0;

  return (
    <div className="page-course-details">
      <Header active="courses" />

      <main className="container">
        <Link to="/courses" className="muted">← All courses</Link>

        <ApiState loading={loading} error={error} onRetry={list.error ? list.reload : detail.reload} text="Loading course…" />

        {c && !loading && (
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
                  <h2>Course Syllabus <span className="muted">({modules.length} modules)</span></h2>
                  {modules.map((m) => (
                    <details className="module" open={m.open || undefined} key={m.id}>
                      <summary>{m.title} <span>{m.count}</span></summary>
                      <ul>
                        {m.syllabus.map((l) => (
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
                  {c.includes.map((i) => <li key={i}>{i}</li>)}
                </ul>
                <div className="divider"></div>
                <h3>Quick Info</h3>
                <ul>
                  <li>◷ Learn at your own pace</li>
                  <li>◇ {modules.length} modules</li>
                  <li>★ {c.rating} rating</li>
                  <li>♙ {c.enrolled} learners</li>
                </ul>
              </aside>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
