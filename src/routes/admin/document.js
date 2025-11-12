// src/routes/admin/document.js
import express from "express";
import Document from "../../models/documentModel.js";
import User from "../../models/user.js";
import { verifyToken, verifyRole } from "../../middleware/auth.js";
import path from "path";
import fs from "fs";

const router = express.Router();

// Chỉ admin hoặc teacher mới truy cập
router.use(verifyToken, verifyRole(["admin", "teacher"]));

// GET /api/admin/documents?search=&status=&studentId=
router.get("/", async (req, res) => {
  try {
    const { search = "", status = "", studentId = "" } = req.query;

    const query = {};

    if (status) query.status = status;
    if (studentId) query.userId = studentId; // ⬅️ lọc theo học viên

    if (search) {
      // tìm theo tên tài liệu, type, ghi chú; hoặc theo tên/email học viên
      const users = await User.find({
        $or: [
          { name: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { studentId: { $regex: search, $options: "i" } },
        ],
      }).select("_id");
      const userIds = users.map((u) => u._id);

      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { type: { $regex: search, $options: "i" } },
        { statusText: { $regex: search, $options: "i" } },
        { userId: { $in: userIds } },
      ];
    }

    const documents = await Document.find(query)
      .populate("userId", "name email studentId")
      .populate("uploadedBy", "name email role")
      .sort({ uploadDate: -1, createdAt: -1 });

    res.json(documents); // giữ nguyên mảng để tương thích code hiện tại
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/admin/documents/:id/status
router.put("/:id/status", async (req, res) => {
  try {
    const { status, statusText } = req.body;

    if (!["pending", "approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Trạng thái không hợp lệ" });
    }

    const doc = await Document.findByIdAndUpdate(
      req.params.id,
      { status, statusText },
      { new: true }
    )
      .populate("userId", "name email studentId")
      .populate("uploadedBy", "name email role");

    if (!doc) return res.status(404).json({ message: "Không tìm thấy tài liệu" });

    res.json({ message: "Cập nhật trạng thái thành công", document: doc });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/documents/:id/download
router.get("/:id/download", async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Không tìm thấy tài liệu" });

    // fileUrl dạng: /uploads/teacher/1699999999_file.pdf
    // Chuẩn hoá path tuyệt đối, chống traversal
    const relative = (doc.fileUrl || "").replace(/^\//, "");
    const filePath = path.normalize(path.join(process.cwd(), relative));

    // đảm bảo filePath vẫn nằm trong thư mục uploads
    const uploadsRoot = path.normalize(path.join(process.cwd(), "uploads"));
    if (!filePath.startsWith(uploadsRoot)) {
      return res.status(400).json({ message: "Đường dẫn không hợp lệ" });
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "File không tồn tại" });
    }

    const ext = path.extname(filePath) || "";
    const downloadName = (doc.name || "download") + ext;
    res.download(filePath, downloadName);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

export default router;
