// End-to-end API tests against a REAL MongoDB:  npm run test:api
//
// Safety: these tests never touch your "upskill" database. They use a separate database named
// "<name>_test" (same server, same credentials) and only create/delete records for users whose
// e-mail ends with @test.upskill.local.
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { loadConfig } from "../config/env.js";
import { connectDB } from "../config/db.js";
import { createApp } from "../app.js";
import { seedDatabase } from "../scripts/seedRunner.js";
import { loadSeed } from "./helpers.js";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Module from "../models/Module.js";
import Lesson from "../models/Lesson.js";
import Enrollment from "../models/Enrollment.js";
import QuizAttempt from "../models/QuizAttempt.js";

const DOMAIN = "@test.upskill.local";
let server, base, seed, config, lastChatContext;
const stamp = Date.now();
const A = { name: "Asha Test", email: `asha${stamp}${DOMAIN}`, password: "secret123", interest: "Web Development" };
const B = { name: "Ben Test", email: `ben${stamp}${DOMAIN}`, password: "another456", interest: "Design" };
let tokenA, tokenB;

async function call(method, path, { token, body } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = "Bearer " + token;
  const res = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text();
  let json = null; try { json = JSON.parse(text); } catch (e) { /* not json */ }
  return { status: res.status, json, text };
}

async function cleanTestUsers() {
  const users = await User.find({ email: { $regex: `${DOMAIN.replace(".", "\\.")}$` } }).select("_id").lean();
  const ids = users.map((u) => u._id);
  await Promise.all([Enrollment.deleteMany({ user: { $in: ids } }), QuizAttempt.deleteMany({ user: { $in: ids } })]);
  await User.deleteMany({ _id: { $in: ids } });
}

before(async () => {
  const real = loadConfig();
  const testUri = real.mongoUri.replace(/(\/)([^/?]+)(\?|$)/, (_m, s, db, q) => `${s}${db.endsWith("_test") ? db : db + "_test"}${q}`);
  config = { ...real, mongoUri: testUri, geminiGenerate: async ({ context }) => { lastChatContext = context; return "Verified database answer."; } };
  await connectDB(config.mongoUri);
  assert.ok(mongoose.connection.name.endsWith("_test"), "integration tests must run on a *_test database");
  seed = await loadSeed();
  await seedDatabase(seed.docs);
  await cleanTestUsers();
  server = createApp(config).listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await cleanTestUsers();
  if (server) await new Promise((r) => server.close(r));
  await mongoose.disconnect();
});

test("health endpoint reports a connected database", async () => {
  const r = await call("GET", "/api/health");
  assert.equal(r.status, 200);
  assert.equal(r.json.database, "connected");
});

test("seeding twice creates no duplicates (idempotent) and keeps 5 / 15 / 54", async () => {
  const count = async () => [await Course.countDocuments(), await Module.countDocuments(), await Lesson.countDocuments()];
  assert.deepEqual(await count(), [5, 15, 54]);
  const second = await seedDatabase(seed.docs);
  assert.equal(second.courses.inserted + second.modules.inserted + second.lessons.inserted, 0);
  assert.deepEqual(await count(), [5, 15, 54]);
});

test("registration: success, hash stored (never plain text), duplicate email rejected, validation", async () => {
  const r = await call("POST", "/api/auth/register", { body: A });
  assert.equal(r.status, 201);
  assert.equal(r.json.user.email, A.email);
  assert.ok(!r.text.includes("passwordHash") && !r.text.includes(A.password));

  const stored = await User.findOne({ email: A.email }).select("+passwordHash").lean();
  assert.ok(stored.passwordHash.startsWith("$2"), "bcrypt hash expected");
  assert.notEqual(stored.passwordHash, A.password);

  const dup = await call("POST", "/api/auth/register", { body: { ...A, email: A.email.toUpperCase() } });
  assert.equal(dup.status, 409);
  assert.equal(await User.countDocuments({ email: A.email }), 1);

  assert.equal((await call("POST", "/api/auth/register", { body: { ...A, email: "x" + stamp + DOMAIN, password: "123" } })).status, 400);
  assert.equal((await call("POST", "/api/auth/register", { body: B })).status, 201);
});

