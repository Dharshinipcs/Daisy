// Converts the frontend's static data (src/data/courses.js + src/data/lessons.js) into the
// documents stored in MongoDB. Pure functions: no database access, so it can be dry-run and tested.
//
// SOURCE OF TRUTH for lesson records = the detailed outline + steps in lessons.js (as requested).
// courses.js "syllabus" summaries are kept on the module documents unchanged (shown on Course Details),
// and every difference between the two is returned in `report.discrepancies`, never silently dropped.

const clone = (x) => JSON.parse(JSON.stringify(x));

export function buildSeedDocuments({ courses, courseDetails, courseIncludes, lessons }) {
  const out = { courses: [], modules: [], lessons: [] };
  const discrepancies = [];
  const errors = [];

  courses.forEach((card, courseIdx) => {
    const detail = courseDetails.find((d) => d.id === card.id);
    const lessonCourse = lessons.find((l) => l.id === card.id);
    if (!detail) { errors.push(`Course ${card.id}: no entry in courseDetails`); return; }
    if (!lessonCourse) { errors.push(`Course ${card.id}: no entry in lessons.js`); return; }

    const stepsById = new Map(lessonCourse.steps.map((s) => [s.id, s]));
    if (stepsById.size !== lessonCourse.steps.length) errors.push(`Course ${card.id}: duplicate step ids`);

    const outlineIds = lessonCourse.outline.flatMap((m) => m.items.map((i) => i.id));
    const stepIds = lessonCourse.steps.map((s) => s.id);
    if (JSON.stringify(outlineIds) !== JSON.stringify(stepIds)) errors.push(`Course ${card.id}: outline items and steps differ in id/order`);

    for (const k of ["tag", "title", "rating"]) {
      if (card[k] !== detail[k]) discrepancies.push(`Course ${card.id}: "${k}" differs between card ("${card[k]}") and details ("${detail[k]}")`);
    }
    if (lessonCourse.title !== detail.title) discrepancies.push(`Course ${card.id}: title differs between details and lessons.js`);

    if (detail.modules.length !== lessonCourse.outline.length) {
      discrepancies.push(`Course ${card.id}: ${detail.modules.length} modules in summary vs ${lessonCourse.outline.length} in lesson outline`);
    }
    if (card.modules !== lessonCourse.outline.length) discrepancies.push(`Course ${card.id}: card says ${card.modules} modules, outline has ${lessonCourse.outline.length}`);

    const realLessonTotal = lessonCourse.steps.length;
    if (detail.lessonTotal !== realLessonTotal) {
      discrepancies.push(`Course ${card.id}: lessonTotal ${detail.lessonTotal} in courses.js vs ${realLessonTotal} lesson steps`);
    }

    out.courses.push({
      courseId: card.id,
      order: courseIdx + 1,
      title: card.title,
      tag: card.tag,
      summary: detail.summary,
      image: card.image,
      alt: card.alt,
      rating: card.rating,
      ratings: detail.ratings,
      learners: card.learners,
      enrolled: detail.enrolled,
      path: clone(detail.path),
      includes: clone(courseIncludes),
      moduleCount: lessonCourse.outline.length,
      lessonTotal: realLessonTotal,
    });

    let lessonOrder = 0;
    lessonCourse.outline.forEach((outlineModule, mIdx) => {
      const summary = detail.modules[mIdx];
      const moduleId = `c${card.id}-m${mIdx + 1}`;
      if (summary && summary.title.trim() !== outlineModule.title.trim()) {
        discrepancies.push(`Module ${moduleId}: title "${summary.title.trim()}" (summary) vs "${outlineModule.title.trim()}" (outline)`);
      }
      const summaryTitles = summary ? summary.lessons.map((l) => l.title) : [];
      const outlineTitles = outlineModule.items.map((i) => i.title);
      if (summary && summary.lessons.length !== outlineModule.items.length) {
        discrepancies.push(`Module ${moduleId}: summary lists ${summary.lessons.length} lessons ("${summary.count}") but the detailed outline has ${outlineModule.items.length} lesson steps`);
      }
      const onlyOutline = outlineTitles.filter((t) => !summaryTitles.includes(t));
      if (summary && onlyOutline.length) {
        discrepancies.push(`Module ${moduleId}: lesson titles differ between summary and outline (outline titles used for lesson records): ${JSON.stringify(onlyOutline)}`);
      }

      out.modules.push({
        moduleId,
        courseId: card.id,
        order: mIdx + 1,
        title: outlineModule.title.trim(),
        countLabel: summary ? summary.count : "",
        open: summary ? !!summary.open : mIdx === 0,
        syllabus: summary ? clone(summary.lessons) : [],
        lessonIds: outlineModule.items.map((i) => i.id),
      });

      outlineModule.items.forEach((item) => {
        const step = stepsById.get(item.id);
        if (!step) { errors.push(`Lesson ${item.id}: listed in outline but no step content`); return; }
        if (step.title !== item.title) discrepancies.push(`Lesson ${item.id}: title differs between outline ("${item.title}") and step ("${step.title}")`);

        // Split every quiz block into a public part (no answers) and a secret key.
        let quizIndex = 0;
        const quizKeys = [];
        const blocks = step.blocks.map((b) => {
          if (b.t !== "quiz") return clone(b);
          const idx = quizIndex++;
          const correct = b.options.map((o, i) => (o.ok ? i : -1)).filter((i) => i >= 0);
          if (correct.length !== 1) errors.push(`Lesson ${item.id} quiz ${idx}: expected exactly 1 correct option, found ${correct.length}`);
          quizKeys.push({ quizIndex: idx, correctOption: correct[0], explain: b.explain || "" });
          return { t: "quiz", quizIndex: idx, question: b.question, options: b.options.map((o) => ({ text: o.text })) };
        });

        out.lessons.push({
          lessonId: item.id,
          courseId: card.id,
          moduleId,
          order: lessonOrder++,
          title: step.title,
          sub: item.sub || "",
          meta: step.meta || "",
          lead: step.lead || "",
          blocks,
          quizKeys,
        });
      });
    });
  });

  const stats = {
    courses: out.courses.length,
    modules: out.modules.length,
    lessons: out.lessons.length,
    quizQuestions: out.lessons.reduce((n, l) => n + l.quizKeys.length, 0),
    blockTypes: out.lessons.flatMap((l) => l.blocks).reduce((m, b) => ((m[b.t] = (m[b.t] || 0) + 1), m), {}),
  };
  return { docs: out, stats, discrepancies, errors };
}
