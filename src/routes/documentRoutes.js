import express from "express";
import multer from "multer";
import {
  getDocuments,
  uploadDocument,
  getDocumentById,
  downloadDocument,
  updateDocumentStatus,
  deleteDocument,
  getDocumentsGrouped,
} from "../controllers/documentController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// setup multer để lưu file vào thư mục uploads/
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

// Routes
router.get("/grouped", verifyToken, getDocumentsGrouped);
router.get("/", verifyToken, getDocuments);
router.post("/", verifyToken, upload.single("file"), uploadDocument);
router.get("/:id", verifyToken, getDocumentById);
router.get("/:id/download", verifyToken, downloadDocument);
router.put("/:id/status", verifyToken, updateDocumentStatus);
router.delete("/:id", verifyToken, deleteDocument);

export default router;
