import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    type: { type: String },
    fileUrl: { type: String, required: true },
    uploadDate: { type: Date, default: Date.now },
    // models/documentModel.js
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    statusText: { type: String, default: "Chờ duyệt" },
  },
  { timestamps: true }
);

export default mongoose.model("Document", documentSchema);