test("login: correct password works, wrong password / unknown email rejected, /me needs a token", async () => {
  const ok = await call("POST", "/api/auth/login", { body: { email: A.email, password: A.password } });
  assert.equal(ok.status, 200);
  assert.ok(ok.json.token);
  assert.ok(!ok.text.includes("passwordHash"));
  tokenA = ok.json.token;
  tokenB = (await call("POST", "/api/auth/login", { body: { email: B.email, password: B.password } })).json.token;

  assert.equal((await call("POST", "/api/auth/login", { body: { email: A.email, password: "wrong-password" } })).status, 401);
  assert.equal((await call("POST", "/api/auth/login", { body: { email: "nobody@test.upskill.local", password: "whatever1" } })).status, 401);

  assert.equal((await call("GET", "/api/auth/me")).status, 401);
  const me = await call("GET", "/api/auth/me", { token: tokenA });
  assert.equal(me.status, 200);
  assert.equal(me.json.user.name, A.name);
  assert.equal(me.json.user.interest, A.interest);
  assert.ok(!("passwordHash" in me.json.user));
});

test("catalogue: courses, course details and modules load from MongoDB", async () => {
  const list = await call("GET", "/api/courses");
  assert.equal(list.status, 200);
  assert.deepEqual(list.json.courses.map((c) => c.id), ["1", "2", "3", "4", "5"]);
  assert.equal(list.json.courses[0].image, "/assets/1.webp");
  assert.equal(list.json.courses[0].title, "Complete Python Bootcamp");

  const one = await call("GET", "/api/courses/3");
  assert.equal(one.status, 200);
  assert.equal(one.json.course.path.outcomes.length, seed.source.courseDetails[2].path.outcomes.length);

  const mods = await call("GET", "/api/courses/2/modules");
  assert.equal(mods.json.modules.length, 3);
  assert.deepEqual(mods.json.modules.map((m) => m.lessons.length), [4, 4, 4]);
  assert.equal(mods.json.modules[0].lessons[0].id, "c2-s0");
  assert.ok(mods.json.modules[0].syllabus.length === 3);

  assert.equal((await call("GET", "/api/courses/999")).status, 404);
  assert.equal((await call("GET", "/api/courses/..%2Fx")).status, 400);
});

test("all 54 lessons are accessible and none exposes an answer key", async () => {
  let total = 0;
  for (const c of ["1", "2", "3", "4", "5"]) {
    const r = await call("GET", `/api/courses/${c}/lessons`);
    assert.equal(r.status, 200);
    total += r.json.lessons.length;
    assert.ok(!/"ok"|"explain"|"correctOption"|quizKeys/.test(r.text), `answer data leaked for course ${c}`);
  }
  assert.equal(total, 54);
  for (const exp of seed.docs.lessons) {
    const r = await call("GET", `/api/lessons/${exp.lessonId}`);
    assert.equal(r.status, 200, exp.lessonId);
    assert.equal(r.json.lesson.title, exp.title);
    assert.ok(!/"ok"|"explain"|"correctOption"|quizKeys/.test(r.text), `answer data leaked in ${exp.lessonId}`);
  }
  assert.equal((await call("GET", "/api/lessons/c1-s999")).status, 404);
  const first = await call("GET", "/api/lessons/c1-s0");
  assert.equal(first.json.lesson.previousLessonId, null);
  assert.equal(first.json.lesson.nextLessonId, "c1-s1");
});

test("quiz: answers are graded on the server, attempts are stored, bad input rejected", async () => {
  const lessonId = seed.docs.lessons.find((l) => l.quizKeys.length > 0).lessonId;
  const lesson = seed.docs.lessons.find((l) => l.lessonId === lessonId);
  const key = lesson.quizKeys[0];
  const wrong = (key.correctOption + 1) % lesson.blocks.find((b) => b.t === "quiz").options.length;

  assert.equal((await call("POST", `/api/quizzes/${lessonId}/submit`, { body: { answers: [{ quizIndex: 0, selectedOption: 0 }] } })).status, 401);

  const good = await call("POST", `/api/quizzes/${lessonId}/submit`, { token: tokenA, body: { answers: [{ quizIndex: 0, selectedOption: key.correctOption }] } });
  assert.equal(good.status, 201);
  assert.equal(good.json.score, 1);
  assert.equal(good.json.results[0].correct, true);
  assert.equal(good.json.results[0].explain, key.explain);

  const bad = await call("POST", `/api/quizzes/${lessonId}/submit`, { token: tokenA, body: { answers: [{ quizIndex: 0, selectedOption: wrong }] } });
  assert.equal(bad.json.score, 0);
  assert.equal(bad.json.results[0].correct, false);
  assert.equal(bad.json.results[0].correctOption, key.correctOption);

  const attempts = await QuizAttempt.find({ lessonId, user: (await User.findOne({ email: A.email }))._id }).lean();
  assert.equal(attempts.length, 2);
  assert.ok(!JSON.stringify(attempts).includes(key.explain), "explanations must not be stored in attempts");

  assert.equal((await call("POST", `/api/quizzes/${lessonId}/submit`, { token: tokenA, body: { answers: [{ quizIndex: 99, selectedOption: 0 }] } })).status, 400);
  assert.equal((await call("POST", `/api/quizzes/${lessonId}/submit`, { token: tokenA, body: { answers: [{ quizIndex: 0, selectedOption: 99 }] } })).status, 400);
  assert.equal((await call("POST", `/api/quizzes/${lessonId}/submit`, { token: tokenA, body: { answers: [] } })).status, 400);
  assert.equal((await call("POST", "/api/quizzes/nope-lesson/submit", { token: tokenA, body: { answers: [{ quizIndex: 0, selectedOption: 0 }] } })).status, 404);
  const noQuiz = seed.docs.lessons.find((l) => l.quizKeys.length === 0).lessonId;
  assert.equal((await call("POST", `/api/quizzes/${noQuiz}/submit`, { token: tokenA, body: { answers: [{ quizIndex: 0, selectedOption: 0 }] } })).status, 400);
});

