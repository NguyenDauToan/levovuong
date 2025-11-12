// server.js
import express from "express";
import dotenv from "dotenv";
import morgan from "morgan";
import cors from "cors";
import cookieParser from "cookie-parser";
import http from "http";
import mongoose from "mongoose";
import session from "express-session";
import passport from "passport";

import connectDB from "./src/config/db.js"; 
import path from "path";

import authRoutes from "./src/routes/auth.js";
import profileRoutes from "./src/routes/profile.js";
import documentRoutes from "./src/routes/documentRoutes.js";
import notificationRoutes from "./src/routes/notificationRoutes.js";
import dashboardRoutes from "./src/routes/dashboard.js";
import adminStudentRoutes from "./src/routes/admin/student.js";
import adminDocumentRoutes from "./src/routes/admin/document.js";
import adminDashboardRoutes from "./src/routes/admin/adminDashboard.js";

dotenv.config();

// ---------- Connect Database ----------
connectDB();

// ---------- App setup ----------
const app = express();
app.set("trust proxy", 1);

app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));
app.use(session({ secret: "secretkey", resave: false, saveUninitialized: false }));
app.use(passport.initialize());
app.use(passport.session());
app.use(cors({ origin: "*", credentials: true }));
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ---------- Routes ----------
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/admin/students", adminStudentRoutes);
app.use("/api/admin/documents", adminDocumentRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);

// ---------- Start server ----------
const PORT = process.env.PORT || 3000;
const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`[server] Listening on http://localhost:${PORT}`);
});

// ---------- Graceful shutdown ----------
process.on("SIGINT", () => {
  console.log("[server] Shutting down...");
  mongoose.connection.close(false, () => {
    console.log("[mongo] Connection closed.");
    process.exit(0);
  });
});
