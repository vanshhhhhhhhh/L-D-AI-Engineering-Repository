import { test } from "node:test";
import assert from "node:assert/strict";
import { AIMessage } from "@langchain/core/messages";
import { createEvaluator } from "../src/llm.js";

const input = {
  topic: "JavaScript",
  difficulty: "beginner",
  question: "What is a closure in JavaScript?",
  candidateAnswer: "A closure is when a function is inside another function.",
};

test("returns the trimmed text of an AI message with string content", async () => {
  const fakeLlm = { invoke: async () => new AIMessage("  Score: 4/10\nVerdict: Partially correct  ") };
  const evaluate = createEvaluator(fakeLlm);
  assert.equal(await evaluate(input), "Score: 4/10\nVerdict: Partially correct");
});

test("joins text blocks when the AI message content is an array", async () => {
  const fakeLlm = {
    invoke: async () => new AIMessage({ content: [{ type: "text", text: "Score: 9/10\n" }, { type: "text", text: "Verdict: Correct" }] }),
  };
  const evaluate = createEvaluator(fakeLlm);
  assert.equal(await evaluate(input), "Score: 9/10\nVerdict: Correct");
});

test("passes system and user messages containing the candidate answer to invoke", async () => {
  let received;
  const fakeLlm = { invoke: async (messages) => { received = messages; return new AIMessage("ok"); } };
  await createEvaluator(fakeLlm)(input);
  assert.equal(received.length, 2);
  assert.equal(received[0].role, "system");
  assert.equal(received[1].role, "user");
  assert.match(received[1].content, /A closure is when a function is inside another function\./);
});

test("returns an empty string when the model returns no text", async () => {
  const fakeLlm = { invoke: async () => new AIMessage("") };
  assert.equal(await createEvaluator(fakeLlm)(input), "");
});
