import path from "node:path";
import { pathToFileURL } from "node:url";
import { PROJECT_ROOT } from "../config/env.js";
import { buildSeedDocuments } from "../scripts/seedData.js";

export async function loadSource() {
  const dir = path.join(PROJECT_ROOT, "src", "data");
  const c = await import(pathToFileURL(path.join(dir, "courses.js")).href);
  const l = await import(pathToFileURL(path.join(dir, "lessons.js")).href);
  return { courses: c.courses, courseDetails: c.courseDetails, courseIncludes: c.courseIncludes, lessons: l.lessons };
}

export async function loadSeed() {
  const source = await loadSource();
  return { source, ...buildSeedDocuments(source) };
}

export const TEST_CONFIG = {
  nodeEnv: "test", port: 0, mongoUri: "mongodb://127.0.0.1:27017/upskill_test",
  jwtSecret: "unit-test-secret-unit-test-secret-1234567890", jwtExpiresIn: "1h", clientOrigins: ["http://localhost:5173"],
};
