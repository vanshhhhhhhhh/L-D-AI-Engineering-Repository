import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { withServer, postJson } from "./helpers.js";

const valid = {
  topic: "JavaScript",
  difficulty: "beginner",
  question: "What is a closure in JavaScript?",
  candidateAnswer: "A closure is when a function is inside another function.",
};

test("GET /health returns ok", async () => {
  const app = createApp({ evaluate: async () => "unused" });
  await withServer(app, async (base) => {
    const res = await fetch(`${base}/health`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
  });
});

test("returns 200 with the evaluation text in the response field", async () => {
  let received;
  const app = createApp({ evaluate: async (input) => { received = input; return "Score: 4/10\nVerdict: Partially correct"; } });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/interview/evaluate", valid);
    assert.equal(status, 200);
    assert.deepEqual(body, { response: "Score: 4/10\nVerdict: Partially correct" });
    assert.deepEqual(received, valid);
  });
});

test("returns 400 for an empty candidate answer without calling the evaluator", async () => {
  let calls = 0;
  const app = createApp({ evaluate: async () => { calls += 1; return "x"; } });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/interview/evaluate", { ...valid, candidateAnswer: "" });
    assert.equal(status, 400);
    assert.match(body.error, /candidateAnswer/);
    assert.equal(calls, 0);
  });
});

test("returns 400 JSON for a malformed JSON body", async () => {
  const app = createApp({ evaluate: async () => "x" });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/interview/evaluate", null, "{not json");
    assert.equal(status, 400);
    assert.match(body.error, /JSON/);
  });
});

test("returns 502 with a generic message when the evaluator throws", async () => {
  const app = createApp({ evaluate: async () => { throw new Error("secret upstream detail"); } });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/interview/evaluate", valid);
    assert.equal(status, 502);
    assert.deepEqual(body, { error: "AI service failed" });
  });
});

test("returns 502 when the evaluator returns an empty answer", async () => {
  const app = createApp({ evaluate: async () => "   " });
  await withServer(app, async (base) => {
    const { status, body } = await postJson(base, "/interview/evaluate", valid);
    assert.equal(status, 502);
    assert.deepEqual(body, { error: "AI service failed" });
  });
});

test("returns 404 JSON for unknown routes", async () => {
  const app = createApp({ evaluate: async () => "x" });
  await withServer(app, async (base) => {
    const res = await fetch(`${base}/nope`);
    assert.equal(res.status, 404);
    assert.match((await res.json()).error, /Not found/);
  });
});
