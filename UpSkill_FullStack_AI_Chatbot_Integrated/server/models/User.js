import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true, maxlength: 80 },
    email: {
      type: String, required: [true, "Email is required"], unique: true,
      lowercase: true, trim: true, maxlength: 254,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Email is not valid"],
    },
    // bcrypt hash only. `select: false` keeps it out of every query unless explicitly requested.
    passwordHash: { type: String, required: true, select: false },
    interest: { type: String, trim: true, maxlength: 100, default: "" },
  },
  { timestamps: true, collection: "users" }
);

// Whatever happens, never serialise the hash.
userSchema.set("toJSON", {
  transform(_doc, ret) {
    ret.id = String(ret._id);
    delete ret._id; delete ret.__v; delete ret.passwordHash;
    return ret;
  },
});

export default mongoose.models.User || mongoose.model("User", userSchema);
