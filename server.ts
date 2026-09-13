import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3080;

  app.use(express.json());

  // Basic in-memory rate limiter for Gemini API
  const geminiRateLimit = new Map<string, { count: number; resetTime: number }>();
  const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
  const MAX_REQUESTS_PER_WINDOW = 30;

  // Security headers middleware
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });

  // Gemini API Proxy (Secured & Rate-limited)
  app.post("/api/gemini", async (req, res) => {
    try {
      // 1. Rate limiting by IP
      const ip = req.ip || req.socket.remoteAddress || "unknown";
      const now = Date.now();
      const currentLimit = geminiRateLimit.get(ip);

      if (currentLimit && now < currentLimit.resetTime) {
        if (currentLimit.count >= MAX_REQUESTS_PER_WINDOW) {
          return res.status(429).json({ error: "Trop de requêtes. Veuillez patienter une minute." });
        }
        currentLimit.count++;
      } else {
        geminiRateLimit.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
      }

      // Cleanup old rate limit entries periodically
      if (geminiRateLimit.size > 1000) {
        geminiRateLimit.forEach((val, key) => {
          if (now > val.resetTime) geminiRateLimit.delete(key);
        });
      }

      const { contents, systemInstruction, model } = req.body;

      // 2. Validate contents
      if (!contents) {
        return res.status(400).json({ error: "Contenu manquant" });
      }

      const contentsStr = typeof contents === "string" ? contents : JSON.stringify(contents);
      if (contentsStr.length > 50000) {
        return res.status(400).json({ error: "Le contenu dépasse la taille maximale autorisée (50 KB)" });
      }

      // 3. Model whitelisting
      const ALLOWED_MODELS = ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro"];
      const targetModel = model && ALLOWED_MODELS.includes(model) ? model : "gemini-2.0-flash";

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "GEMINI_API_KEY is not configured" });
      }

      const ai = new GoogleGenAI({ 
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const response = await ai.models.generateContent({
        model: targetModel,
        contents,
        config: {
          systemInstruction: systemInstruction ? String(systemInstruction).slice(0, 5000) : undefined
        }
      });

      res.json({ text: response.text });
    } catch (error: unknown) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Internal Server Error" });
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://${PORT}`);
  }).on('error', (err) => {
    console.error('Server error:', err);
  });
}

startServer();
