import { ChatGoogle } from "@langchain/google";
import { buildEvaluationMessages } from "./prompt.js";

const TRANSIENT_STATUSES = new Set([408, 429, 500, 502, 503, 504]);
const TRANSIENT_MESSAGE = /\b(429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|rate limit|high demand|exceeded your current quota|try again later)\b/i;

/**
 * Retry policy for the LangChain caller: retry only transient upstream failures (rate limits,
 * "high demand", server errors) and give up at once on anything else. LangChain's default
 * handler treats Gemini's per-minute 429 message as a permanent quota failure, so it is replaced.
 * Throwing from this handler stops the retries; returning lets the caller back off and retry.
 */
export function retryTransientErrors(error) {
  if (error?.name === "AbortError") throw error;
  const status = error?.status ?? error?.statusCode ?? error?.response?.status;
  const message = String(error?.message ?? "");
  const transient = TRANSIENT_STATUSES.has(Number(status)) || (status === undefined && TRANSIENT_MESSAGE.test(message));
  if (!transient) throw error;
  console.warn(`[llm] transient upstream error${status ? ` (${status})` : ""}, retrying: ${message.slice(0, 100)}`);
}

/** One reusable LangChain chat model over Gemini. Create it once at startup. */
export function createChatModel({ geminiApiKey, geminiModel, temperature = 0.2, maxOutputTokens = 1024 }) {
  return new ChatGoogle({ model: geminiModel, apiKey: geminiApiKey, temperature, maxOutputTokens, maxRetries: 6, onFailedAttempt: retryTransientErrors });
}

function textOf(message) {
  if (typeof message?.text === "string" && message.text) return message.text;
  const { content } = message ?? {};
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .filter((part) => part && typeof part === "object" && typeof part.text === "string")
      .map((part) => part.text)
      .join("");
  }
  return "";
}

/**
 * Wraps a chat model in an `evaluate(input) -> Promise<string>` function.
 * Uses llm.invoke() only (no agent): one call in, the AI message's text out.
 */
export function createEvaluator(llm) {
  return async function evaluate(input) {
    const aiMessage = await llm.invoke(buildEvaluationMessages(input));
    return textOf(aiMessage).trim();
  };
}
