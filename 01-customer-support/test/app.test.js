import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { withServer, postJson } from "./helpers.js";

const valid = { customerName: "Rahul", complaint: "My order arrived damaged.", tone: "professional" };

test("GET /health returns ok", async () => {
  const app = createApp({ generateText: async () => "unused" });
  await withServer(app, async (base) => {
    const res = await fetch(`${base}/health`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
  });
});

test("returns 200 with the generated text in the response field", async () => {
  let received;
  const app = createApp({
    generateText: async (prompt) => {
      received = prompt;
      return "Dear Rahul, damaged products are eligible for replacement after verification.";
    },
  });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/support/reply", valid);
    assert.equal(status, 200);
    assert.deepEqual(body, {
      response: "Dear Rahul, damaged products are eligible for replacement after verification.",
    });
    assert.match(received, /My order arrived damaged\./);
  });
});

test("returns 400 for an empty complaint without calling the model", async () => {
  let calls = 0;
  const app = createApp({ generateText: async () => { calls += 1; return "x"; } });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/support/reply", { ...valid, complaint: "" });
    assert.equal(status, 400);
    assert.match(body.error, /complaint/);
    assert.equal(calls, 0);
  });
});

test("returns 400 for an unsupported tone", async () => {
  const app = createApp({ generateText: async () => "x" });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/support/reply", { ...valid, tone: "sarcastic" });
    assert.equal(status, 400);
    assert.match(body.error, /tone/);
  });
});

test("returns 400 JSON for a malformed JSON body", async () => {
  const app = createApp({ generateText: async () => "x" });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/support/reply", null, "{not json");
    assert.equal(status, 400);
    assert.match(body.error, /JSON/);
  });
});

test("returns 502 with a generic message when the model call throws", async () => {
  const app = createApp({ generateText: async () => { throw new Error("secret upstream detail"); } });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/support/reply", valid);
    assert.equal(status, 502);
    assert.deepEqual(body, { error: "AI service failed" });
  });
});

test("returns 502 when the model returns an empty answer", async () => {
  const app = createApp({ generateText: async () => "   " });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/support/reply", valid);
    assert.equal(status, 502);
    assert.deepEqual(body, { error: "AI service failed" });
  });
});

test("returns 404 JSON for unknown routes", async () => {
  const app = createApp({ generateText: async () => "x" });
  await withServer(app, async (base) => {
    const res = await fetch(`${base}/nope`);
    assert.equal(res.status, 404);
    assert.match((await res.json()).error, /Not found/);
  });
});
