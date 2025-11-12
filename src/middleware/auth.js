// middleware/auth.js
import jwt from "jsonwebtoken";
import User from "../models/user.js";

export const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : authHeader;

    if (!token) return res.status(401).json({ message: "Thiếu token" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded?.id) return res.status(401).json({ message: "Token không hợp lệ" });

    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: "Người dùng không tồn tại" });
    if (user.isActive === false) {
      return res.status(403).json({ message: "Tài khoản bị chặn" });
    }

    // Cập nhật lần hoạt động cuối (nếu có field)
    if ("lastActive" in user) {
      user.lastActive = new Date();
      // Không chờ đợi để giảm độ trễ
      user.save().catch(() => { });
    }

    // middleware/auth.js
    req.user = {
      id: user._id.toString(),
      _id: user._id,             // thêm
      role: user.role,
      email: user.email,
      name: user.name,
    };

    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token đã hết hạn, vui lòng đăng nhập lại" });
    }
    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Token không hợp lệ" });
    }
    return res.status(500).json({ message: "Lỗi xác thực token" });
  }
};

// Dùng: verifyRole("teacher") hoặc verifyRole("admin","teacher")
export const verifyRole = (...args) => {
  const allowed = Array.isArray(args[0]) ? args[0] : args; // normalize
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "Chưa đăng nhập" });
    if (!allowed.length) return res.status(500).json({ message: "Cấu hình role trống" });
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({ message: "Bạn không có quyền truy cập" });
    }
    next();
  };
};
