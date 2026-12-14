import Lesson from "../models/Lesson.js";
import { asyncHandler, notFound } from "../utils/httpError.js";
import * as v from "../utils/validate.js";
import { lessonPublic } from "../utils/serialize.js";

export const getLesson = asyncHandler(async (req, res) => {
  const lessonId = v.id(req.params.lessonId, "lesson id");
  const lesson = await Lesson.findOne({ lessonId }).lean();
  if (!lesson) throw notFound("Lesson not found.");
  const [prev, next] = await Promise.all([
    Lesson.findOne({ courseId: lesson.courseId, order: lesson.order - 1 }).select("lessonId").lean(),
    Lesson.findOne({ courseId: lesson.courseId, order: lesson.order + 1 }).select("lessonId").lean(),
  ]);
  res.json({ lesson: { ...lessonPublic(lesson), previousLessonId: prev ? prev.lessonId : null, nextLessonId: next ? next.lessonId : null } });
});
