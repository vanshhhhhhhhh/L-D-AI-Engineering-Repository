import { test } from "node:test";
import assert from "node:assert/strict";
import { validatePromptRequest } from "../src/validation.js";

test("accepts and trims a non-empty prompt", () => {
  assert.deepEqual(validatePromptRequest({ prompt: "  When are fees due? " }), { ok: true, value: { prompt: "When are fees due?" } });
});

test("rejects a missing, blank or non-string prompt", () => {
  assert.equal(validatePromptRequest({}).ok, false);
  assert.equal(validatePromptRequest({ prompt: "   " }).ok, false);
  assert.equal(validatePromptRequest({ prompt: ["x"] }).ok, false);
  assert.equal(validatePromptRequest(null).ok, false);
});

test("rejects a prompt longer than 4000 characters", () => {
  const result = validatePromptRequest({ prompt: "a".repeat(4001) });
  assert.equal(result.ok, false);
  assert.match(result.error, /4000/);
});
