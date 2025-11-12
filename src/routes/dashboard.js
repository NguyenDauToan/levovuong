// src/routes/dashboard.js
import express from "express";
import { verifyToken } from "../middleware/auth.js";
import Document from "../models/documentModel.js";
import User from "../models/user.js";
import Notification from "../models/notificationModel.js"; // import Notification

const router = express.Router();

// GET /api/dashboard
router.get("/", verifyToken, async (req, res) => {
  try {
    const userId = req.user._id;
    console.log("Dashboard request from user:", userId);

    // Thống kê tài liệu
    const totalDocs = await Document.countDocuments({ userId });
    const pendingDocs = await Document.countDocuments({ userId, status: "pending" });
    const approvedDocs = await Document.countDocuments({ userId, status: "approved" });
    const rejectedDocs = await Document.countDocuments({ userId, status: "rejected" });
    console.log({ totalDocs, pendingDocs, approvedDocs, rejectedDocs });

    // Lấy thông tin user
    const user = await User.findById(userId).select(
      "-password -__v -createdAt -updatedAt"
    );
    console.log("User info:", user);

    // Lấy thông báo của user, mới nhất 5 thông báo
    const notifications = (await Notification.find({ userId: userId })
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
      }] : [], // map từ userId thành userIds array
    }));
    console.log("Mapped notifications:", notifications);


    // Tiến độ học tập (có thể thay bằng dữ liệu thật từ user nếu có)
    const studyProgress = {
      creditsCompleted: 12,
      totalCredits: 30,
      gpa: 3.45,
      currentSemester: "2/2024",
      status: "Đúng tiến độ",
    };

    res.json({
      stats: {
        totalDocs,
        pendingDocs,
        approvedDocs,
        rejectedDocs,
      },
      user,
      studyProgress,
      notifications, // thêm notifications vào response
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).json({ message: err.message });
  }
});

export default router;
