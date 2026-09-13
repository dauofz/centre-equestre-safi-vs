import express from "express";
import path from "path";

async function startServer() {
  console.log("Starting server...");
  const app = express();
  const PORT = 3080;

  app.use(express.json());

  // Security headers middleware
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });

  // Basic API routes
  app.post("/api/gemini", async (_req, res) => {
    res.status(500).json({ error: "GEMINI_API_KEY is not configured" });
  });

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // Test route
  app.get("/test", (_req, res) => {
    res.json({ message: "test route works" });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
