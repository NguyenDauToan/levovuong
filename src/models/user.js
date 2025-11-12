// models/user.js
import mongoose from "mongoose";

const ROLES = ["student", "teacher", "admin"];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String },
    avatar: { type: String },

    // Thông tin chung
    studentId: { type: String },
    dob: { type: Date },
    gender: { type: String },
    nationality: { type: String },

    phone: { type: String },
    permanentAddress: { type: String },
    temporaryAddress: { type: String },

    program: { type: String },
    major: { type: String },
    course: { type: String },
    advisor: { type: String },

    bachelor: { type: String },
    bachelorYear: { type: String },
    bachelorGPA: { type: String },
    englishLevel: { type: String },

    // Thông tin giảng viên
    title: { type: String },       // Tiến sĩ, PGS.TS., ...
    department: { type: String },  // Khoa/Bộ môn
    initials: { type: String },    // PTD

    role: { type: String, enum: ROLES, default: "student" },
    isActive: { type: Boolean, default: true },
    lastActive: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
export { ROLES };
