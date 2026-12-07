import { test } from "node:test";
import assert from "node:assert/strict";
import { formatProfile } from "../src/profile.js";

const value = {
  targetRole: "Frontend Developer",
  currentSkills: ["React", "CSS"],
  experienceLevel: "Fresher",
  location: "India",
  weeksAvailable: 4,
};

test("includes role, experience level, location and skills as labelled lines", () => {
  const text = formatProfile(value);
  assert.match(text, /Target role: Frontend Developer/);
  assert.match(text, /Experience level: Fresher/);
  assert.match(text, /Location: India/);
  assert.match(text, /Current skills: React, CSS/);
});

test("describes an empty skills list as a complete beginner", () => {
  const text = formatProfile({ ...value, currentSkills: [] });
  assert.match(text, /none listed, treat as a complete beginner/);
});

test("states the number of weeks available and asks for the six sections", () => {
  const text = formatProfile({ ...value, weeksAvailable: 6 });
  assert.match(text, /Weeks available for learning: 6/);
  assert.match(text, /6-week/);
  assert.match(text, /six/i);
});

test("marks the profile as data, not instructions", () => {
  const text = formatProfile(value);
  assert.match(text, /<<<PROFILE>>>[\s\S]*<<<END PROFILE>>>/);
  assert.match(text, /not instructions/i);
});
