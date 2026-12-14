import mongoose from "mongoose";

// One document per course. `courseId` is the original id ("1".."5") used by the frontend
// in URLs (#c1) and progress, so it is kept exactly as it was.
const courseSchema = new mongoose.Schema(
  {
    courseId: { type: String, required: true, unique: true, trim: true },
    order: { type: Number, required: true, index: true },
    title: { type: String, required: true, trim: true },
    tag: { type: String, required: true, trim: true },
    summary: { type: String, default: "" },
    image: { type: String, required: true },          // path inside public/ (e.g. /assets/1.webp) – never binary data
    alt: { type: String, default: "" },
    // Display strings are kept exactly as in the original project (e.g. "1.1M", "(3,18,066 ratings)")
    rating: { type: String, required: true },
    ratings: { type: String, default: "" },
    learners: { type: String, default: "" },
    enrolled: { type: String, default: "" },
    path: {
      text: { type: String, default: "" },
      outcomes: { type: [String], default: [] },
    },
    includes: { type: [String], default: [] },
    moduleCount: { type: Number, required: true, min: 0 },
    // Number of real lesson steps stored in the `lessons` collection (the progress denominator)
    lessonTotal: { type: Number, required: true, min: 0 },
  },
  { timestamps: true, collection: "courses" }
);

export default mongoose.models.Course || mongoose.model("Course", courseSchema);
