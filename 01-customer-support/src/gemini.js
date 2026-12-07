import { GoogleGenAI } from "@google/genai";

/**
 * Creates one reusable Gemini client. Call this once at startup, not per request.
 * Returns { generateText(prompt) } so the HTTP layer never sees the SDK response object.
 */
export function createGeminiClient({ geminiApiKey, geminiModel }) {
  // The SDK only retries when retryOptions is set. Transient 408/429/5xx responses (rate
  // limits, "high demand") are retried with exponential backoff before the route answers 502.
  const ai = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: { timeout: 30000, retryOptions: { attempts: 5, initialDelay: 2, maxDelay: 30 } },
  });

  async function generateText(prompt) {
    const result = await ai.models.generateContent({
      model: geminiModel,
      contents: prompt,
      config: { temperature: 0.4, maxOutputTokens: 1024 },
    });
    return typeof result.text === "string" ? result.text : "";
  }

  return { generateText, model: geminiModel };
}
