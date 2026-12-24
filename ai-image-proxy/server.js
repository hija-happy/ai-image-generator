import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();

export const MAX_PROMPT_LENGTH = 2000;
export const UPSTREAM_TIMEOUT_MS = 45000;

export const SIZE_MAP = {
  "1:1": { width: 1024, height: 1024 },
  "16:9": { width: 1536, height: 640 },
  "4:3": { width: 1344, height: 768 },
};

const STABILITY_ENDPOINT =
  "https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image";

/**
 * Trim and truncate prompts cleanly at sentence or word boundaries.
 * @param {string} prompt
 * @param {number} maxLength
 * @returns {string}
 */
export function truncatePrompt(prompt, maxLength = MAX_PROMPT_LENGTH) {
  const cleaned = prompt.trim();
  if (cleaned.length <= maxLength) {
    return cleaned;
  }

  let truncated = cleaned.slice(0, maxLength);
  const lastPeriod = truncated.lastIndexOf(".");
  const lastSpace = truncated.lastIndexOf(" ");

  if (lastPeriod > maxLength - 100) {
    truncated = truncated.slice(0, lastPeriod + 1);
  } else if (lastSpace > maxLength - 100) {
    truncated = truncated.slice(0, lastSpace);
  }

  return truncated.trim();
}

function buildCorsOptions() {
  const rawOrigins = process.env.CORS_ORIGIN?.trim();
  if (!rawOrigins || rawOrigins === "*") {
    return {};
  }

  const allowedOrigins = rawOrigins
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Origin not allowed by CORS"));
    },
  };
}

function parseJsonSafe(rawText) {
  if (!rawText) return null;
  try {
    return JSON.parse(rawText);
  } catch {
    return null;
  }
}

export function createApp({ fetchImpl = fetch, apiKey = process.env.STABILITY_API_KEY } = {}) {
  const app = express();

  app.use(cors(buildCorsOptions()));
  app.use(express.json({ limit: "100kb" }));

  app.get("/", (_, res) => {
    res.send("AI Image Generator Backend is running");
  });

  app.get("/api/health", (_, res) => {
    res.json({
      status: "ok",
      configured: Boolean(apiKey),
    });
  });

  app.post("/api/generate-image", async (req, res) => {
    const { prompt, aspectRatio } = req.body ?? {};

    if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
      return res.status(400).json({
        error: "Prompt is required and cannot be empty.",
        code: "INVALID_PROMPT",
      });
    }

    if (!apiKey) {
      return res.status(503).json({
        error: "Image generation service is not configured. Missing server API key.",
        code: "MISSING_API_KEY",
      });
    }

    const finalPrompt = truncatePrompt(prompt, MAX_PROMPT_LENGTH);
    const { width, height } = SIZE_MAP[aspectRatio] || SIZE_MAP["16:9"];

    try {
      const requestBody = {
        text_prompts: [{ text: finalPrompt }],
        cfg_scale: 7,
        steps: 25,
        width,
        height,
      };

      const response = await fetchImpl(STABILITY_ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      });

      const rawText = await response.text();
      const data = parseJsonSafe(rawText);

      if (!response.ok) {
        const message =
          data?.message ||
          data?.error ||
          (Array.isArray(data?.errors) ? data.errors.join("; ") : null) ||
          `Image provider returned status ${response.status}.`;
        const status = response.status >= 400 && response.status < 600 ? response.status : 502;
        return res.status(status).json({
          error: message,
          code: data?.name || "UPSTREAM_ERROR",
        });
      }

      const base64Image = data?.artifacts?.[0]?.base64;
      if (!base64Image || typeof base64Image !== "string") {
        return res.status(502).json({
          error: "Image provider returned an invalid response payload.",
          code: "INVALID_UPSTREAM_RESPONSE",
        });
      }

      return res.json({ image: base64Image });
    } catch (error) {
      if (error?.name === "TimeoutError" || error?.name === "AbortError") {
        return res.status(504).json({
          error: "Image generation timed out. Please try again.",
          code: "UPSTREAM_TIMEOUT",
        });
      }

      return res.status(502).json({
        error: "Unable to reach the image generation service.",
        code: "UPSTREAM_UNREACHABLE",
      });
    }
  });

  app.use((err, _req, res, _next) => {
    if (err?.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Invalid JSON payload.", code: "INVALID_JSON" });
    }
    if (err?.message === "Origin not allowed by CORS") {
      return res.status(403).json({ error: "Origin not allowed.", code: "CORS_FORBIDDEN" });
    }
    return res.status(500).json({ error: "Internal server error.", code: "INTERNAL_ERROR" });
  });

  return app;
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  const port = Number(process.env.PORT) || 5000;
  if (!process.env.STABILITY_API_KEY) {
    console.warn("Warning: STABILITY_API_KEY is not set. /api/generate-image will return 503.");
  }
  const app = createApp();
  app.listen(port, () => {
    console.log(`Backend running on http://localhost:${port}`);
  });
}
