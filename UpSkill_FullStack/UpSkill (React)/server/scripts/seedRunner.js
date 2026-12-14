// Writes seed documents to MongoDB with idempotent upserts (shared by seed.js and the tests).
// Never drops or deletes anything: it only inserts missing documents and refreshes existing ones.
import Course from "../models/Course.js";
import Module from "../models/Module.js";
import Lesson from "../models/Lesson.js";

async function upsertMany(Model, docs, keyField, extra = () => ({})) {
  const ops = docs.map((d) => ({
    updateOne: { filter: { [keyField]: d[keyField] }, update: { $set: { ...d, ...extra(d) } }, upsert: true },
  }));
  const r = await Model.bulkWrite(ops, { ordered: true });
  return { inserted: r.upsertedCount, existing: r.matchedCount };
}

export async function seedDatabase(docs) {
  const courses = await upsertMany(Course, docs.courses, "courseId");
  const courseIds = new Map((await Course.find().select("courseId").lean()).map((x) => [x.courseId, x._id]));

  const modules = await upsertMany(Module, docs.modules, "moduleId", (d) => ({ course: courseIds.get(d.courseId) }));
  const moduleIds = new Map((await Module.find().select("moduleId").lean()).map((x) => [x.moduleId, x._id]));

  const lessons = await upsertMany(Lesson, docs.lessons, "lessonId", (d) => ({
    course: courseIds.get(d.courseId),
    module: moduleIds.get(d.moduleId),
  }));
  return { courses, modules, lessons };
}
