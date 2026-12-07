const MAX_PROMPT_LENGTH = 4000;

/** Validates { prompt } for the chat endpoint. */
export function validatePromptRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object" };
  }
  const { prompt } = body;
  if (typeof prompt !== "string" || prompt.trim() === "") {
    return { ok: false, error: '"prompt" must be a non-empty string' };
  }
  const value = prompt.trim();
  if (value.length > MAX_PROMPT_LENGTH) {
    return { ok: false, error: `"prompt" must be at most ${MAX_PROMPT_LENGTH} characters` };
  }
  return { ok: true, value: { prompt: value } };
}
