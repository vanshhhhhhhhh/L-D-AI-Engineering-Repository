import { test } from "node:test";
import assert from "node:assert/strict";
import { validateEvaluateRequest } from "../src/validation.js";

const valid = {
  topic: "JavaScript",
  difficulty: "beginner",
  question: "What is a closure in JavaScript?",
  candidateAnswer: "A closure is when a function is inside another function.",
};

test("accepts a valid request and returns the trimmed value without a reference answer", () => {
  const result = validateEvaluateRequest(valid);
  assert.equal(result.ok, true);
  assert.deepEqual(result.value, valid);
  assert.equal("referenceAnswer" in result.value, false);
});

test("rejects a missing body", () => {
  const result = validateEvaluateRequest(undefined);
  assert.equal(result.ok, false);
  assert.match(result.error, /JSON object/);
});

for (const field of ["topic", "difficulty", "question", "candidateAnswer"]) {
  test(`rejects a missing ${field}`, () => {
    const body = { ...valid };
    delete body[field];
    const result = validateEvaluateRequest(body);
    assert.equal(result.ok, false);
    assert.match(result.error, new RegExp(field));
  });

  test(`rejects a blank ${field}`, () => {
    const result = validateEvaluateRequest({ ...valid, [field]: "" });
    assert.equal(result.ok, false);
    assert.match(result.error, new RegExp(field));
  });
}

test("rejects a non-string candidate answer", () => {
  const result = validateEvaluateRequest({ ...valid, candidateAnswer: 10 });
  assert.equal(result.ok, false);
  assert.match(result.error, /candidateAnswer/);
});

test("rejects a whitespace-only candidate answer", () => {
  const result = validateEvaluateRequest({ ...valid, candidateAnswer: "   \n " });
  assert.equal(result.ok, false);
  assert.match(result.error, /candidateAnswer/);
});

test("trims every field", () => {
  const result = validateEvaluateRequest({
    topic: " JavaScript ",
    difficulty: " beginner ",
    question: " What is a closure? ",
    candidateAnswer: " Nested function. ",
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.value, {
    topic: "JavaScript",
    difficulty: "beginner",
    question: "What is a closure?",
    candidateAnswer: "Nested function.",
  });
});

test("rejects a candidate answer longer than 4000 characters", () => {
  const result = validateEvaluateRequest({ ...valid, candidateAnswer: "x".repeat(4001) });
  assert.equal(result.ok, false);
  assert.match(result.error, /4000/);
});

test("rejects a topic longer than 200 characters", () => {
  const result = validateEvaluateRequest({ ...valid, topic: "x".repeat(201) });
  assert.equal(result.ok, false);
  assert.match(result.error, /200/);
});

test("accepts and trims an optional reference answer", () => {
  const result = validateEvaluateRequest({ ...valid, referenceAnswer: "  A closure retains access to its lexical scope. " });
  assert.equal(result.ok, true);
  assert.equal(result.value.referenceAnswer, "A closure retains access to its lexical scope.");
});

test("rejects a reference answer that is not a non-empty string", () => {
  assert.equal(validateEvaluateRequest({ ...valid, referenceAnswer: 42 }).ok, false);
  assert.equal(validateEvaluateRequest({ ...valid, referenceAnswer: "   " }).ok, false);
  assert.match(validateEvaluateRequest({ ...valid, referenceAnswer: [] }).error, /referenceAnswer/);
});
