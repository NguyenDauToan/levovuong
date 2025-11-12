// routes/auth.js
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User, { ROLES } from "../models/user.js";
import { verifyToken, verifyRole } from "../middleware/auth.js";

const router = express.Router();

// ---------------- Đăng ký ----------------
router.post("/register", async (req, res) => {
  try {
    let { name, email, password, role, title, department, initials, phone } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Thiếu name, email hoặc password" });
    }

    email = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "Email đã tồn tại" });

    if (String(password).length < 6) {
      return res.status(400).json({ message: "Mật khẩu tối thiểu 6 ký tự" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Chỉ cho phép 'student' hoặc 'teacher' khi tự đăng ký
    const allowedAtSignup = ["student", "teacher"];
    const safeRole = allowedAtSignup.includes(role) ? role : "student";

    const newUser = await User.create({
      name: String(name).trim(),
      email,
      password: hashedPassword,
      role: safeRole,
      ...(safeRole === "teacher"
        ? {
            // nhận kèm thông tin giảng viên ngay lúc đăng ký
            title: title?.toString().trim() || undefined,
            department: department?.toString().trim() || undefined,
            initials: initials?.toString().trim() || undefined,
            phone: phone?.toString().trim() || undefined,
          }
        : {}),
    });

    const token = jwt.sign(
      { id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const { password: pw, ...userData } = newUser._doc;
    res.status(201).json({ token, user: userData, message: "Đăng ký thành công" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ---------------- Đăng nhập ----------------
router.post("/login", async (req, res) => {
  try {
    let { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: "Thiếu email hoặc password" });
    }
    email = String(email).trim().toLowerCase();

    const foundUser = await User.findOne({ email });
    if (!foundUser) return res.status(400).json({ message: "Email không tồn tại" });
    if (!foundUser.isActive) return res.status(403).json({ message: "Tài khoản bị chặn" });

    const isMatch = await bcrypt.compare(password, foundUser.password);
    if (!isMatch) return res.status(400).json({ message: "Sai mật khẩu" });

    const token = jwt.sign(
      { id: foundUser._id, name: foundUser.name, email: foundUser.email, role: foundUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const { password: pw, ...userData } = foundUser._doc;
    res.json({ token, user: userData });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ---------------- Thông tin người dùng hiện tại ----------------
router.get("/me", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "Không tìm thấy user" });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ---------------- Cập nhật hồ sơ ----------------
router.put("/update", verifyToken, async (req, res) => {
  try {
    const {
      // chung
      name, phone, avatar, dob, gender, nationality,
      permanentAddress, temporaryAddress,
      program, major, course, advisor,
      bachelor, bachelorYear, bachelorGPA, englishLevel,
      school, level, grade,
      // giảng viên
      title, department, initials,
    } = req.body || {};

    // Không cho đổi role tại endpoint này
    const payload = {
      name, phone, avatar, dob, gender, nationality,
      permanentAddress, temporaryAddress,
      program, major, course, advisor,
      bachelor, bachelorYear, bachelorGPA, englishLevel,
      school, level, grade,
      title, department, initials,
    };

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      payload,
      { new: true }
    ).select("-password");

    if (!updatedUser) return res.status(404).json({ message: "Không tìm thấy user" });
    res.json({ user: updatedUser, message: "Cập nhật hồ sơ thành công" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ---------------- Đăng xuất ----------------
router.post("/logout", (req, res) => {
  res.clearCookie("token");
  return res.status(200).json({ message: "Đăng xuất thành công" });
});

// ---------------- Chỉ admin mới set role ----------------
router.put(
  "/admin/set-role/:userId",
  verifyToken,
  verifyRole("admin"),
  async (req, res) => {
    try {
      const { role } = req.body || {};
      if (!role) return res.status(400).json({ message: "Thiếu role" });
      if (!ROLES.includes(role)) return res.status(400).json({ message: "Role không hợp lệ" });

      const updated = await User.findByIdAndUpdate(
        req.params.userId,
        { role },
        { new: true }
      ).select("-password");

      if (!updated) return res.status(404).json({ message: "Không tìm thấy user" });
      res.json({ user: updated, message: "Cập nhật role thành công" });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

export default router;
