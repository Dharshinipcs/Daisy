// Shapes returned by the API. The frontend renders these directly, so they deliberately stay
// close to the structures of the original src/data/*.js files.

export const courseCard = (c) => ({
  id: c.courseId, image: c.image, alt: c.alt, tag: c.tag, title: c.title,
  rating: c.rating, learners: c.learners, modules: c.moduleCount, lessonTotal: c.lessonTotal,
});

export const courseDetail = (c) => ({
  id: c.courseId, order: c.order, tag: c.tag, title: c.title, summary: c.summary,
  rating: c.rating, ratings: c.ratings, learners: c.learners, enrolled: c.enrolled,
  image: c.image, alt: c.alt, path: c.path, includes: c.includes,
  moduleCount: c.moduleCount, lessonTotal: c.lessonTotal,
});

// Quiz blocks are stored without answers, so a lesson can be returned exactly as stored.
// Defensive copy anyway: strip anything that looks like an answer key from every block.
function publicBlock(b) {
  if (b && b.t === "quiz") {
    return { t: "quiz", quizIndex: b.quizIndex, question: b.question, options: (b.options || []).map((o) => ({ text: o.text })) };
  }
  return b;
}

export const lessonPublic = (l) => ({
  id: l.lessonId, courseId: l.courseId, moduleId: l.moduleId, order: l.order,
  title: l.title, sub: l.sub, meta: l.meta, lead: l.lead,
  blocks: (l.blocks || []).map(publicBlock),
});

export const modulePublic = (m, outlineItems = []) => ({
  id: m.moduleId, courseId: m.courseId, order: m.order, title: m.title,
  count: m.countLabel, open: !!m.open,
  syllabus: m.syllabus, // summary lessons (title / type / description) shown on Course Details
  lessons: outlineItems.map((i) => ({ id: i.lessonId, title: i.title, sub: i.sub })),
});

export const enrollmentPublic = (e) => ({
  courseId: e.courseId,
  enrolledAt: e.enrolledAt,
  completedLessonIds: e.completedLessonIds,
  totalLessons: e.totalLessons,
  lastLessonId: e.lastLessonId,
  progressPercent: e.progressPercent,
  status: e.status,
  lastAccessedAt: e.lastAccessedAt,
});
