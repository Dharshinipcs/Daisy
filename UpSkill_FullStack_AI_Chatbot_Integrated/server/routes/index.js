import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth } from "../middleware/auth.js";
import { authController } from "../controllers/authController.js";
import * as courses from "../controllers/courseController.js";
import { getLesson } from "../controllers/lessonController.js";
import * as enrollments from "../controllers/enrollmentController.js";
import { submitQuiz } from "../controllers/quizController.js";
import { optionalAuth } from "../middleware/optionalAuth.js";
import { chat, chatRateLimit } from "../controllers/aiChatController.js";

export function buildApiRouter(config) {
  const api = Router();
  const auth = requireAuth(config);
  const a = authController(config);

  api.get("/health", (_req, res) => {
    const states = ["disconnected", "connected", "connecting", "disconnecting"];
    res.json({ status: "ok", database: states[mongoose.connection.readyState] || "unknown" });
  });

  // Read-only AI assistant: public catalogue access, verified optional identity for personal data.
  api.post("/ai/chat", chatRateLimit, optionalAuth(config), chat(config));

  // Authentication
  api.post("/auth/register", a.register);
  api.post("/auth/login", a.login);
  api.get("/auth/me", auth, a.me);

  // Public catalogue
  api.get("/courses", courses.listCourses);
  api.get("/courses/:courseId", courses.getCourse);
  api.get("/courses/:courseId/modules", courses.getCourseModules);
  api.get("/courses/:courseId/lessons", courses.getCourseLessons);
  api.get("/lessons/:lessonId", getLesson);

  // Enrollments & progress (logged-in user only)
  api.get("/enrollments", auth, enrollments.listEnrollments);
  api.post("/enrollments", auth, enrollments.enroll);
  api.delete("/enrollments", auth, enrollments.resetMyEnrollments);
  api.get("/enrollments/:courseId", auth, enrollments.getEnrollment);
  api.patch("/enrollments/:courseId/progress", auth, enrollments.updateProgress);

  // Quizzes
  api.post("/quizzes/:lessonId/submit", auth, submitQuiz);

  return api;
}
