import express from "express";
import { validateEvaluateRequest } from "./validation.js";

/**
 * Builds the Express app. `evaluate(input) -> Promise<string>` is injected so the HTTP
 * behaviour can be tested without a real model.
 */
export function createApp({ evaluate }) {
  const app = express();
  app.use(express.json({ limit: "64kb" }));

  app.get("/health", (_req, res) => res.json({ ok: true }));

  app.post("/interview/evaluate", async (req, res) => {
    const validation = validateEvaluateRequest(req.body);
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }
    try {
      const text = (await evaluate(validation.value))?.trim() ?? "";
      if (!text) {
        console.error("Model returned an empty evaluation");
        return res.status(502).json({ error: "AI service failed" });
      }
      return res.status(200).json({ response: text });
    } catch (error) {
      console.error("LangChain call failed:", error?.message ?? error);
      return res.status(502).json({ error: "AI service failed" });
    }
  });

  app.use((_req, res) => res.status(404).json({ error: "Not found" }));

  // Body-parser errors (malformed JSON, oversized body) and anything else unexpected.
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
