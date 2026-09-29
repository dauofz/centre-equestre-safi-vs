import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer, loadEnv } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Load environment variables from .env files
  const env = loadEnv(process.env.NODE_ENV || "development", process.cwd(), "");
  for (const [key, value] of Object.entries(env)) {
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }

  function getGeminiApiKey(req?: express.Request): string | undefined {
    const headerKey = req?.headers["x-gemini-key"] as string | undefined;
    const bodyKey = req?.body?.apiKey as string | undefined;
    const key = headerKey || bodyKey || process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || env.GEMINI_API_KEY || env.VITE_GEMINI_API_KEY;
    if (!key || key.trim() === '' || key === 'votre_gemini_api_key_ici') {
      return undefined;
    }
    return key.trim();
  }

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

  // Check Gemini Status
  app.get("/api/gemini/status", (req, res) => {
    const key = getGeminiApiKey(req);
    res.json({
      configured: Boolean(key && key.length > 15),
      model: "gemini-flash-lite-latest",
    });
  });

  // Configure & Validate Gemini API Key
  app.post("/api/gemini/config", async (req, res) => {
    try {
      const { apiKey } = req.body;
      if (!apiKey || typeof apiKey !== "string" || apiKey.trim().length < 15) {
        return res.status(400).json({ error: "Clé API manquante ou trop courte. Fournissez une clé Google Gemini valide." });
      }

      const trimmedKey = apiKey.trim();

      // Test key validity with Google Gemini API directly
      const testRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${trimmedKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'ping' }] }]
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (!testRes.ok) {
        const errJson = await testRes.json().catch(() => ({}));
        const msg = errJson?.error?.message || `Erreur Google (${testRes.status})`;
        return res.status(400).json({ error: `La clé API Google n'est pas valide : ${msg}` });
      }

      // Update runtime memory
      process.env.GEMINI_API_KEY = trimmedKey;
      process.env.VITE_GEMINI_API_KEY = trimmedKey;
      env.GEMINI_API_KEY = trimmedKey;
      env.VITE_GEMINI_API_KEY = trimmedKey;

      // Persist to .env file
      const envPath = path.join(process.cwd(), '.env');
      let envContent = '';
      if (fs.existsSync(envPath)) {
        envContent = fs.readFileSync(envPath, 'utf-8');
      }

      if (envContent.includes('VITE_GEMINI_API_KEY=')) {
        envContent = envContent.replace(/VITE_GEMINI_API_KEY=.*/g, `VITE_GEMINI_API_KEY=${trimmedKey}`);
      } else {
        envContent += `\nVITE_GEMINI_API_KEY=${trimmedKey}\n`;
      }

      if (envContent.includes('GEMINI_API_KEY=')) {
        envContent = envContent.replace(/GEMINI_API_KEY=.*/g, `GEMINI_API_KEY=${trimmedKey}`);
      } else {
        envContent += `GEMINI_API_KEY=${trimmedKey}\n`;
      }

      fs.writeFileSync(envPath, envContent, 'utf-8');

      res.json({ success: true, message: "Clé Google Gemini validée et activée avec succès !" });
    } catch (err: any) {
      console.error("Gemini Key Validation Error:", err);
      res.status(400).json({ 
        error: `La clé API Google n'est pas valide : ${err.message || 'Erreur d\'authentification auprès de Google'}` 
      });
    }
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

      // 3. Model whitelisting - prioritizing ultra-fast flash-lite
      const ALLOWED_MODELS = [
        "gemini-flash-lite-latest",
        "gemini-flash-latest",
        "gemini-3.8-flash",
        "gemini-3.1-flash-lite",
        "gemini-2.5-flash",
      ];
      const targetModel = model && ALLOWED_MODELS.includes(model) ? model : "gemini-flash-lite-latest";

      const apiKey = getGeminiApiKey(req);
      if (!apiKey) {
        return res.status(503).json({ 
          error: "Clé Google Gemini non configurée. Veuillez renseigner votre clé API Google Gemini pour obtenir des réponses réelles et logiques." 
        });
      }

      // Format payload for Google REST API
      const formattedContents = typeof contents === 'string'
        ? [{ role: 'user', parts: [{ text: contents }] }]
        : (Array.isArray(contents) ? contents.map((c: any) => ({
            role: c.role === 'assistant' || c.role === 'model' ? 'model' : 'user',
            parts: Array.isArray(c.parts) ? c.parts : [{ text: c.content || c.parts?.text || String(c) }]
          })) : [{ role: 'user', parts: [{ text: String(contents) }] }]);

      const reqBody: any = {
        contents: formattedContents,
      };

      if (systemInstruction) {
        reqBody.system_instruction = {
          parts: [{ text: String(systemInstruction).slice(0, 5000) }]
        };
      }

      const MODELS_TO_TRY = [
        targetModel,
        "gemini-flash-lite-latest",
        "gemini-3.8-flash",
        "gemini-flash-latest",
      ];
      const uniqueModels = [...new Set(MODELS_TO_TRY)];
      let lastErr: any = null;
      let responseText = "";

      for (const m of uniqueModels) {
        try {
          const apiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reqBody),
            signal: AbortSignal.timeout(10000),
          });

          if (apiRes.ok) {
            const data: any = await apiRes.json();
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              responseText = text;
              break;
            }
          } else {
            const errData: any = await apiRes.json().catch(() => ({}));
            lastErr = new Error(errData?.error?.message || `Google API error ${apiRes.status}`);
          }
        } catch (err: any) {
          lastErr = err;
        }
      }

      if (!responseText && lastErr) {
        throw lastErr;
      }

      res.json({ text: responseText });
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
      server: { middlewareMode: true, allowedHosts: true },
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  }).on('error', (err) => {
    console.error('Server error:', err);
  });
}

startServer();
