import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const here = path.dirname(fileURLToPath(import.meta.url));

/** Loads this assignment's .env first, then the repository-root .env as a fallback. */
export function loadEnv() {
  dotenv.config({ path: path.join(here, "..", ".env"), quiet: true });
  dotenv.config({ path: path.join(here, "..", "..", ".env"), quiet: true });
}

export function getConfig(env = process.env) {
  const geminiApiKey = env.GEMINI_API_KEY;
  if (!geminiApiKey) {
    throw new Error("Missing GEMINI_API_KEY. Copy .env.example to .env and add your key.");
  }
  return {
    geminiApiKey,
    geminiModel: env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    port: Number(env.PORT) || 8085,
  };
}
