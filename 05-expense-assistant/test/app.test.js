import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { withServer, postJson } from "./helpers.js";

test("returns 200 with only the final answer text", async () => {
  const app = createApp({ ask: async (prompt) => `Answer to: ${prompt}` });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/expenses/chat", { prompt: "How much have I spent?" });
    assert.equal(status, 200);
    assert.deepEqual(body, { response: "Answer to: How much have I spent?" });
  });
});

test("passes authorizeChanges:true through to ask and defaults it to false", async () => {
  const seen = [];
  const app = createApp({ ask: async (_prompt, options) => { seen.push(options.authorizeChanges); return "ok"; } });
  await withServer(app, async (base) => {
    await postJson(base, "/expenses/chat", { prompt: "Add INR 300 for food", authorizeChanges: true });
    await postJson(base, "/expenses/chat", { prompt: "Add INR 300 for food" });
    assert.deepEqual(seen, [true, false]);
  });
});

test("returns 400 for a non-boolean authorizeChanges", async () => {
  const app = createApp({ ask: async () => "x" });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/expenses/chat", { prompt: "hi", authorizeChanges: "yes" });
    assert.equal(status, 400);
    assert.match(body.error, /authorizeChanges/);
  });
});

test("returns 400 for an empty prompt without invoking the agent", async () => {
  let calls = 0;
  const app = createApp({ ask: async () => { calls += 1; return "x"; } });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/expenses/chat", { prompt: "" });
    assert.equal(status, 400);
    assert.match(body.error, /prompt/);
    assert.equal(calls, 0);
  });
});

test("returns 400 JSON for malformed JSON", async () => {
  const app = createApp({ ask: async () => "x" });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/expenses/chat", null, "{oops");
    assert.equal(status, 400);
    assert.match(body.error, /JSON/);
  });
});

test("returns 502 when the agent throws", async () => {
  const app = createApp({ ask: async () => { throw new Error("boom"); } });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/expenses/chat", { prompt: "hi" });
    assert.equal(status, 502);
    assert.deepEqual(body, { error: "AI service failed" });
  });
});

test("returns 502 when the agent produces no final text", async () => {
  const app = createApp({ ask: async () => "" });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/expenses/chat", { prompt: "hi" });
    assert.equal(status, 502);
    assert.deepEqual(body, { error: "AI service failed" });
  });
});

test("GET /health returns ok and unknown routes give 404 JSON", async () => {
  const app = createApp({ ask: async () => "x" });
  await withServer(app, async (base) => {
    assert.deepEqual(await (await fetch(`${base}/health`)).json(), { ok: true });
    const res = await fetch(`${base}/nope`);
    assert.equal(res.status, 404);
  });
});
