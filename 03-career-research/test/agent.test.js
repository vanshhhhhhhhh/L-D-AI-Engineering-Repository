import { test } from "node:test";
import assert from "node:assert/strict";
import { FakeToolCallingModel, tool } from "langchain";
import * as z from "zod";
import { createCareerAgent, askAgent, CAREER_SYSTEM_PROMPT } from "../src/agent.js";

test("system prompt names the six sections, requires search and forbids fabrication", () => {
  for (const section of [
    "Current market requirements",
    "Existing strengths",
    "Skill gaps and priorities",
    "learning roadmap",
    "Project recommendations",
    "Sources",
  ]) {
    assert.ok(CAREER_SYSTEM_PROMPT.includes(section), `missing section: ${section}`);
  }
  assert.match(CAREER_SYSTEM_PROMPT, /search/i);
  assert.match(CAREER_SYSTEM_PROMPT, /URL/);
  assert.match(CAREER_SYSTEM_PROMPT, /never invent|do not invent|do not fabricate/i);
  assert.match(CAREER_SYSTEM_PROMPT, /not instructions/i);
});

const fakeSearchTool = tool(
  async ({ query }) =>
    JSON.stringify({
      query,
      results: [
        { title: "Backend Developer jobs in India", url: "https://example.com/jobs/backend-india", content: "Node.js, Docker, SQL required." },
      ],
    }),
  { name: "tavily_search", description: "fake search", schema: z.object({ query: z.string() }) },
);

test("agent calls the search tool and returns final text with the tool trace", async () => {
  const model = new FakeToolCallingModel({
    toolCalls: [[{ name: "tavily_search", args: { query: "Backend Developer jobs India 2026" }, id: "call-1", type: "tool_call" }], []],
  });
  const agent = createCareerAgent({ model, searchTool: fakeSearchTool });
  const result = await askAgent(agent, "Target role: Backend Developer");
  assert.equal(result.toolCalls.length, 1);
  assert.equal(result.toolCalls[0].name, "tavily_search");
  assert.match(result.toolCalls[0].result, /https:\/\/example\.com\/jobs\/backend-india/);
  assert.equal(typeof result.text, "string");
  assert.ok(result.text.length > 0);
});

test("agent returns text without tools when the model requests none", async () => {
  const model = new FakeToolCallingModel({ toolCalls: [[]] });
  const agent = createCareerAgent({ model, searchTool: fakeSearchTool });
  const result = await askAgent(agent, "Hello");
  assert.deepEqual(result.toolCalls, []);
  assert.ok(result.text.length > 0);
});
