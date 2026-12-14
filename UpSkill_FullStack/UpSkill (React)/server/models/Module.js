import mongoose from "mongoose";

const syllabusItemSchema = new mongoose.Schema(
  { title: String, type: { type: String }, description: String }, // "type" must be declared as a nested path
  { _id: false }
);

const moduleSchema = new mongoose.Schema(
  {
    moduleId: { type: String, required: true, unique: true },        // e.g. "c1-m1"
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    courseId: { type: String, required: true },
    order: { type: Number, required: true, min: 1 },
    title: { type: String, required: true, trim: true },
    // Summary shown on the Course Details page, kept exactly as in the original courses.js
    countLabel: { type: String, default: "" },                        // e.g. "3 lessons"
    open: { type: Boolean, default: false },                          // first module is expanded by default
    syllabus: { type: [syllabusItemSchema], default: [] },
    // Real lesson ids of this module, in order (from the detailed lesson outline)
    lessonIds: { type: [String], default: [] },
  },
  { timestamps: true, collection: "modules" }
);

moduleSchema.index({ courseId: 1, order: 1 }, { unique: true });
moduleSchema.index({ course: 1 });

export default mongoose.models.Module || mongoose.model("Module", moduleSchema);
