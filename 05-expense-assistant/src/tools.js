import { tool } from "langchain";
import * as z from "zod";
import { getTotalExpenses, getCategoryExpenses, getExpenseBreakdown, getBudgetStatus } from "./expenses.js";

function log(name, args, summary) {
  console.log(`[tool] ${name} called with ${JSON.stringify(args)}`);
  console.log(`[tool] ${name} -> ${summary}`);
}

/**
 * Four independent read-only tools. Each one runs deterministic JavaScript over the
 * store's current records; the model only interprets the returned numbers.
 */
export function createExpenseTools(store, budget) {
  const getTotal = tool(
    async (args) => {
      const result = getTotalExpenses(store.list());
      log("get_total_expenses", args, `total INR ${result.total} over ${result.count} records`);
      return JSON.stringify(result);
    },
    {
      name: "get_total_expenses",
      description: "Returns the total amount spent this month across all recorded expenses, in INR. Takes no arguments.",
      schema: z.object({}),
    },
  );

  const getCategory = tool(
    async ({ category }) => {
      const result = getCategoryExpenses(store.list(), category);
      log("get_category_expenses", { category }, result.found ? `${result.category} INR ${result.total}` : `no recorded category "${result.category}"`);
      return JSON.stringify(result);
    },
    {
      name: "get_category_expenses",
      description:
        "Returns the total spent in one expense category this month, in INR, or found:false with the list of categories that exist when nothing is recorded under that category.",
      schema: z.object({
        category: z.string().describe("The expense category to total, e.g. food, travel, shopping, entertainment, utilities"),
      }),
    },
  );

  const getBreakdown = tool(
    async (args) => {
      const result = getExpenseBreakdown(store.list());
      log("get_expense_breakdown", args, `highest ${result.highest ? `${result.highest.category} INR ${result.highest.total}` : "none"}`);
      return JSON.stringify(result);
    },
    {
      name: "get_expense_breakdown",
      description:
        "Returns spending grouped by category, sorted from highest to lowest, plus the highest category and the overall total, in INR. Use it for questions about where money goes or how to cut spending. Takes no arguments.",
      schema: z.object({}),
    },
  );

  const getBudget = tool(
    async ({ proposedAmount }) => {
      const result = getBudgetStatus(store.list(), budget, proposedAmount);
      log(
        "get_budget_status",
        { proposedAmount },
        `remaining INR ${result.remaining}${"proposedAmount" in result ? `, proposed ${result.proposedAmount} ${result.exceedsBudget ? `exceeds by ${result.exceedsBy}` : "fits"}` : ""}`,
      );
      return JSON.stringify(result);
    },
    {
      name: "get_budget_status",
      description:
        "Returns the monthly budget, the total spent and the remaining balance, in INR. Optionally pass proposedAmount, an amount the user is considering spending; the result then also says whether it fits the remaining budget and by how much it would exceed it.",
      schema: z.object({
        proposedAmount: z
          .number()
          .positive()
          .finite()
          .optional()
          .describe("An amount in INR the user is considering spending; returns whether it fits the remaining budget"),
      }),
    },
  );

  return [getTotal, getCategory, getBreakdown, getBudget];
}

/** Bonus write tool. Only registered when the request explicitly authorizes changes. */
export function createAddExpenseTool(store) {
  return tool(
    async ({ category, amount }) => {
      const added = store.add({ category, amount });
      log("add_expense", { category, amount }, `recorded id ${added.id}`);
      return JSON.stringify({
        added,
        currency: "INR",
        note: "Recorded in memory only; all recorded changes are lost when the server restarts.",
      });
    },
    {
      name: "add_expense",
      description:
        "Records a new expense in INR for this month. Use only when the user explicitly asks to add or record an expense. The data is kept in memory and resets on restart.",
      schema: z.object({
        category: z.string().min(1).describe("Expense category, e.g. food"),
        amount: z.number().positive().finite().describe("Amount in INR, must be a positive number"),
      }),
    },
  );
}
