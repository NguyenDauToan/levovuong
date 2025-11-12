// models/notificationModel.js
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    type: { type: String, enum: ["info", "success", "warning"], default: "info" },
    unread: { type: Boolean, default: true },
  },
  { timestamps: true } // createdAt, updatedAt
);

const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
