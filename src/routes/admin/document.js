import express from "express";
import Document from "../../models/documentModel.js";
import User from "../../models/user.js";
import { verifyToken, verifyRole } from "../../middleware/auth.js";
import path from "path";
import fs from "fs";

const router = express.Router();

// Chỉ admin hoặc teacher mới truy cập
router.use(verifyToken, verifyRole(["admin", "teacher"]));

// GET /api/admin/documents?search=&status=
// Lấy danh sách tài liệu với thông tin học viên
router.get("/", async (req, res) => {
  try {
    const { search, status } = req.query;

    let query = {};
    if (status) query.status = status;

    if (search) {
      const users = await User.find({
        name: { $regex: search, $options: "i" },
      }).select("_id");
      const userIds = users.map((u) => u._id);

      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { userId: { $in: userIds } },
      ];
    }

    const documents = await Document.find(query)
      .populate("userId", "name email studentId")
      .sort({ createdAt: -1 });

    res.json(documents);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/admin/documents/:id/status
// Duyệt / thay đổi trạng thái tài liệu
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
    ).populate("userId", "name email studentId");

    if (!doc) return res.status(404).json({ message: "Không tìm thấy tài liệu" });

    res.json({ message: "Cập nhật trạng thái thành công", document: doc });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/documents/:id/download
// Admin download tài liệu
router.get("/:id/download", async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Không tìm thấy tài liệu" });

    const filePath = path.join("uploads", path.basename(doc.fileUrl));
    if (!fs.existsSync(filePath))
      return res.status(404).json({ message: "File không tồn tại" });

    res.download(filePath, doc.name + path.extname(filePath));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

export default router;
