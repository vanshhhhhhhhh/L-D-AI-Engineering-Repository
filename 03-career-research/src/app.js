import express from "express";
import { validateCareerRequest } from "./validation.js";

/**
 * Builds the Express app. `analyze(profile) -> Promise<string>` (the final agent text) is
 * injected so HTTP behaviour is testable without a model or search service.
 */
export function createApp({ analyze }) {
  const app = express();
  app.use(express.json({ limit: "64kb" }));

  app.get("/health", (_req, res) => res.json({ ok: true }));

  app.post("/career/analyze", async (req, res) => {
    const validation = validateCareerRequest(req.body);
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }
    try {
      const text = (await analyze(validation.value))?.trim() ?? "";
      if (!text) {
        console.error("Agent produced no final text");
        return res.status(502).json({ error: "AI service failed" });
      }
      return res.status(200).json({ response: text });
    } catch (error) {
      console.error("Agent call failed:", error?.message ?? error);
      return res.status(502).json({ error: "AI service failed" });
    }
  });

  app.use((_req, res) => res.status(404).json({ error: "Not found" }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Request body must be valid JSON" });
    }
    if (err.type === "entity.too.large") {
      return res.status(400).json({ error: "Request body is too large" });
    }
    console.error("Unhandled error:", err);
    return res.status(500).json({ error: "Internal server error" });
  });

  return app;
}