test("enrollment: created once (no duplicates), unknown course rejected, per-user isolation", async () => {
  const first = await call("POST", "/api/enrollments", { token: tokenA, body: { courseId: "1" } });
  assert.equal(first.status, 201);
  assert.equal(first.json.enrollment.totalLessons, 9);
  const again = await call("POST", "/api/enrollments", { token: tokenA, body: { courseId: "1" } });
  assert.equal(again.status, 200);
  const userA = await User.findOne({ email: A.email });
  assert.equal(await Enrollment.countDocuments({ user: userA._id, courseId: "1" }), 1);

  // two simultaneous requests still produce a single enrollment
  await Promise.all([1, 2, 3].map(() => call("POST", "/api/enrollments", { token: tokenA, body: { courseId: "2" } })));
  assert.equal(await Enrollment.countDocuments({ user: userA._id, courseId: "2" }), 1);

  assert.equal((await call("POST", "/api/enrollments", { token: tokenA, body: { courseId: "999" } })).status, 404);
  assert.equal((await call("POST", "/api/enrollments", { token: tokenA, body: {} })).status, 400);
  assert.equal((await call("POST", "/api/enrollments", { token: tokenA, body: { courseId: { $ne: "x" } } })).status, 400);

  const listA = await call("GET", "/api/enrollments", { token: tokenA });
  assert.deepEqual(listA.json.enrollments.map((e) => e.courseId).sort(), ["1", "2"]);
  const listB = await call("GET", "/api/enrollments", { token: tokenB });
  assert.deepEqual(listB.json.enrollments, []);
  assert.equal((await call("GET", "/api/enrollments/1", { token: tokenB })).status, 404);
  assert.equal((await call("GET", "/api/enrollments/1", { token: tokenA })).status, 200);
});

test("progress: lesson completion is saved in MongoDB, is idempotent and validates lesson ids", async () => {
  const userA = await User.findOne({ email: A.email });
  const mark = (lessonId, token = tokenA, completed) => call("PATCH", "/api/enrollments/1/progress", { token, body: completed === undefined ? { lessonId } : { lessonId, completed } });

  const r1 = await mark("c1-s0");
  assert.equal(r1.status, 200);
  assert.deepEqual(r1.json.enrollment.completedLessonIds, ["c1-s0"]);
  assert.equal(r1.json.enrollment.progressPercent, 11); // 1 of 9
  assert.equal(r1.json.enrollment.lastLessonId, "c1-s0");

  const dupe = await mark("c1-s0");
  assert.deepEqual(dupe.json.enrollment.completedLessonIds, ["c1-s0"]);

  const visit = await mark("c1-s4", tokenA, false); // only "last accessed", not completed
  assert.deepEqual(visit.json.enrollment.completedLessonIds, ["c1-s0"]);
  assert.equal(visit.json.enrollment.lastLessonId, "c1-s4");

  assert.equal((await mark("c2-s0")).status, 400);   // lesson of another course
  assert.equal((await mark("c1-s999")).status, 400); // does not exist
  assert.equal((await mark({ $ne: 1 })).status, 400);
  assert.equal((await call("PATCH", "/api/enrollments/1/progress", { token: tokenA, body: { lessonId: "c1-s1", completed: "yes" } })).status, 400);
  assert.equal((await mark("c1-s1", tokenB)).status, 404); // B is not enrolled in course 1
  assert.equal((await call("PATCH", "/api/enrollments/999/progress", { token: tokenA, body: { lessonId: "c1-s1" } })).status, 404);

  // what is stored in MongoDB
  const stored = await Enrollment.findOne({ user: userA._id, courseId: "1" }).lean();
  assert.deepEqual(stored.completedLessonIds, ["c1-s0"]);
  assert.equal(stored.progressPercent, 11);
});

