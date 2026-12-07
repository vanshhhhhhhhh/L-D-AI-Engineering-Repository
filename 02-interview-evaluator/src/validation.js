const LIMITS = {
  topic: 200,
  difficulty: 200,
  question: 4000,
  candidateAnswer: 4000,
  referenceAnswer: 4000,
};

function invalid(error) {
  return { ok: false, error };
}

function requireString(body, field) {
  const raw = body[field];
  if (typeof raw !== "string" || raw.trim() === "") {
    return { error: `"${field}" must be a non-empty string` };
  }
  const value = raw.trim();
  if (value.length > LIMITS[field]) {
    return { error: `"${field}" must be at most ${LIMITS[field]} characters` };
  }
  return { value };
}

/**
 * Validates the body of POST /interview/evaluate.
 * Returns { ok: true, value } with trimmed fields (referenceAnswer only when supplied),
 * or { ok: false, error } describing the first problem found.
 */
export function validateEvaluateRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return invalid("Request body must be a JSON object");
  }

  const value = {};
  for (const field of ["topic", "difficulty", "question", "candidateAnswer"]) {
    const checked = requireString(body, field);
    if (checked.error) return invalid(checked.error);
    value[field] = checked.value;
  }

  if (body.referenceAnswer !== undefined) {
    const checked = requireString(body, "referenceAnswer");
    if (checked.error) return invalid(checked.error);
    value.referenceAnswer = checked.value;
  }

  return { ok: true, value };
}
