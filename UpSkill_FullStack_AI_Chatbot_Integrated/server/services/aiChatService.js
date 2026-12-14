import Course from "../models/Course.js";
import Module from "../models/Module.js";
import Lesson from "../models/Lesson.js";
import Enrollment from "../models/Enrollment.js";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const cleanText = (value, max = 1800) => String(value ?? "").replace(/\s+/g, " ").slice(0, max);
const publicLessonContent = (lesson) => (lesson.blocks || []).filter((b) => b && b.t !== "quiz").slice(0, 12).map((b) => {
  if (b.t === "p" || b.t === "article") return cleanText(b.text || b.content || b.title, 900);
  if (b.t === "points") return (b.items || []).slice(0, 8).map((x) => cleanText(typeof x === "string" ? x : x.text, 250));
  if (b.t === "code") return cleanText(b.text || b.code, 500);
  return cleanText(b.title || b.description || b.text, 350);
}).filter(Boolean);

export async function retrieveChatContext({ message, user }) {
  const normalized = message.toLowerCase();
  const terms = [...new Set((normalized.match(/[a-z0-9+#.-]{3,}/g) || []).filter((w) => !["the", "and", "for", "how", "what", "with", "from", "are", "can", "you", "about", "course", "courses"].includes(w)))].slice(0, 8);
  const personalIntent = /\b(my|mine|i am|i'm|i have|am i|enrolled|completed|remaining|next lesson)\b/.test(normalized);
  const recommendIntent = /\b(recommend|recommendation|suggest|suggestion)\b/.test(normalized);
  const catalogIntent = /available courses|all courses|list courses|course catalog|course catalogue/.test(normalized);
  const moduleIntent = /module|syllabus|topic|sequence|curriculum/.test(normalized);
  const lessonIntent = /lesson|content|explain|teach|what will i learn|learning material/.test(normalized);

  let personalEnrollments = [];
  if (user && personalIntent) {
    personalEnrollments = await Enrollment.find({ user: user._id }).sort({ lastAccessedAt: -1 }).limit(20).lean();
  }
  let courses = await Course.find().sort({ order: 1 }).lean();
  if (user && personalIntent) {
    const enrolledIds = new Set(personalEnrollments.map((e) => e.courseId));
    courses = courses.filter((c) => enrolledIds.has(c.courseId));
  } else if (recommendIntent && user?.interest) {
    const interestRegex = new RegExp(escapeRegex(user.interest), "i");
    const interested = courses.filter((c) => interestRegex.test([c.title, c.tag, c.summary, ...(c.path?.outcomes || [])].join(" ")));
    courses = (interested.length ? interested : courses).slice(0, 3);
  } else if (!catalogIntent && terms.length) {
    const regex = new RegExp(terms.map(escapeRegex).join("|"), "i");
    const matched = courses.filter((c) => regex.test([c.title, c.tag, c.summary, ...(c.path?.outcomes || [])].join(" ")));
    if (matched.length) courses = matched.slice(0, 3);
    else courses = courses.slice(0, 3);
  } else if (!catalogIntent) {
    courses = courses.slice(0, 3);
  }
  const courseIds = courses.map((c) => c.courseId);
  const context = {
    courses: courses.map((c) => ({ id: c.courseId, title: cleanText(c.title, 150), description: cleanText(c.summary, 450), category: cleanText(c.tag, 100), rating: cleanText(c.rating, 40), ratings: cleanText(c.ratings, 60), lessonCount: c.lessonTotal, moduleCount: c.moduleCount, learningOutcomes: (c.path?.outcomes || []).slice(0, 8).map((x) => cleanText(x, 180)) })),
    modules: [],
    lessons: [],
    applicationBehavior: { enrollment: "The Courses and Course Details pages require login. Open a course and select ENROLL ME to begin; opening its first lesson creates the enrollment record automatically. The assistant itself is read-only and cannot enroll or change progress." },
  };
  if (recommendIntent && user?.interest) context.recommendationPreference = cleanText(user.interest, 100);
  if (moduleIntent && courseIds.length) {
    const modules = await Module.find({ courseId: { $in: courseIds } }).sort({ courseId: 1, order: 1 }).limit(12).lean();
    context.modules = modules.map((m) => ({ courseId: m.courseId, title: cleanText(m.title, 140), order: m.order, topics: (m.syllabus || []).slice(0, 8).map((s) => cleanText(s.title, 150)), lessonIds: (m.lessonIds || []).slice(0, 12) }));
  }
  if (lessonIntent && courseIds.length) {
    const lessons = await Lesson.find({ courseId: { $in: courseIds } }).sort({ courseId: 1, order: 1 }).limit(15).lean();
    context.lessons = lessons.map((l) => ({ courseId: l.courseId, moduleId: l.moduleId, id: l.lessonId, title: cleanText(l.title, 150), order: l.order, summary: cleanText(l.lead, 400), content: publicLessonContent(l) }));
  }
  if (user && personalIntent) {
    const enrolledIds = personalEnrollments.map((e) => e.courseId);
    const enrolledCourses = await Course.find({ courseId: { $in: enrolledIds } }).lean();
    const [enrolledLessons] = await Promise.all([Lesson.find({ courseId: { $in: enrolledIds } }).sort({ courseId: 1, order: 1 }).lean()]);
    const names = new Map(enrolledCourses.map((c) => [c.courseId, c.title]));
    const lessonLists = new Map();
    for (const lesson of enrolledLessons) { const list = lessonLists.get(lesson.courseId) || []; list.push(lesson); lessonLists.set(lesson.courseId, list); }
    context.personal = { learnerInterest: cleanText(user.interest, 100), enrollments: personalEnrollments.map((e) => {
      const completed = e.completedLessonIds || [];
      const next = (lessonLists.get(e.courseId) || []).find((lesson) => !completed.includes(lesson.lessonId));
      return { courseId: e.courseId, courseTitle: cleanText(names.get(e.courseId) || "Course", 150), progressPercent: e.progressPercent, status: e.status, completedLessons: completed.length, totalLessons: e.totalLessons, remainingLessons: Math.max(0, e.totalLessons - completed.length), nextLessonId: next?.lessonId || null, nextLessonTitle: next?.title || null };
    }) };
  }
  return context;
}
