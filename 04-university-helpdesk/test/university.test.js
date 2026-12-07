import { test } from "node:test";
import assert from "node:assert/strict";
import { lookupUniversityInformation, universityInformation, listTopics } from "../src/university.js";

test("starter data has the six fictional topics", () => {
  assert.deepEqual(listTopics(), ["attendance", "examination", "fees", "library", "assignments", "scholarship"]);
  assert.equal(universityInformation.length, 6);
});

test("finds an exact topic", () => {
  const result = lookupUniversityInformation("library");
  assert.deepEqual(result, { found: true, topic: "library", information: "The library is open from 8 AM to 10 PM." });
});

test("ignores case and surrounding or repeated spaces", () => {
  const result = lookupUniversityInformation("  FEES  ");
  assert.equal(result.found, true);
  assert.equal(result.topic, "fees");
});

test("matches a shorter form of a topic such as exam or scholarships", () => {
  assert.equal(lookupUniversityInformation("exam").topic, "examination");
  assert.equal(lookupUniversityInformation("exams").topic, "examination");
  assert.equal(lookupUniversityInformation("scholarships").topic, "scholarship");
  assert.equal(lookupUniversityInformation("fee").topic, "fees");
});

test("returns a not-found result listing the available topics for an unknown topic", () => {
  const result = lookupUniversityInformation("hostel wifi password");
  assert.equal(result.found, false);
  assert.equal(result.requestedTopic, "hostel wifi password");
  assert.deepEqual(result.availableTopics, listTopics());
});

test("returns not-found for a blank or non-string topic", () => {
  assert.equal(lookupUniversityInformation("   ").found, false);
  assert.equal(lookupUniversityInformation(undefined).found, false);
});
