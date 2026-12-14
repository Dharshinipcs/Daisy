import Course from "../models/Course.js";
import Lesson from "../models/Lesson.js";
import Enrollment, { computeProgress } from "../models/Enrollment.js";
import { asyncHandler, badRequest, notFound } from "../utils/httpError.js";
import * as v from "../utils/validate.js";
import { enrollmentPublic } from "../utils/serialize.js";

async function findCourse(rawId) {
  const courseId = v.id(rawId, "course id");
  const course = await Course.findOne({ courseId }).lean();
  if (!course) throw notFound("Course not found.");
  return course;
}

// A lesson id is only accepted when it really belongs to that course.
async function assertLessonInCourse(courseId, lessonId) {
  v.id(lessonId, "lesson id");
  if (!(await Lesson.exists({ courseId, lessonId }))) throw badRequest("That lesson does not belong to this course.");
}

export const listEnrollments = asyncHandler(async (req, res) => {
  const items = await Enrollment.find({ user: req.user._id }).sort({ lastAccessedAt: -1 }).lean();
  res.json({ enrollments: items.map(enrollmentPublic) });
});

export const getEnrollment = asyncHandler(async (req, res) => {
  const course = await findCourse(req.params.courseId);
  const e = await Enrollment.findOne({ user: req.user._id, course: course._id }).lean();
  if (!e) throw notFound("You are not enrolled in this course.");
  res.json({ enrollment: enrollmentPublic(e) });
});

// Idempotent: enrolling twice returns the existing enrollment (200) instead of creating a duplicate.
export const enroll = asyncHandler(async (req, res) => {
  const body = v.requireObject(req.body);
  const course = await findCourse(body.courseId);
  let lastLessonId = null;
  if (body.lessonId !== undefined && body.lessonId !== null) {
    await assertLessonInCourse(course.courseId, body.lessonId);
    lastLessonId = body.lessonId;
  }
  const totalLessons = await Lesson.countDocuments({ courseId: course.courseId });
  const filter = { user: req.user._id, course: course._id };
  const doc = { courseId: course.courseId, totalLessons, completedLessonIds: [], progressPercent: 0, status: "in_progress", enrolledAt: new Date(), lastLessonId, lastAccessedAt: new Date() };

  let created = true;
  let enrollment;
  try {
    const r = await Enrollment.findOneAndUpdate(filter, { $setOnInsert: doc }, { upsert: true, new: true, includeResultMetadata: true });
    created = !r.lastErrorObject?.updatedExisting;
    enrollment = r.value;
  } catch (err) {
    if (err?.code !== 11000) throw err;
    created = false; // two requests raced; the other one created it
    enrollment = await Enrollment.findOne(filter);
  }
  res.status(created ? 201 : 200).json({ enrollment: enrollmentPublic(enrollment), created });
});

// Body: { lessonId, completed?: boolean (default true) }
//   completed = true  -> lesson is added to completedLessonIds (once) and progress is recalculated
//   completed = false -> only records "last accessed lesson"
export const updateProgress = asyncHandler(async (req, res) => {
  const body = v.requireObject(req.body);
  const course = await findCourse(req.params.courseId);
  const lessonId = body.lessonId;
  await assertLessonInCourse(course.courseId, lessonId);
  const completed = body.completed === undefined ? true : body.completed;
  if (typeof completed !== "boolean") throw badRequest("completed must be true or false.");

  const totalLessons = await Lesson.countDocuments({ courseId: course.courseId });
  const update = { $set: { lastLessonId: lessonId, lastAccessedAt: new Date(), totalLessons } };
  if (completed) update.$addToSet = { completedLessonIds: lessonId };

  let e = await Enrollment.findOneAndUpdate({ user: req.user._id, course: course._id }, update, { new: true });
  if (!e) throw notFound("You are not enrolled in this course. Enroll first.");

  const derived = computeProgress(e.completedLessonIds.length, e.totalLessons);
  if (derived.progressPercent !== e.progressPercent || derived.status !== e.status) {
    e = await Enrollment.findByIdAndUpdate(e._id, { $set: derived }, { new: true });
  }
  res.json({ enrollment: enrollmentPublic(e) });
});

// Powers the "Reset my learning data" button. Only deletes the logged-in user's OWN enrollments.
// Quiz attempts are kept.
export const resetMyEnrollments = asyncHandler(async (req, res) => {
  const r = await Enrollment.deleteMany({ user: req.user._id });
  res.json({ deleted: r.deletedCount });
});
