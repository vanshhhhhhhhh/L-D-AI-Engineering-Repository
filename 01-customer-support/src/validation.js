import { ALLOWED_TONES } from "./policies.js";

const MAX_NAME_LENGTH = 100;
const MAX_COMPLAINT_LENGTH = 4000;

function invalid(error) {
  return { ok: false, error };
}

function requireString(body, field, maxLength) {
  const raw = body[field];
  if (typeof raw !== "string" || raw.trim() === "") {
    return { error: `"${field}" must be a non-empty string` };
  }
  const value = raw.trim();
  if (value.length > maxLength) {
    return { error: `"${field}" must be at most ${maxLength} characters` };
  }
  return { value };
}

/**
 * Validates the body of POST /support/reply.
 * Returns { ok: true, value } with trimmed fields and a lower-cased tone,
 * or { ok: false, error } describing the first problem found.
 */
export function validateSupportRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return invalid("Request body must be a JSON object");
  }

  const name = requireString(body, "customerName", MAX_NAME_LENGTH);
  if (name.error) return invalid(name.error);

  const complaint = requireString(body, "complaint", MAX_COMPLAINT_LENGTH);
  if (complaint.error) return invalid(complaint.error);

  const tone = requireString(body, "tone", 50);
  if (tone.error) return invalid(tone.error);
  const normalisedTone = tone.value.toLowerCase();
  if (!ALLOWED_TONES.includes(normalisedTone)) {
    return invalid(`"tone" must be one of: ${ALLOWED_TONES.join(", ")}`);
  }

  return {
    ok: true,
    value: { customerName: name.value, complaint: complaint.value, tone: normalisedTone },
  };
}
