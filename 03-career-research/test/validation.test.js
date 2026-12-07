import { test } from "node:test";
import assert from "node:assert/strict";
import { validateCareerRequest } from "../src/validation.js";

const valid = {
  targetRole: "Backend Developer",
  currentSkills: ["JavaScript", "Node.js", "Express", "MongoDB"],
  experienceLevel: "Fresher",
  location: "India",
};

test("accepts a valid request with skills and defaults weeksAvailable to 4", () => {
  const result = validateCareerRequest(valid);
  assert.equal(result.ok, true);
  assert.deepEqual(result.value, { ...valid, weeksAvailable: 4 });
});

test("allows an empty currentSkills array (beginner)", () => {
  const result = validateCareerRequest({ ...valid, currentSkills: [] });
  assert.equal(result.ok, true);
  assert.deepEqual(result.value.currentSkills, []);
});

test("trims string fields and skill entries", () => {
  const result = validateCareerRequest({ ...valid, targetRole: "  Frontend Developer ", currentSkills: [" React ", "CSS"] });
  assert.equal(result.ok, true);
  assert.equal(result.value.targetRole, "Frontend Developer");
  assert.deepEqual(result.value.currentSkills, ["React", "CSS"]);
});

test("rejects a missing body", () => {
  const result = validateCareerRequest(undefined);
  assert.equal(result.ok, false);
  assert.match(result.error, /JSON object/);
});

test("rejects a missing targetRole", () => {
  const { targetRole, ...rest } = valid;
  const result = validateCareerRequest(rest);
  assert.equal(result.ok, false);
  assert.match(result.error, /targetRole/);
});

test("rejects a blank location and a non-string experienceLevel", () => {
  assert.match(validateCareerRequest({ ...valid, location: "  " }).error, /location/);
  assert.match(validateCareerRequest({ ...valid, experienceLevel: 2 }).error, /experienceLevel/);
});

test("rejects currentSkills that is not an array", () => {
  const result = validateCareerRequest({ ...valid, currentSkills: "JavaScript" });
  assert.equal(result.ok, false);
  assert.match(result.error, /currentSkills/);
  assert.match(result.error, /array/);
});

test("rejects currentSkills containing a blank or non-string element", () => {
  assert.match(validateCareerRequest({ ...valid, currentSkills: ["JavaScript", ""] }).error, /currentSkills/);
  assert.match(validateCareerRequest({ ...valid, currentSkills: ["JavaScript", 3] }).error, /currentSkills/);
});

test("rejects a targetRole longer than 200 characters", () => {
  const result = validateCareerRequest({ ...valid, targetRole: "x".repeat(201) });
  assert.equal(result.ok, false);
  assert.match(result.error, /200/);
});

test("accepts a valid weeksAvailable integer", () => {
  const result = validateCareerRequest({ ...valid, weeksAvailable: 6 });
  assert.equal(result.ok, true);
  assert.equal(result.value.weeksAvailable, 6);
});

test("rejects weeksAvailable given as a string, zero, above 52, or a fraction", () => {
  for (const bad of ["4", 0, 53, 2.5]) {
    const result = validateCareerRequest({ ...valid, weeksAvailable: bad });
    assert.equal(result.ok, false, `expected rejection for ${JSON.stringify(bad)}`);
    assert.match(result.error, /weeksAvailable/);
  }
});
