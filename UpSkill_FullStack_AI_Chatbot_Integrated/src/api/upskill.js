import { api } from "./client.js";

// Authentication
export const registerUser = (u) => api("/auth/register", { method: "POST", body: u, auth: false }).then((r) => r.user);
export const loginUser = (email, password) => api("/auth/login", { method: "POST", body: { email, password }, auth: false });
export const fetchMe = () => api("/auth/me").then((r) => r.user);

// Catalogue
export const fetchCourses = () => api("/courses").then((r) => r.courses);
export const fetchCourse = (id) => api(`/courses/${encodeURIComponent(id)}`).then((r) => r.course);
export const fetchModules = (id) => api(`/courses/${encodeURIComponent(id)}/modules`).then((r) => r.modules);
export const fetchLessons = (id) => api(`/courses/${encodeURIComponent(id)}/lessons`).then((r) => r.lessons);

// Enrollments & progress
export const fetchEnrollments = () => api("/enrollments").then((r) => r.enrollments);
export const enrollInCourse = (courseId, lessonId) =>
  api("/enrollments", { method: "POST", body: lessonId ? { courseId, lessonId } : { courseId } }).then((r) => r.enrollment);
export const patchProgress = (courseId, lessonId, completed) =>
  api(`/enrollments/${encodeURIComponent(courseId)}/progress`, { method: "PATCH", body: { lessonId, completed } }).then((r) => r.enrollment);
export const resetEnrollments = () => api("/enrollments", { method: "DELETE" });

// Quiz (the correct answer is only returned after submitting)
export const submitQuizAnswers = (lessonId, answers) =>
  api(`/quizzes/${encodeURIComponent(lessonId)}/submit`, { method: "POST", body: { answers } });
