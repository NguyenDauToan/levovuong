// src/routes/admin/teacher.js
import express from "express";
import { verifyToken, verifyRole } from "../../middleware/auth.js";
import User from "../../models/user.js";
import multer from "multer";
import Document from "../../models/documentModel.js";
import path from "path";
import fs from "fs";
import Notification from "../../models/notificationModel.js";

const router = express.Router();

// GET /api/admin/teachers?search=&page=&limit=
router.get("/", verifyToken, verifyRole("admin", "teacher"), async (req, res) => {
  const { search = "", page = 1, limit = 20 } = req.query;

  const q = {
    role: "teacher",
    ...(search
      ? {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { department: { $regex: search, $options: "i" } },
          { title: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
          { initials: { $regex: search, $options: "i" } },
        ],
      }
      : {}),
  };

  const skip = (Number(page) - 1) * Number(limit);

  const [itemsRaw, total] = await Promise.all([
    User.find(q)
      .select(
        "_id name email phone avatar department title initials role isActive lastActive createdAt updatedAt"
      )
      .sort({ name: 1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    User.countDocuments(q),
  ]);

  // nếu thiếu initials thì tự tính từ name
  const items = itemsRaw.map((u) => ({
    ...u,
    initials:
      u.initials ||
      (u.name || "")
        .trim()
        .split(/\s+/)
        .map((s) => s[0]?.toUpperCase() || "")
        .join("")
        .slice(-3),
  }));

  res.json({
    items,
    pagination: { total, page: Number(page), limit: Number(limit) },
  });
});
router.delete("/:id", verifyToken, verifyRole("admin"), async (req, res) => {
  const { id } = req.params;

  const user = await User.findById(id).select("_id role email name");
  if (!user) return res.status(404).json({ message: "Không tìm thấy user" });
  if (user.role !== "teacher") {
    return res.status(400).json({ message: "Chỉ được xóa tài khoản giáo viên" });
  }

  await User.deleteOne({ _id: id });
  res.json({ message: "Đã xóa giảng viên", id });
});
const ensureDir = (dir) => { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); };
const uploadDir = path.join(process.cwd(), "uploads", "teacher");
ensureDir(uploadDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/[^\w\-]+/g, "_");
    cb(null, `${Date.now()}_${base}${ext}`);
  },
});
const upload = multer({ storage });
router.post(
  "/:studentId/documents",
  verifyToken,
  verifyRole("teacher", "admin"),
  upload.single("file"),
  async (req, res) => {
    try {
      const { studentId } = req.params;
      const { name, type, statusText } = req.body;

      const student = await User.findById(studentId).select("_id role name email");
      if (!student) return res.status(404).json({ message: "Không tìm thấy sinh viên" });
      if (student.role !== "student") return res.status(400).json({ message: "user đích không phải sinh viên" });
      if (!req.file) return res.status(400).json({ message: "Thiếu file" });

      const fileUrl = `/uploads/teacher/${req.file.filename}`;
      const docData = {
        name: name || req.file.originalname,
        type: type || "teacher_upload",
        fileUrl,
        status: "approved",
        statusText: statusText || "",
        userId: student._id,
        uploadedBy: req.user.id,
        uploadDate: new Date(),
      };

      const notifData = {
        userId: student._id,
        title: "Giảng viên đã gửi tài liệu",
        content: `${req.user.name || "Giảng viên"} đã gửi: ${name || req.file.originalname}${statusText ? " – " + statusText : ""}`,
        type: "info",
        unread: true,
      };

      const [doc] = await Promise.all([
        Document.create(docData),
        Notification.create(notifData),
      ]);

      return res.status(201).json({ message: "Đã upload cho sinh viên", document: doc });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: err.message });
    }
  }
);
router.get(
  "/:studentId/documents",
  verifyToken,
  verifyRole("teacher", "admin"),
  async (req, res) => {
    const { studentId } = req.params;

    const student = await User.findById(studentId).select("_id role name email");
    if (!student) return res.status(404).json({ message: "Không tìm thấy sinh viên" });
    if (student.role !== "student") return res.status(400).json({ message: "user đích không phải sinh viên" });

    const docs = await Document.find({
      userId: studentId,
      uploadedBy: req.user.id, // lịch sử GV hiện tại đã gửi
    })
      .sort({ uploadDate: -1, createdAt: -1 })
      .select("_id name type fileUrl status statusText uploadDate uploadedBy userId createdAt")
      .populate("uploadedBy", "name email")
      .populate("userId", "name email"); // SV nhận

    res.json({ items: docs });
  }
);
router.get(
  "/sent-docs",
  verifyToken,
  verifyRole("teacher", "admin"),
  async (req, res) => {
    try {
      const docs = await Document.find({ uploadedBy: req.user.id })
        .sort({ uploadDate: -1, createdAt: -1 })
        .select("_id name type fileUrl status statusText uploadDate uploadedBy userId createdAt")
        .populate("uploadedBy", "name email")
        .populate("userId", "name email studentId");
      res.json({ items: docs });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);
router.post(
  "/broadcast-documents",
  verifyToken,
  verifyRole("teacher", "admin"),
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ message: "Thiếu file" });

      const { name, type, statusText } = req.body;
      const fileUrl = `/uploads/teacher/${req.file.filename}`;

      const students = await User.find({ role: "student" }).select("_id").lean();
      if (!students.length) return res.status(400).json({ message: "Không có học viên nào" });

      const now = new Date();
      const docs = students.map(s => ({
        name: name || req.file.originalname,
        type: type || "teacher_upload",
        fileUrl,
        status: "approved",
        statusText: statusText || "",
        userId: s._id,
        uploadedBy: req.user.id,
        uploadDate: now,
        createdAt: now,
        updatedAt: now,
      }));

      const notifs = students.map(s => ({
        userId: s._id,
        title: "Giảng viên đã gửi tài liệu cho lớp",
        content: `${req.user.name || "Giảng viên"} đã gửi: ${name || req.file.originalname}${statusText ? " – " + statusText : ""}`,
        type: "info",
        unread: true,
        createdAt: now,
        updatedAt: now,
      }));

      await Promise.all([
        Document.insertMany(docs),
        Notification.insertMany(notifs),
      ]);

      return res.status(201).json({ message: "Đã gửi cho tất cả học viên", count: docs.length });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: err.message });
    }
  }
);
export default router;
