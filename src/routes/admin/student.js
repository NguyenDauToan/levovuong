// src/routes/admin/student.js
import express from "express";
import { verifyToken, verifyRole } from "../../middleware/auth.js";
import User from "../../models/user.js";

const router = express.Router();

// Chỉ admin mới truy cập
router.use(verifyToken, verifyRole(["admin", "teacher"]));

// GET /api/admin/students?search=... => danh sách học viên
router.get("/", async (req, res) => {
  try {
    const { search } = req.query;
    let query = { role: "student" }; // chỉ lấy student
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { studentId: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    const students = await User.find(query).sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// POST /api/admin/students => thêm học viên mới
router.post("/", async (req, res) => {
  try {
    const {
      name,
      email,
      studentId,
      program,
      major,
      course,
      phone,
      role = "student",
    } = req.body;

    const newStudent = new User({
      name,
      email,
      studentId,
      program,
      major,
      course,
      phone,
      role,
      isActive: true,
    });

    await newStudent.save();
    res.status(201).json(newStudent);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/admin/students/:id => cập nhật học viên
router.put("/:id", async (req, res) => {
  try {
    const updatedStudent = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updatedStudent) return res.status(404).json({ message: "Không tìm thấy học viên" });
    res.json(updatedStudent);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/admin/students/:id => xóa học viên
router.delete("/:id", async (req, res) => {
  try {
    const deletedStudent = await User.findByIdAndDelete(req.params.id);
    if (!deletedStudent) return res.status(404).json({ message: "Không tìm thấy học viên" });
    res.json({ message: "Xóa học viên thành công" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

export default router;
