// Tests that need NO database:  npm run test:unit
import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { loadSeed, TEST_CONFIG } from "./helpers.js";
import { loadConfig } from "../config/env.js";
import { explainConnectionError, maskUri } from "../config/db.js";
import { gradeAnswers } from "../utils/quiz.js";
import * as v from "../utils/validate.js";
import { HttpError } from "../utils/httpError.js";
import { errorHandler } from "../middleware/errorHandler.js";
import { requireAuth } from "../middleware/auth.js";
import { optionalAuth } from "../middleware/optionalAuth.js";
import { computeProgress } from "../models/Enrollment.js";
import { lessonPublic } from "../utils/serialize.js";
import { createApp } from "../app.js";

// ---------- seed transform ----------
test("seed data: 5 courses, 15 modules, 54 lessons, 27 quiz questions, no data errors", async () => {
  const { docs, stats, errors } = await loadSeed();
  assert.deepEqual(errors, []);
  assert.equal(docs.courses.length, 5);
  assert.equal(docs.modules.length, 15);
  assert.equal(docs.lessons.length, 54);
  assert.equal(stats.quizQuestions, 27);
});

test("seed data: original course and lesson ids are preserved and unique", async () => {
  const { docs, source } = await loadSeed();
  assert.deepEqual(docs.courses.map((c) => c.courseId), ["1", "2", "3", "4", "5"]);
  const ids = docs.lessons.map((l) => l.lessonId);
  assert.equal(new Set(ids).size, 54);
  const original = source.lessons.flatMap((c) => c.steps.map((s) => s.id));
  assert.deepEqual(ids, original);
  assert.ok(ids.includes("c1-s0") && ids.includes("c5-s11"));
});

test("seed data: course fields (images, tags, ratings, outcomes) are carried over unchanged", async () => {
  const { docs, source } = await loadSeed();
  for (const card of source.courses) {
    const d = docs.courses.find((c) => c.courseId === card.id);
    const det = source.courseDetails.find((x) => x.id === card.id);
    assert.equal(d.image, card.image);
    assert.equal(d.title, card.title);
    assert.equal(d.tag, card.tag);
    assert.equal(d.rating, card.rating);
    assert.equal(d.learners, card.learners);
    assert.deepEqual(d.path, det.path);
    assert.equal(d.summary, det.summary);
    assert.equal(d.ratings, det.ratings);
    assert.equal(d.enrolled, det.enrolled);
  }
});

test("seed data: lesson content is lossless (public blocks + answer key rebuild the original exactly)", async () => {
  const { docs, source } = await loadSeed();
  for (const course of source.lessons) {
    for (const step of course.steps) {
      const doc = docs.lessons.find((l) => l.lessonId === step.id);
      assert.equal(doc.title, step.title);
      assert.equal(doc.meta, step.meta);
      assert.equal(doc.lead, step.lead);
      const rebuilt = doc.blocks.map((b) => {
        if (b.t !== "quiz") return b;
        const key = doc.quizKeys.find((k) => k.quizIndex === b.quizIndex);
        return { t: "quiz", question: b.question, options: b.options.map((o, i) => ({ text: o.text, ok: i === key.correctOption })), explain: key.explain };
      });
      // normalise key order/undefined by JSON round trip
      const norm = (x) => JSON.parse(JSON.stringify(x));
      const sortKeys = (o) => Array.isArray(o) ? o.map(sortKeys) : o && typeof o === "object" ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, sortKeys(o[k])])) : o;
      assert.deepEqual(sortKeys(norm(rebuilt)), sortKeys(norm(step.blocks)), `content of ${step.id} differs`);
    }
  }
});

test("seed data: modules link to the right lessons and every lesson belongs to a module", async () => {
  const { docs } = await loadSeed();
  for (const m of docs.modules) {
    for (const id of m.lessonIds) assert.equal(docs.lessons.find((l) => l.lessonId === id).moduleId, m.moduleId);
  }
  assert.equal(docs.modules.flatMap((m) => m.lessonIds).length, 54);
  const perCourse = docs.courses.map((c) => docs.lessons.filter((l) => l.courseId === c.courseId).length);
  assert.deepEqual(perCourse, [9, 12, 9, 12, 12]);
  assert.deepEqual(docs.courses.map((c) => c.lessonTotal), perCourse);
});

test("seed data: every quiz has exactly one key and public blocks never contain answers", async () => {
  const { docs } = await loadSeed();
  for (const l of docs.lessons) {
    const quizzes = l.blocks.filter((b) => b.t === "quiz");
    assert.equal(l.quizKeys.length, quizzes.length);
    const text = JSON.stringify(l.blocks);
    assert.ok(!/"ok"|"explain"|"correctOption"/.test(text), `answer leaked in ${l.lessonId}`);
    for (const k of l.quizKeys) assert.ok(Number.isInteger(k.correctOption) && k.correctOption >= 0);
  }
});

