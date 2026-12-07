const MAX_PROMPT_LENGTH = 4000;

/** Validates { prompt, authorizeChanges? } for the chat endpoint. */
export function validateChatRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object" };
  }
  const { prompt, authorizeChanges } = body;
  if (typeof prompt !== "string" || prompt.trim() === "") {
    return { ok: false, error: '"prompt" must be a non-empty string' };
  }
  const value = prompt.trim();
  if (value.length > MAX_PROMPT_LENGTH) {
    return { ok: false, error: `"prompt" must be at most ${MAX_PROMPT_LENGTH} characters` };
  }
  if (authorizeChanges !== undefined && typeof authorizeChanges !== "boolean") {
    return { ok: false, error: '"authorizeChanges" must be a boolean when provided' };
  }
  return { ok: true, value: { prompt: value, authorizeChanges: authorizeChanges === true } };
}
