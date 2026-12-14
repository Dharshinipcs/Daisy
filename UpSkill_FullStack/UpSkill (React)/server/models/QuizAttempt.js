import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
  {
    quizIndex: { type: Number, required: true },
    selectedOption: { type: Number, required: true },
    correct: { type: Boolean, required: true },
  },
  { _id: false }
);

// One document per quiz submission. Only what is needed is stored: no answer key, no explanations.
const quizAttemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    courseId: { type: String, required: true },
    lesson: { type: mongoose.Schema.Types.ObjectId, ref: "Lesson", required: true },
    lessonId: { type: String, required: true },
    answers: { type: [answerSchema], default: [] },
    score: { type: Number, required: true, min: 0 },
    totalQuestions: { type: Number, required: true, min: 1 },
    attemptedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: "quizAttempts" }
);

quizAttemptSchema.index({ user: 1, lesson: 1, attemptedAt: -1 });
quizAttemptSchema.index({ user: 1, course: 1 });

export default mongoose.models.QuizAttempt || mongoose.model("QuizAttempt", quizAttemptSchema);
