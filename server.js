import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import inquiryRoutes from "./routes/inquiryRoutes.js";

dotenv.config();

const app = express();
const PORT = 5000;

// Configure trust proxy conditionally if deployed behind a reverse proxy (Render, Nginx, etc.)
if (process.env.TRUST_PROXY === "true" || process.env.TRUST_PROXY === "1") {
  app.set("trust proxy", 1);
  console.log("Express trust proxy enabled (1 hop).");
}

// Enable CORS for frontend requests
app.use(
  cors({
    origin: [
      "https://digital-wingss.netlify.app/contact",
      "http://localhost:5173",
      "http://localhost:3000",
    ], // React dev servers
    methods: ["GET", "POST"],
    credentials: true,
  }),
);

app.use(express.json());

// Mount Inquiry Routes
app.use("/", inquiryRoutes);

// Simple health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", time: new Date() });
});

app.listen(PORT, () => {
  console.log(`DigitalWings Backend Server running on port ${PORT}`);
});
