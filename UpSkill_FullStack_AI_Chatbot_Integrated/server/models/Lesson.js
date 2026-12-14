import mongoose from "mongoose";

// Correct answers live ONLY here, in a field that is excluded from every query by default
// (`select: false`). It is read explicitly (".select('+quizKeys')") by the quiz-submit
// endpoint and never copied into API responses for lessons.
const quizKeySchema = new mongoose.Schema(
  {
    quizIndex: { type: Number, required: true },
    correctOption: { type: Number, required: true },
    explain: { type: String, default: "" },
  },
  { _id: false }
);

const lessonSchema = new mongoose.Schema(
  {
    lessonId: { type: String, required: true, unique: true },         // original id, e.g. "c1-s0"
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    courseId: { type: String, required: true },
    module: { type: mongoose.Schema.Types.ObjectId, ref: "Module", required: true },
    moduleId: { type: String, required: true },
    order: { type: Number, required: true, min: 0 },                  // position inside the course (0-based)
    title: { type: String, required: true, trim: true },
    sub: { type: String, default: "" },                               // outline subtitle, e.g. "Reading · 6 min"
    meta: { type: String, default: "" },
    lead: { type: String, default: "" },
    // Content blocks: p | code | points | video | article | resource | quiz.
    // Quiz blocks are stored WITHOUT answers: { t:"quiz", quizIndex, question, options:[{ text }] }
    blocks: { type: [mongoose.Schema.Types.Mixed], default: [] },
    quizKeys: { type: [quizKeySchema], default: [], select: false },
  },
  { timestamps: true, collection: "lessons" }
);

lessonSchema.index({ courseId: 1, order: 1 }, { unique: true });
lessonSchema.index({ moduleId: 1, order: 1 });

export default mongoose.models.Lesson || mongoose.model("Lesson", lessonSchema);