// ---------- quiz grading ----------
const blocks = [{ t: "quiz", quizIndex: 0, options: [{ text: "a" }, { text: "b" }, { text: "c" }] }, { t: "quiz", quizIndex: 1, options: [{ text: "x" }, { text: "y" }] }];
const keys = [{ quizIndex: 0, correctOption: 2, explain: "because c" }, { quizIndex: 1, correctOption: 0, explain: "because x" }];

test("quiz grading: correct and wrong answers are scored on the server", () => {
  const r = gradeAnswers(blocks, keys, [{ quizIndex: 0, selectedOption: 2 }, { quizIndex: 1, selectedOption: 1 }]);
  assert.equal(r.score, 1);
  assert.equal(r.totalQuestions, 2);
  assert.equal(r.results[0].correct, true);
  assert.equal(r.results[1].correct, false);
  assert.equal(r.results[1].correctOption, 0);
  assert.equal(r.results[1].explain, "because x");
});

test("quiz grading: rejects unknown question, out-of-range option and duplicates", () => {
  assert.throws(() => gradeAnswers(blocks, keys, [{ quizIndex: 9, selectedOption: 0 }]), HttpError);
  assert.throws(() => gradeAnswers(blocks, keys, [{ quizIndex: 1, selectedOption: 5 }]), HttpError);
  assert.throws(() => gradeAnswers(blocks, keys, [{ quizIndex: 0, selectedOption: 1 }, { quizIndex: 0, selectedOption: 2 }]), HttpError);
});

test("public lesson serializer strips any answer-like fields from quiz blocks", () => {
  const out = lessonPublic({ lessonId: "x", courseId: "1", moduleId: "m", order: 0, title: "t", blocks: [{ t: "quiz", quizIndex: 0, question: "q", options: [{ text: "a", ok: true }], explain: "e", correctOption: 0 }] });
  assert.deepEqual(out.blocks[0], { t: "quiz", quizIndex: 0, question: "q", options: [{ text: "a" }] });
});

// ---------- validation ----------
test("validators accept good input and reject bad or malicious input", () => {
  assert.equal(v.email("  Asha@Example.COM "), "asha@example.com");
  assert.throws(() => v.email("not-an-email"), HttpError);
  assert.throws(() => v.email({ $ne: null }), HttpError); // NoSQL injection attempt
  assert.throws(() => v.password("12345"), HttpError);
  assert.throws(() => v.password("      "), HttpError);
  assert.throws(() => v.password("x".repeat(73)), HttpError);
  assert.equal(v.password("secret1"), "secret1");
  assert.equal(v.id("c1-s0"), "c1-s0");
  assert.throws(() => v.id({ $gt: "" }), HttpError);
  assert.throws(() => v.id("../etc/passwd"), HttpError);
  assert.throws(() => v.int(1.5, "n"), HttpError);
  assert.throws(() => v.str(123, "Name"), HttpError);
});

test("computeProgress: percent and completion status", () => {
  assert.deepEqual(computeProgress(0, 9), { progressPercent: 0, status: "in_progress" });
  assert.deepEqual(computeProgress(3, 9), { progressPercent: 33, status: "in_progress" });
  assert.deepEqual(computeProgress(9, 9), { progressPercent: 100, status: "completed" });
  assert.deepEqual(computeProgress(0, 0), { progressPercent: 0, status: "in_progress" });
});

// ---------- config + db errors ----------
test("loadConfig rejects missing, short and placeholder secrets and missing URI", () => {
  assert.throws(() => loadConfig({}), /MONGODB_URI is missing[\s\S]*JWT_SECRET is missing/);
  assert.throws(() => loadConfig({ MONGODB_URI: "mongodb://x/y", JWT_SECRET: "short" }), /at least 32/);
  assert.throws(() => loadConfig({ MONGODB_URI: "mongodb://x/y", JWT_SECRET: "replace-with-a-long-random-string-at-least-32-characters" }), /placeholder/);
  const ok = loadConfig({ MONGODB_URI: "mongodb://127.0.0.1:27017/upskill", JWT_SECRET: "x".repeat(40) });
  assert.equal(ok.port, 5001);
});

test("connection errors are explained clearly and credentials are masked", () => {
  assert.equal(maskUri("mongodb://bob:pw@host/db"), "mongodb://***:***@host/db");
  const err = Object.assign(new Error("connect ECONNREFUSED 127.0.0.1:27017"), { name: "MongooseServerSelectionError" });
  const text = explainConnectionError(err, "mongodb://127.0.0.1:27017/upskill");
  assert.match(text, /Could not connect to MongoDB at mongodb:\/\/127\.0\.0\.1:27017\/upskill/);
  assert.match(text, /not appear to be running/);
  assert.match(text, /systemctl start mongod/);
});

