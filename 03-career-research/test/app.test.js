import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { withServer, postJson } from "./helpers.js";

const valid = {
  targetRole: "Backend Developer",
  currentSkills: ["JavaScript", "Node.js"],
  experienceLevel: "Fresher",
  location: "India",
};

test("returns 200 with only the final answer text and passes the validated profile", async () => {
  let received;
  const app = createApp({ analyze: async (value) => { received = value; return "1. Current market requirements..."; } });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/career/analyze", valid);
    assert.equal(status, 200);
    assert.deepEqual(body, { response: "1. Current market requirements..." });
    assert.deepEqual(received, { ...valid, weeksAvailable: 4 });
  });
});

test("returns 400 for a missing targetRole without invoking the agent", async () => {
  let calls = 0;
  const app = createApp({ analyze: async () => { calls += 1; return "x"; } });
  await withServer(app, async (base) => {
    const { targetRole, ...rest } = valid;
    const { status, body } = await postJson(base, "/career/analyze", rest);
    assert.equal(status, 400);
    assert.match(body.error, /targetRole/);
    assert.equal(calls, 0);
  });
});

test("returns 400 JSON for malformed JSON", async () => {
  const app = createApp({ analyze: async () => "x" });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/career/analyze", null, "{oops");
    assert.equal(status, 400);
    assert.match(body.error, /JSON/);
  });
});

test("returns 502 when the agent throws", async () => {
  const app = createApp({ analyze: async () => { throw new Error("boom"); } });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/career/analyze", valid);
    assert.equal(status, 502);
    assert.deepEqual(body, { error: "AI service failed" });
  });
});

test("returns 502 when the agent produces no final text", async () => {
  const app = createApp({ analyze: async () => "  " });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/career/analyze", valid);
    assert.equal(status, 502);
    assert.deepEqual(body, { error: "AI service failed" });
  });
});

test("GET /health returns ok and unknown routes return 404 JSON", async () => {
  const app = createApp({ analyze: async () => "x" });
  await withServer(app, async (base) => {
    const health = await fetch(`${base}/health`);
    assert.deepEqual(await health.json(), { ok: true });
    const missing = await fetch(`${base}/nope`);
    assert.equal(missing.status, 404);
    assert.match((await missing.json()).error, /Not found/);
  });
});