test("progress survives logging in again; completing every lesson marks the course completed (100%)", async () => {
  for (let n = 1; n < 9; n++) assert.equal((await call("PATCH", "/api/enrollments/1/progress", { token: tokenA, body: { lessonId: `c1-s${n}` } })).status, 200);

  const relog = await call("POST", "/api/auth/login", { body: { email: A.email, password: A.password } });
  const fresh = relog.json.token;
  const e = await call("GET", "/api/enrollments/1", { token: fresh });
  assert.equal(e.json.enrollment.completedLessonIds.length, 9);
  assert.equal(e.json.enrollment.progressPercent, 100);
  assert.equal(e.json.enrollment.status, "completed");
  const list = await call("GET", "/api/enrollments", { token: fresh });
  assert.equal(list.json.enrollments.find((x) => x.courseId === "1").status, "completed");
  assert.equal(list.json.enrollments.find((x) => x.courseId === "2").progressPercent, 0);
});


test("AI chat: public catalogue context, authenticated personal progress isolation, and no quiz keys", async () => {
  const publicReply = await call("POST", "/api/ai/chat", { body: { message: "Available courses" } });
  assert.equal(publicReply.status, 200);
  assert.equal(publicReply.json.answer, "Verified database answer.");
  assert.ok(lastChatContext.courses.length > 0);
  assert.equal("personal" in lastChatContext, false);
  assert.equal(lastChatContext.modules.length, 0);
  assert.equal(lastChatContext.lessons.length, 0);
  await call("POST", "/api/ai/chat", { body: { message: "Python modules and lesson content" } });
  assert.ok(lastChatContext.modules.length > 0);
  assert.ok(lastChatContext.lessons.length > 0);
  assert.ok(!JSON.stringify(lastChatContext).match(/quizKeys|correctOption|"explain"/));

  const personalReply = await call("POST", "/api/ai/chat", { token: tokenA, body: { message: "My progress" } });
  assert.equal(personalReply.status, 200);
  assert.ok(lastChatContext.personal);
  assert.equal(lastChatContext.personal.enrollments.find((e) => e.courseId === "1").progressPercent, 100);
  assert.equal(lastChatContext.personal.enrollments.some((e) => e.courseId === "3"), false);

  await call("POST", "/api/enrollments", { token: tokenB, body: { courseId: "3" } });
  await call("POST", "/api/ai/chat", { token: tokenB, body: { message: "My progress" } });
  assert.equal(lastChatContext.personal.enrollments.some((e) => e.courseId === "1"), false);
  assert.equal(lastChatContext.personal.enrollments.some((e) => e.courseId === "3"), true);

  assert.equal((await call("POST", "/api/ai/chat", { body: { message: "   " } })).status, 400);
  assert.equal((await call("POST", "/api/ai/chat", { body: { message: "x".repeat(1201) } })).status, 400);
  assert.equal((await call("POST", "/api/ai/chat", { body: { message: "My progress", userId: String((await User.findOne({ email: B.email }))._id) } })).status, 200);
  assert.equal("personal" in lastChatContext, false);
});

test("reset deletes only the logged-in user's enrollments", async () => {
  await call("POST", "/api/enrollments", { token: tokenB, body: { courseId: "3" } });
  const r = await call("DELETE", "/api/enrollments", { token: tokenA });
  assert.equal(r.status, 200);
  assert.equal(r.json.deleted, 2);
  assert.deepEqual((await call("GET", "/api/enrollments", { token: tokenA })).json.enrollments, []);
  assert.equal((await call("GET", "/api/enrollments", { token: tokenB })).json.enrollments.length, 1);
});

test("a token for a deleted user is rejected", async () => {
  const c = await call("POST", "/api/auth/register", { body: { name: "Temp", email: `temp${stamp}${DOMAIN}`, password: "temp-pass-1" } });
  assert.equal(c.status, 201);
  const t = (await call("POST", "/api/auth/login", { body: { email: `temp${stamp}${DOMAIN}`, password: "temp-pass-1" } })).json.token;
  await User.deleteOne({ email: `temp${stamp}${DOMAIN}` });
  assert.equal((await call("GET", "/api/auth/me", { token: t })).status, 401);
});
