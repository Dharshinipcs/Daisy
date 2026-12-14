import { badRequest } from "./httpError.js";

// Grades submitted answers against the secret answer key.
//   quizBlocks : the public quiz blocks of the lesson ({ quizIndex, options })
//   quizKeys   : [{ quizIndex, correctOption, explain }]  (never leaves the server before submission)
//   answers    : [{ quizIndex, selectedOption }]            (already type-checked)
export function gradeAnswers(quizBlocks, quizKeys, answers) {
  const blocks = new Map(quizBlocks.map((b) => [b.quizIndex, b]));
  const keys = new Map(quizKeys.map((k) => [k.quizIndex, k]));
  const seen = new Set();
  const results = answers.map((a) => {
    const block = blocks.get(a.quizIndex);
    const key = keys.get(a.quizIndex);
    if (!block || !key) throw badRequest(`This lesson has no quiz question number ${a.quizIndex}.`);
    if (seen.has(a.quizIndex)) throw badRequest(`Question ${a.quizIndex} was answered more than once.`);
    seen.add(a.quizIndex);
    if (a.selectedOption < 0 || a.selectedOption >= block.options.length) throw badRequest(`Option ${a.selectedOption} does not exist for question ${a.quizIndex}.`);
    return {
      quizIndex: a.quizIndex,
      selectedOption: a.selectedOption,
      correct: a.selectedOption === key.correctOption,
      correctOption: key.correctOption,
      explain: key.explain,
    };
  });
  return { results, score: results.filter((r) => r.correct).length, totalQuestions: results.length };
}
