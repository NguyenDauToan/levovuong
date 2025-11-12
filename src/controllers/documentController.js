import Document from "../models/documentModel.js";
import path from "path";
import fs from "fs";

export const getDocuments = async (req, res) => {
  try {
    const docs = await Document.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(docs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const uploadDocument = async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ message: "Không có file được tải lên" });

    const doc = new Document({
      userId: req.user._id,
      name: req.body.name || file.originalname,
      type: req.body.type || "Khác",
      fileUrl: `/uploads/${file.filename}`,
      status: "pending",
      statusText: "Chờ duyệt",
    });

    await doc.save();
    res.json({ message: "Tải lên thành công", document: doc });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getDocumentById = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Không tìm thấy tài liệu" });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const downloadDocument = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Không tìm thấy tài liệu" });

    const filePath = path.join("uploads", path.basename(doc.fileUrl));
    if (!fs.existsSync(filePath))
      return res.status(404).json({ message: "File không tồn tại" });

    res.download(filePath);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateDocumentStatus = async (req, res) => {
  try {
    const { status, statusText } = req.body;
    const doc = await Document.findByIdAndUpdate(
      req.params.id,
      { status, statusText },
      { new: true }
    );
    if (!doc) return res.status(404).json({ message: "Không tìm thấy tài liệu" });
    res.json({ message: "Cập nhật trạng thái thành công", document: doc });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export const deleteDocument = async (req, res) => {
    try {
      const doc = await Document.findById(req.params.id);
      if (!doc) return res.status(404).json({ message: "Không tìm thấy tài liệu" });
  
      // Xóa file trên server
      const filePath = path.join("uploads", path.basename(doc.fileUrl));
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  
      // Xóa record database
      await Document.findByIdAndDelete(req.params.id);
  
      res.json({ message: "Xóa tài liệu thành công" });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  };
  