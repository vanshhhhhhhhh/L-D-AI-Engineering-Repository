import { ChatGoogle } from "@langchain/google";
import { buildEvaluationMessages } from "./prompt.js";

/** One reusable LangChain chat model over Gemini. Create it once at startup. */
export function createChatModel({ geminiApiKey, geminiModel, temperature = 0.2, maxOutputTokens = 1024 }) {
  return new ChatGoogle({ model: geminiModel, apiKey: geminiApiKey, temperature, maxOutputTokens, maxRetries: 2 });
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
