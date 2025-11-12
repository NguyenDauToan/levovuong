import express from "express";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// GET /api/profile - lấy thông tin user hiện tại
router.get("/", verifyToken, async (req, res) => {
  try {
    const user = req.user.toObject();
    delete user.password; // remove password
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/profile - cập nhật thông tin user
router.put("/", verifyToken, async (req, res) => {
  try {
    const updateData = req.body;
    const updatedUser = await req.user.constructor.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true }
    ).select("-password");
    res.json({ user: updatedUser });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
