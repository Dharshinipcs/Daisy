// Verifies the seeded data and relationships directly in MongoDB:  npm run db:verify
import mongoose from "mongoose";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import { loadConfig, PROJECT_ROOT } from "../config/env.js";
import { connectDB, disconnectDB } from "../config/db.js";
import Course from "../models/Course.js";
import Module from "../models/Module.js";
import Lesson from "../models/Lesson.js";
import User from "../models/User.js";
import Enrollment from "../models/Enrollment.js";
import QuizAttempt from "../models/QuizAttempt.js";
import { buildSeedDocuments } from "./seedData.js";

let failures = 0;
const check = (ok, label, extra = "") => { if (!ok) failures++; console.log(`${ok ? "PASS" : "FAIL"}  ${label}${extra ? "  " + extra : ""}`); };

async function main() {
  const dir = path.join(PROJECT_ROOT, "src", "data");
  const c = await import(pathToFileURL(path.join(dir, "courses.js")).href);
  const l = await import(pathToFileURL(path.join(dir, "lessons.js")).href);
  const { docs } = buildSeedDocuments({ courses: c.courses, courseDetails: c.courseDetails, courseIncludes: c.courseIncludes, lessons: l.lessons });

  const config = loadConfig();
  await connectDB(config.mongoUri);
  console.log(`Verifying database "${mongoose.connection.name}"\n`);

  const counts = {
    courses: await Course.countDocuments(), modules: await Module.countDocuments(), lessons: await Lesson.countDocuments(),
    users: await User.countDocuments(), enrollments: await Enrollment.countDocuments(), quizAttempts: await QuizAttempt.countDocuments(),
  };
  console.log("Document counts:", JSON.stringify(counts));
  check(counts.courses === 5, "5 courses", `(found ${counts.courses})`);
  check(counts.modules === 15, "15 modules", `(found ${counts.modules})`);
  check(counts.lessons === 54, "54 lessons", `(found ${counts.lessons})`);

  // No duplicates
  for (const [Model, key] of [[Course, "courseId"], [Module, "moduleId"], [Lesson, "lessonId"]]) {
    const dup = await Model.aggregate([{ $group: { _id: `$${key}`, n: { $sum: 1 } } }, { $match: { n: { $gt: 1 } } }]);
    check(dup.length === 0, `no duplicate ${key} in ${Model.collection.name}`);
  }

  // Relationships (ObjectId references resolve to the right documents)
  const badLessonCourse = await Lesson.aggregate([
    { $lookup: { from: "courses", localField: "course", foreignField: "_id", as: "c" } },
    { $match: { $expr: { $or: [{ $eq: [{ $size: "$c" }, 0] }, { $ne: [{ $arrayElemAt: ["$c.courseId", 0] }, "$courseId"] }] } } },
  ]);
  check(badLessonCourse.length === 0, "every lesson references its course");
  const badLessonModule = await Lesson.aggregate([
    { $lookup: { from: "modules", localField: "module", foreignField: "_id", as: "m" } },
    { $match: { $expr: { $or: [{ $eq: [{ $size: "$m" }, 0] }, { $ne: [{ $arrayElemAt: ["$m.moduleId", 0] }, "$moduleId"] }] } } },
  ]);
  check(badLessonModule.length === 0, "every lesson references its module");
  const badModuleCourse = await Module.aggregate([
    { $lookup: { from: "courses", localField: "course", foreignField: "_id", as: "c" } },
    { $match: { $expr: { $or: [{ $eq: [{ $size: "$c" }, 0] }, { $ne: [{ $arrayElemAt: ["$c.courseId", 0] }, "$courseId"] }] } } },
  ]);
  check(badModuleCourse.length === 0, "every module references its course");

  const perCourse = await Lesson.aggregate([{ $group: { _id: "$courseId", n: { $sum: 1 } } }, { $sort: { _id: 1 } }]);
  console.log("Lessons per course:", perCourse.map((x) => `c${x._id}=${x.n}`).join(" "));
  const mismatch = [];
  for (const course of await Course.find().lean()) {
    const n = perCourse.find((x) => x._id === course.courseId)?.n || 0;
    if (n !== course.lessonTotal) mismatch.push(course.courseId);
  }
  check(mismatch.length === 0, "course.lessonTotal equals the number of lessons for every course");

  // Fidelity: what is stored equals what the frontend data files contain
  const stored = await Lesson.find().select("+quizKeys").lean();
  const byId = new Map(stored.map((x) => [x.lessonId, x]));
  let diff = 0;
  for (const exp of docs.lessons) {
    const got = byId.get(exp.lessonId);
    const pick = (d) => ({ courseId: d.courseId, moduleId: d.moduleId, order: d.order, title: d.title, sub: d.sub, meta: d.meta, lead: d.lead, blocks: d.blocks, quizKeys: d.quizKeys });
    if (!got || !isDeepStrictEqual(JSON.parse(JSON.stringify(pick(got))), JSON.parse(JSON.stringify(pick(exp))))) { diff++; console.log("   differs:", exp.lessonId); }
  }
  check(diff === 0, "all 54 stored lessons are identical to src/data/lessons.js content (ids, text, code, videos, quizzes)");

  // Quiz security
  const leaks = stored.filter((x) => JSON.stringify(x.blocks).match(/"ok"|"explain"|"correctOption"/));
  check(leaks.length === 0, "no answer key or explanation inside the public lesson blocks");
  const quizTotal = stored.reduce((n, x) => n + x.blocks.filter((b) => b.t === "quiz").length, 0);
  const keyTotal = stored.reduce((n, x) => n + (x.quizKeys || []).length, 0);
  check(quizTotal === keyTotal && quizTotal === docs.lessons.reduce((n, x) => n + x.quizKeys.length, 0), "every quiz question has exactly one stored answer key", `(${quizTotal} questions)`);

  console.log(failures ? `\n${failures} check(s) FAILED` : "\nAll checks passed.");
  process.exitCode = failures ? 1 : 0;
}

main()
  .catch((err) => { console.error("\n" + (err.code === "DB_CONNECTION_FAILED" || err.code === "INVALID_CONFIG" ? err.message : err)); process.exitCode = 1; })
  .finally(async () => { if (mongoose.connection.readyState) await disconnectDB(); });
