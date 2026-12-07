const MAX_FIELD_LENGTH = 200;
const MAX_SKILLS = 50;
const DEFAULT_WEEKS = 4;
const MAX_WEEKS = 52;

function invalid(error) {
  return { ok: false, error };
}

function requireString(body, field) {
  const raw = body[field];
  if (typeof raw !== "string" || raw.trim() === "") {
    return { error: `"${field}" must be a non-empty string` };
  }
  const value = raw.trim();
  if (value.length > MAX_FIELD_LENGTH) {
    return { error: `"${field}" must be at most ${MAX_FIELD_LENGTH} characters` };
  }
  return { value };
}

/**
 * Validates the body of POST /career/analyze.
 * currentSkills must be an array of non-empty strings; an empty array means "beginner".
 * weeksAvailable (bonus) is optional: an integer from 1 to 52, default 4.
 */
export function validateCareerRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return invalid("Request body must be a JSON object");
  }

  const value = {};
  for (const field of ["targetRole", "experienceLevel", "location"]) {
    const result = requireString(body, field);
    if (result.error) return invalid(result.error);
    value[field] = result.value;
  }

  const { currentSkills } = body;
  if (!Array.isArray(currentSkills)) {
    return invalid('"currentSkills" must be an array of strings (an empty array is allowed)');
  }
  if (currentSkills.length > MAX_SKILLS) {
    return invalid(`"currentSkills" must contain at most ${MAX_SKILLS} entries`);
  }
  const skills = [];
  for (const skill of currentSkills) {
    if (typeof skill !== "string" || skill.trim() === "") {
      return invalid('"currentSkills" must contain only non-empty strings');
    }
    if (skill.trim().length > MAX_FIELD_LENGTH) {
      return invalid(`each entry of "currentSkills" must be at most ${MAX_FIELD_LENGTH} characters`);
    }
    skills.push(skill.trim());
  }

  let weeksAvailable = DEFAULT_WEEKS;
  if (body.weeksAvailable !== undefined) {
    const weeks = body.weeksAvailable;
    if (typeof weeks !== "number" || !Number.isInteger(weeks) || weeks < 1 || weeks > MAX_WEEKS) {
      return invalid(`"weeksAvailable" must be an integer between 1 and ${MAX_WEEKS}`);
    }
    weeksAvailable = weeks;
  }

  return {
    ok: true,
    value: {
      targetRole: value.targetRole,
      currentSkills: skills,
      experienceLevel: value.experienceLevel,
      location: value.location,
      weeksAvailable,
    },
  };
}
