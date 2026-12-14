import { useRef, useState } from "react";
import { submitQuizAnswers } from "../api/upskill.js";

// Renders one content block of a lesson step (content comes from the API / MongoDB).
// Step block types: p, code, points, video, article, resource, quiz.

const VIDEO_ALLOW =
  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";

function Video({ id }) {
  const watch = "https://www.youtube.com/watch?v=" + id;
  // opened straight from a file: YouTube blocks embeds there, so show a normal link instead
  if (window.location.protocol === "file:") {
    return <a className="resource" href={watch} target="_blank" rel="noopener">Watch the video ↗</a>;
  }
  return (
    <div className="video-container" data-watch={watch}>
      <iframe
        src={"https://www.youtube.com/embed/" + id}
        title="Lesson Video"
        loading="lazy"
        allow={VIDEO_ALLOW}
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      ></iframe>
    </div>
  );
}

// One quiz question. The correct answer is NOT in the page: choosing an option sends it to
// the backend, which grades it and answers with the result + explanation (shown with the
// same green/red styling as before).
function Quiz({ block: b, stepId }) {
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const latest = useRef(0);

  const choose = async (i) => {
    const req = ++latest.current;
    setSelected(i);
    setResult(null);
    setError(null);
    try {
      const r = await submitQuizAnswers(stepId, [{ quizIndex: b.quizIndex, selectedOption: i }]);
      if (req === latest.current) setResult(r.results[0]);
    } catch (e) {
      if (req === latest.current) setError(e.message);
    }
  };

  return (
    <fieldset className="q">
      <legend>{b.question}</legend>
      {b.options.map((o, i) => (
        <label className={result && result.correctOption === i ? "opt ok" : "opt"} key={i}>
          <input type="radio" name={`${stepId}-q${b.quizIndex}`} checked={selected === i} onChange={() => choose(i)} />{" "}{o.text}
        </label>
      ))}
      {result && <p className="explain">{result.explain}</p>}
      {error && <p className="explain" style={{ display: "block" }}>{error}</p>}
    </fieldset>
  );
}

export default function LessonBlock({ block: b, stepId }) {
  switch (b.t) {
    case "p":
      return <p>{b.text}</p>;
    case "code":
      return <pre><code>{b.text}</code></pre>;
    case "points":
      return <ul className="points">{b.items.map((t) => <li key={t}>{t}</li>)}</ul>;
    case "video":
      return <Video id={b.id} />;
    case "article":
      return (
        <div className="article-container">
          <iframe src={b.src} title="Lesson Reading" loading="lazy"></iframe>
        </div>
      );
    case "resource":
      return <a className="resource" href={b.href} target="_blank" rel="noopener">{b.text}</a>;
    case "quiz":
      return <Quiz block={b} stepId={stepId} />;
    default:
      return null;
  }
}
