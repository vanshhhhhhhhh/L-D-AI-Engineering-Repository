import { ChatGoogle } from "@langchain/google";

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

function messageType(message) {
  return message?.type ?? message?._getType?.() ?? "";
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
 * Returns the text of the final AI answer, or "" when the last message is not a finished
 * AI reply (e.g. the run stopped while the model was still requesting tools).
 */
export function extractFinalText(messages) {
  const last = messages?.at?.(-1);
  if (!last || messageType(last) !== "ai") return "";
  if (Array.isArray(last.tool_calls) && last.tool_calls.length > 0) return "";
  return textOf(last).trim();
}

/** Pairs each tool request in the history with the tool's result, for logs and tests. */
export function summariseToolCalls(messages) {
  const resultsById = new Map();
  for (const m of messages ?? []) {
    if (messageType(m) === "tool") resultsById.set(m.tool_call_id, textOf(m));
  }
  const calls = [];
  for (const m of messages ?? []) {
    if (messageType(m) !== "ai") continue;
    for (const call of m.tool_calls ?? []) {
      calls.push({ name: call.name, args: call.args, result: resultsById.get(call.id) ?? "" });
    }
  }
  return calls;
}

/** Prints the tool trace to the terminal so tool execution can be demonstrated. */
export function logToolTrace(messages) {
  const calls = summariseToolCalls(messages);
  if (calls.length === 0) {
    console.log("[agent] no tools were called");
    return calls;
  }
  calls.forEach((c, i) => {
    const preview = c.result.length > 200 ? `${c.result.slice(0, 200)}…` : c.result;
    console.log(`[agent] tool call ${i + 1}: ${c.name}(${JSON.stringify(c.args)}) -> ${preview}`);
  });
  return calls;
}
