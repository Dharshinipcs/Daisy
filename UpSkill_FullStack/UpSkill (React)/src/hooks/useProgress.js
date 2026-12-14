import { useProgressContext } from "../context/ProgressContext.jsx";

// Progress of the logged-in user, loaded from the backend (MongoDB).
// Returns { data, pct(courseId), stats, loading, error, enroll, visit, mark, reset, refresh }.
export default function useProgress() {
  return useProgressContext();
}
