// Renders one content block of a lesson step (see src/data/lessons.js).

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

export default function LessonBlock({ block: b, stepId, quizNo }) {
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
      return (
        <fieldset className="q">
          <legend>{b.question}</legend>
          {b.options.map((o) => (
            <label className={o.ok ? "opt ok" : "opt"} key={o.text}>
              <input type="radio" name={`${stepId}-q${quizNo}`} />{" "}{o.text}
            </label>
          ))}
          <p className="explain">{b.explain}</p>
        </fieldset>
      );
    default:
      return null;
  }
}
