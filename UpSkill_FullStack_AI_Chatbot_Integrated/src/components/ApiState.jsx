// Loading / error message shown while a page waits for the API (re-uses the existing ".empty" style).
export default function ApiState({ loading, error, onRetry, text = "Loading…" }) {
  if (error) {
    return (
      <p className="empty" role="alert">
        {error}{" "}
        {onRetry && <button type="button" className="btn btn-outline" onClick={onRetry}>Try again</button>}
      </p>
    );
  }
  if (loading) return <p className="empty" aria-busy="true">{text}</p>;
  return null;
}
