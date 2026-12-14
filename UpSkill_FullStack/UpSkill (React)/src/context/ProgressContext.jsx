import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { enrollInCourse, fetchEnrollments, patchProgress, resetEnrollments } from "../api/upskill.js";
import { fromEnrollment, mapEnrollments, pctOf, statsOf } from "../utils/progress.js";
import { useAuth } from "./AuthContext.jsx";

const ProgressContext = createContext(null);

// Holds the logged-in user's enrollments + completed lessons. MongoDB is the source of truth:
// every change is sent to the API first and the state is updated from the server's answer.
export function ProgressProvider({ children }) {
  const { user } = useAuth();
  const userId = user ? user.id : null;
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const dataRef = useRef(data);
  dataRef.current = data;

  const refresh = useCallback(async () => {
    if (!userId) { setData({}); setLoading(false); setError(null); return; }
    setLoading(true);
    try {
      setData(mapEnrollments(await fetchEnrollments()));
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // (re)load whenever somebody logs in/out, so one user never sees another user's progress
  useEffect(() => { setData({}); refresh(); }, [refresh]);

  const put = (courseId, enrollment) => setData((d) => ({ ...d, [courseId]: fromEnrollment(enrollment) }));

  const enroll = useCallback(async (courseId, lessonId) => {
    put(courseId, await enrollInCourse(courseId, lessonId));
  }, []);

  // Opening a lesson enrols the student (first visit) and remembers the last lesson opened.
  const visit = useCallback(async (courseId, lessonId) => {
    const cur = dataRef.current[courseId];
    if (!cur) return enroll(courseId, lessonId);
    if (cur.lastLessonId === lessonId) return undefined;
    put(courseId, await patchProgress(courseId, lessonId, false));
    return undefined;
  }, [enroll]);

  const mark = useCallback(async (courseId, lessonId) => {
    if (!dataRef.current[courseId]) await enroll(courseId, lessonId);
    put(courseId, await patchProgress(courseId, lessonId, true));
  }, [enroll]);

  const reset = useCallback(async () => {
    await resetEnrollments();
    setData({});
  }, []);

  const value = useMemo(() => ({
    data, loading, error, refresh, enroll, visit, mark, reset,
    pct: (c) => pctOf(data, c),
    stats: statsOf(data),
  }), [data, loading, error, refresh, enroll, visit, mark, reset]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export const useProgressContext = () => useContext(ProgressContext);
