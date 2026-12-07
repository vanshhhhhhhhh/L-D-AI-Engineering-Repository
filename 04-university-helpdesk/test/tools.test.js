import { test } from "node:test";
import assert from "node:assert/strict";
import { universityInformationTool } from "../src/tools.js";

test("tool is named get_university_information and has a description", () => {
  assert.equal(universityInformationTool.name, "get_university_information");
  assert.match(universityInformationTool.description, /universit/i);
});

test("tool.invoke with a valid topic returns the policy as a JSON string", async () => {
  const raw = await universityInformationTool.invoke({ topic: "attendance" });
  const parsed = JSON.parse(raw);
  assert.equal(parsed.found, true);
  assert.match(parsed.information, /75%/);
});

test("tool.invoke with an unknown topic returns the not-found result, not an error", async () => {
  const parsed = JSON.parse(await universityInformationTool.invoke({ topic: "parking" }));
  assert.equal(parsed.found, false);
  assert.ok(Array.isArray(parsed.availableTopics));
});

test("tool.invoke rejects a non-string topic through the Zod schema", async () => {
  await assert.rejects(() => universityInformationTool.invoke({ topic: 42 }));
});
