// Seeds `courses`, `modules` and `lessons` from the existing frontend data files.
//
//   npm run seed          -> write to MongoDB (idempotent upserts)
//   npm run seed:dry      -> only read + validate the data and print a report (no database needed)
//
// Safe to re-run: every document is upserted by its natural key (courseId / moduleId / lessonId).
// It NEVER drops collections and NEVER touches users, enrollments or quizAttempts.
import mongoose from "mongoose";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { loadConfig, PROJECT_ROOT } from "../config/env.js";
import { connectDB, disconnectDB, maskUri } from "../config/db.js";
import Course from "../models/Course.js";
import Module from "../models/Module.js";
import Lesson from "../models/Lesson.js";
import { buildSeedDocuments } from "./seedData.js";
import { seedDatabase } from "./seedRunner.js";

const dryRun = process.argv.includes("--dry-run");

async function loadSource() {
  const dir = path.join(PROJECT_ROOT, "src", "data");
  const [c, l] = await Promise.all([
    import(pathToFileURL(path.join(dir, "courses.js")).href),
    import(pathToFileURL(path.join(dir, "lessons.js")).href),
  ]);
  return { courses: c.courses, courseDetails: c.courseDetails, courseIncludes: c.courseIncludes, lessons: l.lessons };
}

function printReport({ stats, discrepancies, errors }) {
  console.log("\nSource data summary");
  console.log(`  courses : ${stats.courses}`);
  console.log(`  modules : ${stats.modules}`);
  console.log(`  lessons : ${stats.lessons}`);
  console.log(`  quiz questions : ${stats.quizQuestions}`);
  console.log(`  content blocks : ${JSON.stringify(stats.blockTypes)}`);
  if (discrepancies.length) {
    console.log(`\nDiscrepancies between courses.js summaries and lessons.js (nothing was discarded; see notes):`);
    discrepancies.forEach((d) => console.log("  - " + d));
  }
  if (errors.length) {
    console.error("\nERRORS in source data:");
    errors.forEach((e) => console.error("  x " + e));
  }
}

async function main() {
  const source = await loadSource();
  const built = buildSeedDocuments(source);
  printReport(built);
  if (built.errors.length) { console.error("\nSeeding aborted: fix the data errors above first."); process.exit(1); }

  if (dryRun) {
    console.log("\nDry run only: nothing was written to MongoDB. Run  npm run seed  to write the data.");
    return;
  }

  const config = loadConfig();
  console.log(`\nConnecting to ${maskUri(config.mongoUri)} ...`);
  await connectDB(config.mongoUri);
  console.log(`Connected to database "${mongoose.connection.name}".`);

  const { courses: c, modules: m, lessons: l } = await seedDatabase(built.docs);

  console.log("\nSeed result (inserted = new documents, existing = already present and refreshed in place)");
  console.log(`  courses : inserted ${c.inserted}, existing ${c.existing}`);
  console.log(`  modules : inserted ${m.inserted}, existing ${m.existing}`);
  console.log(`  lessons : inserted ${l.inserted}, existing ${l.existing}`);
  console.log("\nTotals now in MongoDB:");
  console.log(`  courses ${await Course.countDocuments()}, modules ${await Module.countDocuments()}, lessons ${await Lesson.countDocuments()}`);
  console.log("\nNext: npm run db:verify");
}

main()
  .catch((err) => { console.error("\n" + (err.code === "DB_CONNECTION_FAILED" || err.code === "INVALID_CONFIG" ? err.message : err)); process.exitCode = 1; })
  .finally(async () => { if (mongoose.connection.readyState) await disconnectDB(); });