// ---------- error handler ----------
function run(err) {
  const res = { statusCode: null, body: null, status(c) { this.statusCode = c; return this; }, json(b) { this.body = b; } };
  const orig = console.error; console.error = () => {};
  try { errorHandler(err, { method: "GET", originalUrl: "/x" }, res, () => {}); } finally { console.error = orig; }
  return res;
}
test("error handler: known errors keep their status, unknown errors never leak internals", () => {
  assert.equal(run(new HttpError(404, "nope")).statusCode, 404);
  const dup = run({ code: 11000, keyValue: { email: "a@b.c" }, message: "E11000 duplicate key error collection: upskill.users index: email_1" });
  assert.equal(dup.statusCode, 409);
  assert.ok(!JSON.stringify(dup.body).includes("E11000"));
  const boom = run(new Error("MongoServerError: secret internals at /srv/db.js:12"));
  assert.equal(boom.statusCode, 500);
  assert.ok(!JSON.stringify(boom.body).includes("secret internals"));
  assert.equal(run({ type: "entity.parse.failed" }).statusCode, 400);
});

// ---------- auth middleware (rejections happen before any database access) ----------
function callAuth(headers) {
  return new Promise((resolve) => {
    requireAuth(TEST_CONFIG)({ headers }, {}, (err) => resolve(err));
  });
}
test("requireAuth rejects missing, malformed, forged and expired tokens with 401", async () => {
  assert.equal((await callAuth({})).status, 401);
  assert.equal((await callAuth({ authorization: "Basic abc" })).status, 401);
  assert.equal((await callAuth({ authorization: "Bearer not.a.jwt" })).status, 401);
  const forged = jwt.sign({ sub: "507f1f77bcf86cd799439011" }, "some-other-secret-some-other-secret-123456");
  assert.equal((await callAuth({ authorization: "Bearer " + forged })).status, 401);
  const expired = jwt.sign({ sub: "507f1f77bcf86cd799439011" }, TEST_CONFIG.jwtSecret, { expiresIn: -10 });
  const e = await callAuth({ authorization: "Bearer " + expired });
  assert.equal(e.status, 401);
  assert.match(e.message, /expired/i);
  const none = jwt.sign({ sub: "507f1f77bcf86cd799439011" }, "", { algorithm: "none" });
  assert.equal((await callAuth({ authorization: "Bearer " + none })).status, 401);
});

// ---------- HTTP layer without a database ----------
async function withServer(fn) {
  const server = createApp(TEST_CONFIG).listen(0);
  await new Promise((r) => server.once("listening", r));
  try { await fn(`http://127.0.0.1:${server.address().port}`); } finally { await new Promise((r) => server.close(r)); }
}
test("HTTP: protected routes reject anonymous requests; bad input and unknown routes get proper errors", async () => {
  await withServer(async (base) => {
    for (const [method, url] of [["GET", "/api/auth/me"], ["GET", "/api/enrollments"], ["POST", "/api/enrollments"], ["GET", "/api/enrollments/1"], ["PATCH", "/api/enrollments/1/progress"], ["DELETE", "/api/enrollments"], ["POST", "/api/quizzes/c1-s2/submit"]]) {
      const r = await fetch(base + url, { method, headers: { "Content-Type": "application/json" }, body: method === "GET" || method === "DELETE" ? undefined : "{}" });
      assert.equal(r.status, 401, `${method} ${url}`);
      assert.ok((await r.json()).error.message);
    }
    const bad = await fetch(base + "/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "A", email: "nope", password: "123456" }) });
    assert.equal(bad.status, 400);
    const short = await fetch(base + "/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Asha", email: "a@b.co", password: "123" }) });
    assert.equal(short.status, 400);
    const inj = await fetch(base + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: { $ne: null }, password: { $ne: null } }) });
    assert.equal(inj.status, 400);
    const broken = await fetch(base + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{oops" });
    assert.equal(broken.status, 400);
    const nf = await fetch(base + "/api/does-not-exist");
    assert.equal(nf.status, 404);
  });
});


function callOptionalAuth(headers) {
  return new Promise((resolve) => { optionalAuth(TEST_CONFIG)({ headers }, {}, (err) => resolve(err || null)); });
}
test("optionalAuth allows anonymous public chat but rejects an invalid supplied token", async () => {
  assert.equal(await callOptionalAuth({}), null);
  assert.equal((await callOptionalAuth({ authorization: "Bearer not.a.jwt" })).status, 401);
});
