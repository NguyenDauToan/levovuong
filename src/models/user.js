import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String },
    avatar: { type: String },

    // Personal info
    studentId: { type: String },
    dob: { type: Date },
    gender: { type: String },
    nationality: { type: String },

    // Contact
    phone: { type: String },
    permanentAddress: { type: String },
    temporaryAddress: { type: String },

    // Academic info
    program: { type: String },
    major: { type: String },
    course: { type: String },
    advisor: { type: String },

    // Education background
    bachelor: { type: String },
    bachelorYear: { type: String },
    bachelorGPA: { type: String },
    englishLevel: { type: String },

    role: { type: String, default: "student" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
