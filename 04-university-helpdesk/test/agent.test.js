import { test } from "node:test";
import assert from "node:assert/strict";
import { FakeToolCallingModel } from "langchain";
import { createHelpdeskAgent, askAgent, HELPDESK_SYSTEM_PROMPT } from "../src/agent.js";

test("system prompt names the available topics and forbids inventing policies", () => {
  for (const topic of ["attendance", "examination", "fees", "library", "assignments", "scholarship"]) {
    assert.ok(HELPDESK_SYSTEM_PROMPT.includes(topic), `missing topic ${topic}`);
  }
  assert.match(HELPDESK_SYSTEM_PROMPT, /get_university_information/);
  assert.doesNotMatch(HELPDESK_SYSTEM_PROMPT, /75%|December 5|8 AM/); // policies must come from the tool
});

test("agent executes the custom tool and returns the final text with the tool trace", async () => {
  const model = new FakeToolCallingModel({
    toolCalls: [[{ name: "get_university_information", args: { topic: "library" }, id: "call-1", type: "tool_call" }], []],
  });
  const agent = createHelpdeskAgent({ model });
  const result = await askAgent(agent, "Can I enter the library at 9 PM?");
  assert.equal(result.toolCalls.length, 1);
  assert.equal(result.toolCalls[0].name, "get_university_information");
  assert.deepEqual(result.toolCalls[0].args, { topic: "library" });
  assert.match(result.toolCalls[0].result, /8 AM to 10 PM/);
  assert.equal(typeof result.text, "string");
  assert.ok(result.text.length > 0);
});

test("agent answers without tools when the model does not request any", async () => {
  const model = new FakeToolCallingModel({ toolCalls: [[]] });
  const agent = createHelpdeskAgent({ model });
  const result = await askAgent(agent, "Hello");
  assert.deepEqual(result.toolCalls, []);
  assert.ok(result.text.length > 0);
});
