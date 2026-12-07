import { test } from "node:test";
import assert from "node:assert/strict";
import { FakeToolCallingModel, tool } from "langchain";
import * as z from "zod";
import { createShoppingAgent, askAgent, SHOPPING_SYSTEM_PROMPT } from "../src/agent.js";
import { createCatalogTools } from "../src/tools.js";

function fakeSearchTool(calls) {
  return tool(
    async ({ query }) => {
      calls.push(query);
      return JSON.stringify({ results: [{ title: "Fake listing", url: "https://example.com/fake", content: "INR 52,990" }] });
    },
    { name: "tavily_search", description: "fake web search", schema: z.object({ query: z.string() }) },
  );
}

test("system prompt covers the tools, currency, stock rule and source links", () => {
  for (const name of ["search_product", "filter_products", "check_stock", "calculate_bundle_price", "tavily_search"]) {
    assert.ok(SHOPPING_SYSTEM_PROMPT.includes(name), `missing ${name}`);
  }
  assert.match(SHOPPING_SYSTEM_PROMPT, /INR/);
  assert.match(SHOPPING_SYSTEM_PROMPT, /out of stock/i);
  assert.match(SHOPPING_SYSTEM_PROMPT, /URL/);
  assert.match(SHOPPING_SYSTEM_PROMPT, /inclusive/i);
  assert.match(SHOPPING_SYSTEM_PROMPT, /like-for-like/i);
});

test("agent runs the internal tools the model requests and never the search tool for store lookups", async () => {
  const searchCalls = [];
  const model = new FakeToolCallingModel({
    toolCalls: [
      [
        { name: "filter_products", args: { category: "laptop", maxPrice: 60000, minRamGB: 16 }, id: "call-1", type: "tool_call" },
        { name: "check_stock", args: { productName: "Dell Inspiron" }, id: "call-2", type: "tool_call" },
      ],
      [],
    ],
  });
  const agent = createShoppingAgent({ model, tools: createCatalogTools(), searchTool: fakeSearchTool(searchCalls) });
  const result = await askAgent(agent, "Recommend an available 16GB laptop within 60000");

  assert.deepEqual(result.toolCalls.map((c) => c.name), ["filter_products", "check_stock"]);
  assert.match(result.toolCalls[0].result, /ASUS Vivobook/);
  assert.match(result.toolCalls[1].result, /out of stock/);
  assert.deepEqual(searchCalls, []);
  assert.equal(typeof result.text, "string");
  assert.ok(result.text.length > 0);
});

test("agent uses the search tool when the model requests an external comparison", async () => {
  const searchCalls = [];
  const model = new FakeToolCallingModel({
    toolCalls: [
      [{ name: "search_product", args: { productName: "ASUS Vivobook" }, id: "c1", type: "tool_call" }],
      [{ name: "tavily_search", args: { query: "ASUS Vivobook price India" }, id: "c2", type: "tool_call" }],
      [],
    ],
  });
  const agent = createShoppingAgent({ model, tools: createCatalogTools(), searchTool: fakeSearchTool(searchCalls) });
  const result = await askAgent(agent, "Compare ASUS Vivobook with online prices");
  assert.deepEqual(result.toolCalls.map((c) => c.name), ["search_product", "tavily_search"]);
  assert.deepEqual(searchCalls, ["ASUS Vivobook price India"]);
  assert.ok(result.text.length > 0);
});

test("agent answers directly when the model requests no tools", async () => {
  const model = new FakeToolCallingModel({ toolCalls: [[]] });
  const agent = createShoppingAgent({ model, tools: createCatalogTools(), searchTool: fakeSearchTool([]) });
  const result = await askAgent(agent, "What is an operating system?");
  assert.deepEqual(result.toolCalls, []);
  assert.ok(result.text.length > 0);
});
