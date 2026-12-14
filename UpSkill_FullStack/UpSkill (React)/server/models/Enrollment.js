import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    courseId: { type: String, required: true },                       // convenience copy of Course.courseId
    enrolledAt: { type: Date, default: Date.now },
    completedLessonIds: { type: [String], default: [] },
    totalLessons: { type: Number, required: true, min: 0 },
    lastLessonId: { type: String, default: null },
    progressPercent: { type: Number, default: 0, min: 0, max: 100 },
    status: { type: String, enum: ["in_progress", "completed"], default: "in_progress" },
    lastAccessedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: "enrollments" }
);

// A user can be enrolled in a course only once.
enrollmentSchema.index({ user: 1, course: 1 }, { unique: true });
enrollmentSchema.index({ user: 1, lastAccessedAt: -1 });

export function computeProgress(completedCount, total) {
  const percent = total > 0 ? Math.min(100, Math.round((completedCount / total) * 100)) : 0;
  return { progressPercent: percent, status: total > 0 && completedCount >= total ? "completed" : "in_progress" };
}

export default mongoose.models.Enrollment || mongoose.model("Enrollment", enrollmentSchema);
