// routes/notificationRoutes.js
import express from "express";
import {
  getNotifications,
  createNotification,
  markAllRead,
  deleteNotification,
  getAllNotificationsAdmin,
} from "../controllers/notificationController.js";
import { verifyToken, verifyRole } from "../middleware/auth.js";

const router = express.Router();

// User lấy danh sách thông báo
router.get("/", verifyToken, getNotifications);

// Admin tạo thông báo
router.post("/", verifyToken, verifyRole(["admin","teacher"]), createNotification);

// Đánh dấu tất cả đã đọc
router.put("/mark-all-read", verifyToken, markAllRead);

// Xóa 1 thông báo
router.delete("/:id", verifyToken, deleteNotification);
router.get("/admin", verifyToken, verifyRole(["admin","teacher"]), getAllNotificationsAdmin);

export default router;
