import { test } from "node:test";
import assert from "node:assert/strict";
import { retryTransientErrors } from "../src/llm.js";

function errorWith(message, status) {
  const error = new Error(message);
  if (status !== undefined) error.status = status;
  return error;
}

test("gives up immediately on a client error such as an invalid API key", () => {
  assert.throws(() => retryTransientErrors(errorWith("API key not valid. Please pass a valid API key.", 400)));
});

test("retries a 429 even when Gemini's message mentions quota, because the limit is usually per minute", () => {
  assert.doesNotThrow(() =>
    retryTransientErrors(errorWith("You exceeded your current quota, please check your plan and billing details.", 429)),
  );
});

test("retries a 503 high-demand error", () => {
  assert.doesNotThrow(() => retryTransientErrors(errorWith("This model is currently experiencing high demand.", 503)));
});

test("recognises transient errors from the message alone when no status is attached", () => {
  assert.doesNotThrow(() => retryTransientErrors(errorWith("You exceeded your current quota, please check your plan.")));
  assert.doesNotThrow(() => retryTransientErrors(errorWith("This model is currently experiencing high demand.")));
});

test("does not retry unknown errors or aborts", () => {
  assert.throws(() => retryTransientErrors(errorWith("Something unexpected happened")));
  assert.throws(() => retryTransientErrors(Object.assign(errorWith("The operation was aborted"), { name: "AbortError" })));
});
