import { Fragment, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import LessonBlock from "../components/LessonBlock.jsx";
import usePageTitle from "../hooks/usePageTitle.js";
import useProgress from "../hooks/useProgress.js";
import useScrollToHash from "../hooks/useScrollToHash.js";
import { lessons } from "../data/lessons.js";
import { Progress } from "../utils/progress.js";
import "../styles/lessons/lessons.css";

const lessonLink = (hash) => ({ pathname: "/lessons", hash });

// Lessons page: readings, videos, practice and quizzes.
// The step shown is the one named in the URL hash (#c1-s0 ...). Visiting a step enrols the
// student in that course; "Mark as complete" saves the step and moves to the next one.
export default function Lessons() {
  usePageTitle("Lessons | UpSkill");
  useScrollToHash();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const { data, pct } = useProgress();

  const targetId = hash.slice(1);
  // the course that owns the step in the URL (each course has its steps + a final "done" step)
  const activeCourse = lessons.find((c) => c.steps.some((s) => s.id === targetId) || targetId === `c${c.id}-done`);

  // enrol on first visit (the original refresh() did this on every hash change)
  useEffect(() => {
    if (!activeCourse) return;
    if (!Progress.all()[activeCourse.id]) Progress.enroll(activeCourse.id, activeCourse.steps.length + 1);
  }, [activeCourse, hash]);

  const complete = (courseId, stepId, next) => {
    Progress.mark(courseId, stepId);
    navigate(lessonLink(next));
  };

  return (
    <div className="page-lessons">
      <Header active="my-learning" />

      <main className="container">
        <p className="pick empty">Choose a course to start learning. <Link to="/courses"><u>Browse courses</u></Link></p>

        {lessons.map((course) => {
          const c = course.id;
          const total = course.steps.length + 1; // steps + the final "finished" step
          const done = data[c] ? data[c].done : [];
          const isActive = activeCourse === course;
          const cls = (id, extra = "") => `step${extra}${id === targetId ? " target" : ""}`;
          return (
            <section className="course" data-course={c} key={c}>
              <div className="lp-top">
                <Link className="lp-back" to={{ pathname: "/course-details", hash: "c" + c }}>← Course details</Link>
                <h1>{course.title}</h1>
                <div className="lp-progress">
                  <div className="bar"><div style={isActive ? { width: pct(c) + "%" } : undefined}></div></div>
                  <span className="pct">{isActive ? `${done.length} of ${total} lessons · ${pct(c)}%` : "0%"}</span>
                </div>
              </div>
              <div className="lp-grid">
                <nav className="outline">
                  <h2>Course content</h2>
                  {course.outline.map((m) => (
                    <Fragment key={m.title}>
                      <h4>{m.title}</h4>
                      {m.items.map((it) => (
                        <Link key={it.id} to={lessonLink(it.id)} className={done.indexOf(it.id) !== -1 ? "done" : undefined}>
                          {it.title}<small>{it.sub}</small>
                        </Link>
                      ))}
                    </Fragment>
                  ))}
                </nav>
                <div>
                  {course.steps.map((s, n) => {
                    const prev = n > 0 ? course.steps[n - 1].id : null;
                    const next = n + 1 < course.steps.length ? course.steps[n + 1].id : `c${c}-done`;
                    let quizNo = 0;
                    return (
                      <article className={cls(s.id)} id={s.id} key={s.id}>
                        <p className="meta">{s.meta}</p>
                        <h2>{s.title}</h2>
                        <p className="lead">{s.lead}</p>
                        {s.blocks.map((b, i) => (
                          <LessonBlock key={i} block={b} stepId={s.id} quizNo={b.t === "quiz" ? quizNo++ : 0} />
                        ))}
                        <div className="actions">
                          {prev ? <Link className="btn btn-outline" to={lessonLink(prev)}>Previous</Link> : <span></span>}
                          <button className="btn complete" data-next={next} onClick={() => complete(c, s.id, next)}>Mark as complete</button>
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
          );
        })}
      </main>
    </div>
  );
}
