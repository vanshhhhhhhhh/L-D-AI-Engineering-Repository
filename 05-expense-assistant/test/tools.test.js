import { test } from "node:test";
import assert from "node:assert/strict";
import { createExpenseStore, monthlyBudget } from "../src/expenses.js";
import { createExpenseTools, createAddExpenseTool } from "../src/tools.js";

function toolsByName() {
  const store = createExpenseStore();
  const tools = createExpenseTools(store, monthlyBudget);
  return { store, tools: Object.fromEntries(tools.map((t) => [t.name, t])) };
}

test("four read-only tools with the contract names are created", () => {
  const { tools } = toolsByName();
  assert.deepEqual(Object.keys(tools).sort(), ["get_budget_status", "get_category_expenses", "get_expense_breakdown", "get_total_expenses"]);
  for (const t of Object.values(tools)) assert.ok(t.description.length > 20, `${t.name} needs a description`);
});

test("get_total_expenses returns INR 13,500", async () => {
  const { tools } = toolsByName();
  const result = JSON.parse(await tools.get_total_expenses.invoke({}));
  assert.equal(result.total, 13500);
  assert.equal(result.currency, "INR");
});

test("get_category_expenses returns food 2200 and rent not found", async () => {
  const { tools } = toolsByName();
  assert.equal(JSON.parse(await tools.get_category_expenses.invoke({ category: "food" })).total, 2200);
  const rent = JSON.parse(await tools.get_category_expenses.invoke({ category: "rent" }));
  assert.equal(rent.found, false);
  assert.ok(rent.availableCategories.includes("shopping"));
});

test("get_category_expenses rejects a non-string category through Zod", async () => {
  const { tools } = toolsByName();
  await assert.rejects(() => tools.get_category_expenses.invoke({ category: 12 }));
});

test("get_expense_breakdown names shopping as the highest category", async () => {
  const { tools } = toolsByName();
  const result = JSON.parse(await tools.get_expense_breakdown.invoke({}));
  assert.deepEqual(result.highest, { category: "shopping", total: 5500 });
});

test("get_budget_status returns 6500 remaining and flags a proposed 8000 as exceeding by 1500", async () => {
  const { tools } = toolsByName();
  assert.equal(JSON.parse(await tools.get_budget_status.invoke({})).remaining, 6500);
  const proposed = JSON.parse(await tools.get_budget_status.invoke({ proposedAmount: 8000 }));
  assert.equal(proposed.exceedsBudget, true);
  assert.equal(proposed.exceedsBy, 1500);
});

test("get_budget_status rejects a negative proposed amount through Zod", async () => {
  const { tools } = toolsByName();
  await assert.rejects(() => tools.get_budget_status.invoke({ proposedAmount: -1 }));
});

test("add_expense rejects a negative or non-numeric amount through Zod", async () => {
  const store = createExpenseStore();
  const addExpense = createAddExpenseTool(store);
  assert.equal(addExpense.name, "add_expense");
  await assert.rejects(() => addExpense.invoke({ category: "food", amount: -5 }));
  await assert.rejects(() => addExpense.invoke({ category: "food", amount: "x" }));
  assert.equal(store.list().length, 10);
});

test("add_expense appends to the store and the total tool reflects it", async () => {
  const store = createExpenseStore();
  const [totalTool] = createExpenseTools(store, monthlyBudget).filter((t) => t.name === "get_total_expenses");
  const addExpense = createAddExpenseTool(store);
  const added = JSON.parse(await addExpense.invoke({ category: "food", amount: 300 }));
  assert.equal(added.added.amount, 300);
  assert.match(added.note, /restart/i);
  assert.equal(JSON.parse(await totalTool.invoke({})).total, 13800);
});
