import { test } from "node:test";
import assert from "node:assert/strict";
import { validateSupportRequest } from "../src/validation.js";

const valid = {
  customerName: "Rahul",
  complaint: "I received a damaged product yesterday.",
  tone: "professional",
};

test("accepts a valid request and returns the normalised value", () => {
  const result = validateSupportRequest(valid);
  assert.equal(result.ok, true);
  assert.deepEqual(result.value, valid);
});

test("rejects a missing body", () => {
  const result = validateSupportRequest(undefined);
  assert.equal(result.ok, false);
  assert.match(result.error, /JSON object/);
});

test("rejects an empty complaint", () => {
  const result = validateSupportRequest({ ...valid, complaint: "" });
  assert.equal(result.ok, false);
  assert.match(result.error, /complaint/);
});

test("rejects a whitespace-only customer name", () => {
  const result = validateSupportRequest({ ...valid, customerName: "   " });
  assert.equal(result.ok, false);
  assert.match(result.error, /customerName/);
});

test("rejects a non-string complaint", () => {
  const result = validateSupportRequest({ ...valid, complaint: 42 });
  assert.equal(result.ok, false);
  assert.match(result.error, /complaint/);
});

test("rejects an unsupported tone and lists the allowed ones", () => {
  const result = validateSupportRequest({ ...valid, tone: "angry" });
  assert.equal(result.ok, false);
  assert.match(result.error, /tone/);
  assert.match(result.error, /professional, friendly, apologetic/);
});

test("normalises tone case and surrounding whitespace", () => {
  const result = validateSupportRequest({ ...valid, tone: "  Friendly " });
  assert.equal(result.ok, true);
  assert.equal(result.value.tone, "friendly");
});

test("trims customer name and complaint", () => {
  const result = validateSupportRequest({ ...valid, customerName: " Rahul ", complaint: " Damaged. " });
  assert.equal(result.ok, true);
  assert.equal(result.value.customerName, "Rahul");
  assert.equal(result.value.complaint, "Damaged.");
});

test("rejects a complaint longer than 4000 characters", () => {
  const result = validateSupportRequest({ ...valid, complaint: "x".repeat(4001) });
  assert.equal(result.ok, false);
  assert.match(result.error, /4000/);
});
