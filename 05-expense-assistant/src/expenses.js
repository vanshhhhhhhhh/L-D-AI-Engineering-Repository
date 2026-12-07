// Starter data from the brief: one simulated month, all amounts in INR.
export const expenses = [
  { id: 1, category: "food", amount: 450 },
  { id: 2, category: "travel", amount: 1200 },
  { id: 3, category: "shopping", amount: 2500 },
  { id: 4, category: "food", amount: 800 },
  { id: 5, category: "entertainment", amount: 1500 },
  { id: 6, category: "travel", amount: 600 },
  { id: 7, category: "food", amount: 950 },
  { id: 8, category: "shopping", amount: 3000 },
  { id: 9, category: "utilities", amount: 1800 },
  { id: 10, category: "entertainment", amount: 700 },
];

export const monthlyBudget = 20000;

const CURRENCY = "INR";

function normaliseCategory(category) {
  return String(category ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

function sum(list) {
  return list.reduce((acc, e) => acc + e.amount, 0);
}

function categoriesInOrder(list) {
  return [...new Set(list.map((e) => e.category))];
}

/**
 * In-memory store. The starter array is copied, so the read-only functions and the
 * exported data are never mutated; only add() changes the store, and only until restart.
 */
export function createExpenseStore(initial = expenses) {
  const records = initial.map((e) => ({ ...e }));
  return {
    list() {
      return records.map((e) => ({ ...e }));
    },
    add({ category, amount }) {
      const nextId = records.reduce((max, e) => Math.max(max, e.id), 0) + 1;
      const entry = { id: nextId, category: normaliseCategory(category), amount };
      records.push(entry);
      return { ...entry };
    },
  };
}

/** Deterministic total of all recorded expenses. */
export function getTotalExpenses(list) {
  return { total: sum(list), count: list.length, currency: CURRENCY };
}

/** Deterministic total for one category, or a not-found result listing the categories that exist. */
export function getCategoryExpenses(list, category) {
  const wanted = normaliseCategory(category);
  const matching = list.filter((e) => e.category === wanted);
  if (matching.length === 0) {
    return { found: false, category: wanted, availableCategories: categoriesInOrder(list) };
  }
  return { found: true, category: wanted, total: sum(matching), count: matching.length, currency: CURRENCY };
}

/** Spending grouped by category (amounts accumulated, not records counted), highest first. */
export function getExpenseBreakdown(list) {
  const totals = new Map();
  for (const e of list) totals.set(e.category, (totals.get(e.category) ?? 0) + e.amount);
  const breakdown = [...totals].map(([category, total]) => ({ category, total })).sort((a, b) => b.total - a.total);
  return { breakdown, highest: breakdown[0] ?? null, total: sum(list), currency: CURRENCY };
}

/** Budget, spent and remaining; with a proposed amount, whether that purchase still fits. */
export function getBudgetStatus(list, budget, proposedAmount) {
  const totalSpent = sum(list);
  const remaining = budget - totalSpent;
  const status = { budget, totalSpent, remaining, currency: CURRENCY };
  if (typeof proposedAmount === "number" && Number.isFinite(proposedAmount) && proposedAmount > 0) {
    const remainingAfterProposed = remaining - proposedAmount;
    status.proposedAmount = proposedAmount;
    status.remainingAfterProposed = remainingAfterProposed;
    status.exceedsBudget = remainingAfterProposed < 0;
    status.exceedsBy = remainingAfterProposed < 0 ? -remainingAfterProposed : 0;
  }
  return status;
}
