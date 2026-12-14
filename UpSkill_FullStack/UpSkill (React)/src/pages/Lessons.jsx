import { Fragment, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import LessonBlock from "../components/LessonBlock.jsx";
import ApiState from "../components/ApiState.jsx";
import usePageTitle from "../hooks/usePageTitle.js";
import useProgress from "../hooks/useProgress.js";
import useScrollToHash from "../hooks/useScrollToHash.js";
import useAsync from "../hooks/useAsync.js";
import { fetchCourse, fetchLessons, fetchModules } from "../api/upskill.js";
import "../styles/lessons/lessons.css";

const lessonLink = (hash) => ({ pathname: "/lessons", hash });

// "#c1-s3" -> "1", "#c12-done" -> "12"
const courseIdFromHash = (id) => {
  const m = /^c(.+)-(?:s\d+|done)$/.exec(id);
  return m ? m[1] : null;
};

// Lessons page: readings, videos, practice and quizzes, loaded from the API (MongoDB).
// The step shown is the one named in the URL hash (#c1-s0 ...). Visiting a step enrols the
// student in that course; "Mark as complete" saves the step in MongoDB and moves to the next one.
export default function Lessons() {
  usePageTitle("Lessons | UpSkill");
  useScrollToHash();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const { data, pct, loading: progressLoading, visit, mark } = useProgress();
  const [saving, setSaving] = useState(false);

  const targetId = hash.slice(1);
  const courseId = courseIdFromHash(targetId);

  const content = useAsync(
    () => Promise.all([fetchCourse(courseId), fetchModules(courseId), fetchLessons(courseId)])
      .then(([course, modules, steps]) => ({ course, modules, steps })),
    [courseId],
    { enabled: !!courseId }
  );
  const { course, modules, steps } = content.data || {};
  const ready = !!content.data && !content.loading;

  const isStep = ready && steps.some((s) => s.id === targetId);

  // enrol on first visit and remember the last lesson opened (stored in MongoDB)
  const visited = useRef("");
  useEffect(() => {
    if (!isStep || progressLoading || visited.current === targetId) return;
    visited.current = targetId;
    visit(courseId, targetId).catch((e) => console.warn("Could not save lesson visit:", e.message));
  }, [isStep, progressLoading, targetId, courseId, visit]);

  const complete = async (stepId, next) => {
    setSaving(true);
    try {
      await mark(courseId, stepId);
    } catch (e) {
      setSaving(false);
      window.alert(e.message);
      return;
    }
    setSaving(false);
    navigate(lessonLink(next));
  };

  const c = courseId;
  const total = ready ? steps.length : 0;
  const done = data[c] ? data[c].done : [];
  const cls = (id, extra = "") => `step${extra}${id === targetId ? " target" : ""}`;

  return (
    <div className="page-lessons">
      <Header active="my-learning" />

      <main className="container">
        {!courseId && <p className="pick empty">Choose a course to start learning. <Link to="/courses"><u>Browse courses</u></Link></p>}
        <ApiState loading={!!courseId && content.loading} error={content.error} onRetry={content.reload} text="Loading lessons…" />

        {ready && (
          <section className="course" data-course={c} key={c}>
            <div className="lp-top">
              <Link className="lp-back" to={{ pathname: "/course-details", hash: "c" + c }}>← Course details</Link>
              <h1>{course.title}</h1>
              <div className="lp-progress">
                <div className="bar"><div style={{ width: pct(c) + "%" }}></div></div>
                <span className="pct">{`${done.length} of ${data[c] ? data[c].total : total} lessons · ${pct(c)}%`}</span>
              </div>
            </div>
            <div className="lp-grid">
              <nav className="outline">
                <h2>Course content</h2>
                {modules.map((m) => (
                  <Fragment key={m.id}>
                    <h4>{m.title}</h4>
                    {m.lessons.map((it) => (
                      <Link key={it.id} to={lessonLink(it.id)} className={done.indexOf(it.id) !== -1 ? "done" : undefined}>
                        {it.title}<small>{it.sub}</small>
                      </Link>
                    ))}
                  </Fragment>
                ))}
              </nav>
              <div>
                {steps.map((s, n) => {
                  const prev = n > 0 ? steps[n - 1].id : null;
                  const next = n + 1 < steps.length ? steps[n + 1].id : `c${c}-done`;
                  return (
                    <article className={cls(s.id)} id={s.id} key={s.id}>
                      <p className="meta">{s.meta}</p>
                      <h2>{s.title}</h2>
                      <p className="lead">{s.lead}</p>
                      {s.blocks.map((b, i) => (
                        <LessonBlock key={i} block={b} stepId={s.id} />
                      ))}
                      <div className="actions">
                        {prev ? <Link className="btn btn-outline" to={lessonLink(prev)}>Previous</Link> : <span></span>}
                        <button className="btn complete" data-next={next} disabled={saving} onClick={() => complete(s.id, next)}>Mark as complete</button>
                      </div>
                    </article>
                  );
                })}
                <article className={cls(`c${c}-done`, " finish")} id={`c${c}-done`}>
                  <h2>🎉 You finished this course</h2>
                  <p>Your progress is saved in My Learning and on the course page.</p>
                  <Link className="btn" to="/my-learning">Go to My Learning</Link>
                  <Link className="btn btn-outline" to={lessonLink(`c${c}-s0`)}>Review lessons</Link>
                </article>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
