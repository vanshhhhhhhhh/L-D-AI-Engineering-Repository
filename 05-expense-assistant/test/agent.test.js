import { test } from "node:test";
import assert from "node:assert/strict";
import { FakeToolCallingModel } from "langchain";
import { createExpenseStore, monthlyBudget } from "../src/expenses.js";
import { createExpenseTools } from "../src/tools.js";
import { createExpenseAgent, askAgent, EXPENSE_SYSTEM_PROMPT } from "../src/agent.js";

test("system prompt names the four tools, INR, and forbids mental arithmetic", () => {
  for (const name of ["get_total_expenses", "get_category_expenses", "get_expense_breakdown", "get_budget_status"]) {
    assert.ok(EXPENSE_SYSTEM_PROMPT.includes(name), `missing ${name}`);
  }
  assert.match(EXPENSE_SYSTEM_PROMPT, /INR/);
  assert.match(EXPENSE_SYSTEM_PROMPT, /arithmetic/i);
  assert.doesNotMatch(EXPENSE_SYSTEM_PROMPT, /13,?500|6,?500/); // figures must come from tools
});

test("agent executes two tools in one turn and returns final text with the trace", async () => {
  const model = new FakeToolCallingModel({
    toolCalls: [
      [
        { name: "get_expense_breakdown", args: {}, id: "call-1", type: "tool_call" },
        { name: "get_budget_status", args: {}, id: "call-2", type: "tool_call" },
      ],
      [],
    ],
  });
  const tools = createExpenseTools(createExpenseStore(), monthlyBudget);
  const agent = createExpenseAgent({ model, tools });
  const result = await askAgent(agent, "Where am I spending the most and how much budget is left?");
  const names = result.toolCalls.map((c) => c.name);
  assert.deepEqual(names, ["get_expense_breakdown", "get_budget_status"]);
  assert.match(result.toolCalls[0].result, /5500/);
  assert.match(result.toolCalls[1].result, /6500/);
  assert.ok(result.text.length > 0);
});

test("agent answers without tools when none are requested", async () => {
  const model = new FakeToolCallingModel({ toolCalls: [[]] });
  const agent = createExpenseAgent({ model, tools: createExpenseTools(createExpenseStore(), monthlyBudget) });
  const result = await askAgent(agent, "Hello");
  assert.deepEqual(result.toolCalls, []);
  assert.ok(result.text.length > 0);
});
