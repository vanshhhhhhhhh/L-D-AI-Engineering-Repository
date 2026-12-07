import { test } from "node:test";
import assert from "node:assert/strict";
import { validateChatRequest } from "../src/validation.js";

test("accepts and trims a prompt, defaulting authorizeChanges to false", () => {
  assert.deepEqual(validateChatRequest({ prompt: "  How much have I spent? " }), {
    ok: true,
    value: { prompt: "How much have I spent?", authorizeChanges: false },
  });
});

test("passes through authorizeChanges when it is a boolean", () => {
  assert.equal(validateChatRequest({ prompt: "add", authorizeChanges: true }).value.authorizeChanges, true);
  assert.equal(validateChatRequest({ prompt: "add", authorizeChanges: false }).value.authorizeChanges, false);
});

test("rejects a non-boolean authorizeChanges", () => {
  const result = validateChatRequest({ prompt: "add", authorizeChanges: "yes" });
  assert.equal(result.ok, false);
  assert.match(result.error, /authorizeChanges/);
});

test("rejects a missing, blank or non-string prompt", () => {
  assert.equal(validateChatRequest({}).ok, false);
  assert.equal(validateChatRequest({ prompt: "   " }).ok, false);
  assert.equal(validateChatRequest({ prompt: 5 }).ok, false);
  assert.equal(validateChatRequest(null).ok, false);
});

test("rejects a prompt longer than 4000 characters", () => {
  const result = validateChatRequest({ prompt: "a".repeat(4001) });
  assert.equal(result.ok, false);
  assert.match(result.error, /4000/);
});
