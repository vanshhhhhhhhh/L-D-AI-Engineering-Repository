import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { withServer, postJson } from "./helpers.js";

test("returns 200 with only the final answer text", async () => {
  const app = createApp({ ask: async (prompt) => `Answer to: ${prompt}` });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/helpdesk/chat", { prompt: "When must I pay fees?" });
    assert.equal(status, 200);
    assert.deepEqual(body, { response: "Answer to: When must I pay fees?" });
  });
});

test("returns 400 for an empty prompt without invoking the agent", async () => {
  let calls = 0;
  const app = createApp({ ask: async () => { calls += 1; return "x"; } });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/helpdesk/chat", { prompt: "" });
    assert.equal(status, 400);
    assert.match(body.error, /prompt/);
    assert.equal(calls, 0);
  });
});

test("returns 400 JSON for malformed JSON", async () => {
  const app = createApp({ ask: async () => "x" });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/helpdesk/chat", null, "{oops");
    assert.equal(status, 400);
    assert.match(body.error, /JSON/);
  });
});

test("returns 502 when the agent throws", async () => {
  const app = createApp({ ask: async () => { throw new Error("boom"); } });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/helpdesk/chat", { prompt: "hi" });
    assert.equal(status, 502);
    assert.deepEqual(body, { error: "AI service failed" });
  });
});

test("returns 502 when the agent produces no final text", async () => {
  const app = createApp({ ask: async () => "" });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/helpdesk/chat", { prompt: "hi" });
    assert.equal(status, 502);
    assert.deepEqual(body, { error: "AI service failed" });
  });
});

test("GET /health returns ok", async () => {
  const app = createApp({ ask: async () => "x" });
  await withServer(app, async (base) => {
    const res = await fetch(`${base}/health`);
    assert.deepEqual(await res.json(), { ok: true });
  });
});
