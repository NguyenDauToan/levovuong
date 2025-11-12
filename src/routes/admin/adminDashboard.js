// src/routes/adminDashboard.js
import express from "express";
import { verifyToken, verifyRole } from "../../middleware/auth.js";
import Document from "../../models/documentModel.js";
import User from "../../models/user.js";
import Notification from "../../models/notificationModel.js";

const router = express.Router();

// GET /api/admin/dashboard
// Chỉ admin mới được phép
router.get("/", verifyToken, verifyRole(["admin","teacher"]), async (req, res) => {
  try {
    // Thống kê tài liệu toàn hệ thống
    const totalDocs = await Document.countDocuments();
    const pendingDocs = await Document.countDocuments({ status: "pending" });
    const approvedDocs = await Document.countDocuments({ status: "approved" });
    const rejectedDocs = await Document.countDocuments({ status: "rejected" });

    // Thống kê người dùng (chỉ student)
    const totalUsers = await User.countDocuments({ role: "student" });
    const activeUsers = await User.countDocuments({ role: "student", isActive: true });

    // 5 thông báo mới nhất của hệ thống
    const notifications = await Notification.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("userId", "_id name email"); // populate user info nếu muốn hiển thị tên

    // Map notifications giống frontend đang dùng
    const mappedNotifications = notifications.map(n => ({
      _id: n._id,
      title: n.title,
      content: n.content || "",
      createdAt: n.createdAt,
      userIds: n.userId
        ? [
            {
              _id: n.userId._id,
              name: n.userId.name || "Người dùng",
              email: n.userId.email || "",
            },
          ]
        : [],
    }));

    console.log("Dashboard stats:", {
      totalDocs,
      pendingDocs,
      approvedDocs,
      rejectedDocs,
      totalUsers,
      activeUsers,
    });

    res.json({
      stats: {
        totalDocs,
        pendingDocs,
        approvedDocs,
        rejectedDocs,
        totalUsers,
        activeUsers,
      },
      notifications: mappedNotifications,
    });
  } catch (err) {
    console.error("Admin dashboard error:", err);
    res.status(500).json({ message: err.message });
  }
});

export default router;
