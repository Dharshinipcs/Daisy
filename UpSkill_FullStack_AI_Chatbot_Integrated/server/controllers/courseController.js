import Course from "../models/Course.js";
import Module from "../models/Module.js";
import Lesson from "../models/Lesson.js";
import { asyncHandler, notFound } from "../utils/httpError.js";
import * as v from "../utils/validate.js";
import { courseCard, courseDetail, modulePublic, lessonPublic } from "../utils/serialize.js";

async function findCourse(rawId) {
  const courseId = v.id(rawId, "course id");
  const course = await Course.findOne({ courseId }).lean();
  if (!course) throw notFound("Course not found.");
  return course;
}

export const listCourses = asyncHandler(async (_req, res) => {
  const courses = await Course.find().sort({ order: 1 }).lean();
  res.json({ courses: courses.map(courseCard) });
});

export const getCourse = asyncHandler(async (req, res) => {
  const course = await findCourse(req.params.courseId);
  res.json({ course: courseDetail(course) });
});

export const getCourseModules = asyncHandler(async (req, res) => {
  const course = await findCourse(req.params.courseId);
  const [modules, outline] = await Promise.all([
    Module.find({ courseId: course.courseId }).sort({ order: 1 }).lean(),
    Lesson.find({ courseId: course.courseId }).select("lessonId title sub moduleId order").sort({ order: 1 }).lean(),
  ]);
  res.json({
    modules: modules.map((m) => modulePublic(m, outline.filter((l) => l.moduleId === m.moduleId))),
  });
});

export const getCourseLessons = asyncHandler(async (req, res) => {
  const course = await findCourse(req.params.courseId);
  // quizKeys (the answers) are `select: false` in the schema, so they are not loaded here
  const lessons = await Lesson.find({ courseId: course.courseId }).sort({ order: 1 }).lean();
  res.json({ lessons: lessons.map(lessonPublic) });
});
