import Lesson from "../models/Lesson.js";
import QuizAttempt from "../models/QuizAttempt.js";
import { asyncHandler, badRequest, notFound } from "../utils/httpError.js";
import * as v from "../utils/validate.js";
import { gradeAnswers } from "../utils/quiz.js";

// POST /api/quizzes/:lessonId/submit
// Body: { answers: [{ quizIndex: 0, selectedOption: 2 }, ...] }  (1..n questions of that lesson)
// The answer key is loaded here, on the server, and only revealed in the response AFTER grading.
export const submitQuiz = asyncHandler(async (req, res) => {
  const lessonId = v.id(req.params.lessonId, "lesson id");
  const body = v.requireObject(req.body);
  if (!Array.isArray(body.answers) || body.answers.length < 1 || body.answers.length > 50) {
    throw badRequest("answers must be a list of 1 to 50 answers.");
  }
  const answers = body.answers.map((a, i) => {
    v.requireObject(a);
    return { quizIndex: v.int(a.quizIndex, `answers[${i}].quizIndex`, { max: 200 }), selectedOption: v.int(a.selectedOption, `answers[${i}].selectedOption`, { max: 50 }) };
  });

  const lesson = await Lesson.findOne({ lessonId }).select("+quizKeys").lean();
  if (!lesson) throw notFound("Lesson not found.");
  const quizBlocks = lesson.blocks.filter((b) => b.t === "quiz");
  if (!quizBlocks.length) throw badRequest("This lesson has no quiz.");

  const { results, score, totalQuestions } = gradeAnswers(quizBlocks, lesson.quizKeys || [], answers);

  const attempt = await QuizAttempt.create({
    user: req.user._id,
    course: lesson.course,
    courseId: lesson.courseId,
    lesson: lesson._id,
    lessonId: lesson.lessonId,
    answers: results.map(({ quizIndex, selectedOption, correct }) => ({ quizIndex, selectedOption, correct })),
    score,
    totalQuestions,
  });

  res.status(201).json({ attemptId: String(attempt._id), lessonId, score, totalQuestions, results });
});
