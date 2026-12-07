import { ChatGoogle } from "@langchain/google";

/** One reusable LangChain chat model over Gemini. Create it once at startup. */
export function createChatModel({ geminiApiKey, geminiModel, temperature = 0.2, maxOutputTokens = 1024 }) {
  return new ChatGoogle({ model: geminiModel, apiKey: geminiApiKey, temperature, maxOutputTokens, maxRetries: 2 });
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
