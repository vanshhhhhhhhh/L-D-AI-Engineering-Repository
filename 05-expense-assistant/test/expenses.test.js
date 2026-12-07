import { test } from "node:test";
import assert from "node:assert/strict";
import {
  expenses,
  monthlyBudget,
  createExpenseStore,
  getTotalExpenses,
  getCategoryExpenses,
  getExpenseBreakdown,
  getBudgetStatus,
} from "../src/expenses.js";

test("starter data matches the brief", () => {
  assert.equal(expenses.length, 10);
  assert.equal(monthlyBudget, 20000);
});

test("total expenses are INR 13,500 across 10 records", () => {
  assert.deepEqual(getTotalExpenses(expenses), { total: 13500, count: 10, currency: "INR" });
});

test("total of an empty list is 0", () => {
  assert.deepEqual(getTotalExpenses([]), { total: 0, count: 0, currency: "INR" });
});

test("category totals match the reference table", () => {
  assert.equal(getCategoryExpenses(expenses, "food").total, 2200);
  assert.equal(getCategoryExpenses(expenses, "travel").total, 1800);
  assert.equal(getCategoryExpenses(expenses, "shopping").total, 5500);
  assert.equal(getCategoryExpenses(expenses, "entertainment").total, 2200);
  assert.equal(getCategoryExpenses(expenses, "utilities").total, 1800);
});

test("category lookup returns count and currency and ignores case and spaces", () => {
  assert.deepEqual(getCategoryExpenses(expenses, "  FOOD "), { found: true, category: "food", total: 2200, count: 3, currency: "INR" });
});

test("unknown category rent is reported as not found with the available categories", () => {
  const result = getCategoryExpenses(expenses, "rent");
  assert.equal(result.found, false);
  assert.equal(result.category, "rent");
  assert.deepEqual(result.availableCategories, ["food", "travel", "shopping", "entertainment", "utilities"]);
});

test("breakdown groups by category, sorts by total descending and names shopping as highest", () => {
  const result = getExpenseBreakdown(expenses);
  assert.deepEqual(result.breakdown, [
    { category: "shopping", total: 5500 },
    { category: "food", total: 2200 },
    { category: "entertainment", total: 2200 },
    { category: "travel", total: 1800 },
    { category: "utilities", total: 1800 },
  ]);
  assert.deepEqual(result.highest, { category: "shopping", total: 5500 });
  assert.equal(result.total, 13500);
  assert.equal(result.currency, "INR");
});

test("breakdown of an empty list has no highest category", () => {
  const result = getExpenseBreakdown([]);
  assert.deepEqual(result.breakdown, []);
  assert.equal(result.highest, null);
  assert.equal(result.total, 0);
});

test("budget status reports INR 6,500 remaining", () => {
  assert.deepEqual(getBudgetStatus(expenses, monthlyBudget), { budget: 20000, totalSpent: 13500, remaining: 6500, currency: "INR" });
});

test("a proposed INR 8,000 purchase exceeds the budget by INR 1,500", () => {
  const result = getBudgetStatus(expenses, monthlyBudget, 8000);
  assert.equal(result.proposedAmount, 8000);
  assert.equal(result.remainingAfterProposed, -1500);
  assert.equal(result.exceedsBudget, true);
  assert.equal(result.exceedsBy, 1500);
});

test("a proposed purchase that fits reports exceedsBy 0", () => {
  const result = getBudgetStatus(expenses, monthlyBudget, 6500);
  assert.equal(result.exceedsBudget, false);
  assert.equal(result.exceedsBy, 0);
  assert.equal(result.remainingAfterProposed, 0);
});

test("a non-positive or non-finite proposed amount is ignored", () => {
  assert.equal("proposedAmount" in getBudgetStatus(expenses, monthlyBudget, -5), false);
  assert.equal("proposedAmount" in getBudgetStatus(expenses, monthlyBudget, Infinity), false);
});

test("store.add appends with the next id and list() reflects it, while the starter array is untouched", () => {
  const store = createExpenseStore();
  const before = store.list().length;
  const entry = store.add({ category: "food", amount: 300 });
  assert.deepEqual(entry, { id: 11, category: "food", amount: 300 });
  assert.equal(store.list().length, before + 1);
  assert.equal(getTotalExpenses(store.list()).total, 13800);
  assert.equal(expenses.length, 10);
  assert.equal(getTotalExpenses(expenses).total, 13500);
});

test("store.list returns a copy that cannot mutate the store", () => {
  const store = createExpenseStore();
  store.list().push({ id: 99, category: "x", amount: 1 });
  assert.equal(store.list().length, 10);
});
