// src/routes/dashboard.js
import express from "express";
import { verifyToken } from "../middleware/auth.js";
import Document from "../models/documentModel.js";
import User from "../models/user.js";
import Notification from "../models/notificationModel.js";

const router = express.Router();

// tùy chọn: tắt etag để tránh 304
router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

router.get("/", verifyToken, async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;   // <-- sửa ở đây
    const role = req.user?.role;
    if (!userId) return res.status(401).json({ message: "Unauthenticated" });
    // --------- thống kê ----------
    let totalDocs = 0, pendingDocs = 0, approvedDocs = 0, rejectedDocs = 0;

    if (role === "teacher") {
      // GV: thống kê theo tài liệu do GV gửi
      totalDocs    = await Document.countDocuments({ uploadedBy: userId });
      pendingDocs  = await Document.countDocuments({ uploadedBy: userId, status: "pending" });
      approvedDocs = await Document.countDocuments({ uploadedBy: userId, status: "approved" });
      rejectedDocs = await Document.countDocuments({ uploadedBy: userId, status: "rejected" });
    } else {
      // SV/Admin: thống kê theo tài liệu của user
      totalDocs    = await Document.countDocuments({ userId });
      pendingDocs  = await Document.countDocuments({ userId, status: "pending" });
      approvedDocs = await Document.countDocuments({ userId, status: "approved" });
      rejectedDocs = await Document.countDocuments({ userId, status: "rejected" });
    }

    const user = await User.findById(userId).select(
      "-password -__v -createdAt -updatedAt"
    );

    const notifications = (await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5))
      .map(n => ({
        _id: n._id,
        title: n.title,
        content: n.content || "",
        createdAt: n.createdAt,
        userIds: n.userId ? [{
          _id: n.userId._id || n.userId,
          name: n.userId.name || "Người dùng",
          email: n.userId.email || ""
        }] : [],
      }));

    const studyProgress = {
      creditsCompleted: 12,
      totalCredits: 30,
      gpa: 3.45,
      currentSemester: "2/2024",
      status: "Đúng tiến độ",
    };

    res.json({
      stats: { totalDocs, pendingDocs, approvedDocs, rejectedDocs },
      user,
      studyProgress,
      notifications,
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).json({ message: err.message });
  }
});

export default router;
