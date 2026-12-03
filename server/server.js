import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import { testConnection } from "./src/config/db.js";
import authRoutes from "./src/modules/auth/auth.routes.js";
import complaintRoutes from "./src/modules/complaints/complaints.routes.js";
import officialRoutes from "./src/modules/complaints/official.routes.js";
import verificationRoutes from "./src/modules/complaints/verification.routes.js";
import performanceRoutes from "./src/modules/performance/performance.routes.js";
import adminRoutes from "./src/modules/admin/admin.routes.js";

dotenv.config();
console.log("Loaded DB user:", new URL(process.env.DATABASE_URL).username);
const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "CivicTrack API is running" });
});

// Auth routes
app.use("/api/auth", authRoutes);

// Complaint routes
app.use("/api/complaints", complaintRoutes);
app.use("/api/complaints", officialRoutes);
app.use("/api/complaints", verificationRoutes);

// Performance routes
app.use("/api/performance", performanceRoutes);

// System Administrator routes
app.use("/api/admin", adminRoutes);

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await testConnection();
});

export default app;
