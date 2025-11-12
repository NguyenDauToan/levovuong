// controllers/notificationController.js
import Notification from "../models/notificationModel.js";

// User lấy danh sách thông báo
export const getNotifications = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin tạo thông báo cho 1 hoặc nhiều user
export const createNotification = async (req, res) => {
  try {
    const { userIds, title, content, type } = req.body;

    if (!userIds || !title || !content)
      return res.status(400).json({ message: "Thiếu thông tin" });

    const notifications = userIds.map((uid) => ({
      userId: uid,
      title,
      content,
      type: type || "info",
    }));

    const created = await Notification.insertMany(notifications);
    res.json({ message: "Tạo thông báo thành công", notifications: created });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// User đánh dấu tất cả đã đọc
export const markAllRead = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    await Notification.updateMany({ userId, unread: true }, { unread: false });
    res.json({ message: "Đã đánh dấu tất cả đã đọc" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// User xóa thông báo
export const deleteNotification = async (req, res) => {
  try {
    const notif = await Notification.findByIdAndDelete(req.params.id);
    if (!notif) return res.status(404).json({ message: "Không tìm thấy thông báo" });
    res.json({ message: "Xóa thành công" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export const getAllNotificationsAdmin = async (req, res) => {
    try {
      const notifications = await Notification.find()
        .sort({ createdAt: -1 })
        .populate("userId", "name email"); // lấy tên, email người nhận
      res.json(notifications);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  };