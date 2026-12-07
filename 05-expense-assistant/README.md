# Assignment 05 — AI Smart Expense Assistant

A LangChain agent that answers natural-language questions about one month of expenses by
calling four independent custom tools. All arithmetic (totals, category sums, grouping,
remaining budget, whether a purchase fits) is deterministic JavaScript; the model only
interprets the numbers the tools return. No web search is used.

## Setup

```bash
npm install                      # from this folder, or from the repo root (workspaces)
cp .env.example .env             # then put your real GEMINI_API_KEY in .env
npm start                        # http://localhost:8085
```

Environment variables: `GEMINI_API_KEY` (required), `GEMINI_MODEL` (default
`gemini-3.5-flash-lite`), `PORT` (default 8085). A `.env` in the repository root is used as a
fallback.

## Endpoint

`POST /expenses/chat`

```json
{ "prompt": "Where am I spending the most money and how much budget is left?" }
```

| Field | Type | Notes |
| --- | --- | --- |
| `prompt` | string, required | Non-empty, at most 4000 characters |
| `authorizeChanges` | boolean, optional | `true` enables the bonus `add_expense` tool for this request only; default `false` |

| Status | Body | When |
| --- | --- | --- |
| 200 | `{ "response": "<final answer>" }` | Valid prompt, agent produced a final answer |
| 400 | `{ "error": "..." }` | Missing / blank / non-string prompt, prompt over 4000 chars, non-boolean `authorizeChanges`, malformed JSON |
| 502 | `{ "error": "AI service failed" }` | Model or agent failed, or no final text |

`GET /health` → `{ "ok": true }`.

```bash
curl -s -X POST http://localhost:8085/expenses/chat \
  -H 'content-type: application/json' -d '{"prompt":"Can I spend another INR 8,000?"}'
```

## Tools

| Tool | Input (Zod) | Output |
| --- | --- | --- |
| `get_total_expenses` | `{}` | `{ total, count, currency }` |
| `get_category_expenses` | `{ category: string }` | `{ found: true, category, total, count, currency }` or `{ found: false, category, availableCategories }` |
| `get_expense_breakdown` | `{}` | `{ breakdown: [{category, total}] (highest first), highest, total, currency }` |
| `get_budget_status` | `{ proposedAmount?: positive number }` | `{ budget, totalSpent, remaining, currency }` plus `{ proposedAmount, remainingAfterProposed, exceedsBudget, exceedsBy }` when an amount is proposed |
| `add_expense` (bonus) | `{ category: string, amount: positive number }` | `{ added, currency, note }`; only registered when the request sets `authorizeChanges: true` |

Reference values computed by `src/expenses.js` from the starter data (pinned by tests):
food 2,200 · travel 1,800 · shopping 5,500 (highest) · entertainment 2,200 · utilities 1,800 ·
total 13,500 · remaining 6,500 of the 20,000 budget · a proposed 8,000 exceeds the budget by
1,500 · "rent" is reported as not recorded.

Every tool execution is logged, which is how real tool use is demonstrated:

```
[tool] get_expense_breakdown called with {}
[tool] get_expense_breakdown -> highest shopping INR 5500
[tool] get_budget_status called with {}
[tool] get_budget_status -> remaining INR 6500
[agent] tool call 1: get_expense_breakdown({}) -> {"breakdown":[...
[agent] tool call 2: get_budget_status({}) -> {"budget":20000,...
```

## Authorization for the bonus write tool

The server builds two agents over the same in-memory store: a read-only agent with the four
read tools and a write-enabled agent that also has `add_expense`. The HTTP layer picks the
write-enabled agent only when the request body contains `authorizeChanges: true`. For any
other request the write tool does not exist, so the model cannot call it no matter what the
prompt says; model instructions alone are not the permission check. The store starts from a
copy of the starter data and every recorded change is lost on restart (the tool says so).

## Files

| File | Responsibility |
| --- | --- |
| `src/expenses.js` | Starter data, in-memory store, the four pure calculation functions |
| `src/tools.js` | `createExpenseTools(store, budget)` (4 read tools) and `createAddExpenseTool(store)` (bonus) with Zod schemas and logging |
| `src/agent.js` | `createAgent` with the tools and the system prompt; `askAgent` returns final text only |
| `src/llm.js` | Reusable `ChatGoogle` model, `extractFinalText`, tool-trace logging |
| `src/validation.js` | Prompt + `authorizeChanges` validation (400 before any model call) |
| `src/app.js` | Express route, 400/502 handling, JSON error middleware |
| `src/server.js` | Entry point: store, agents, authorization switch |

## Tests and evidence

```bash
npm test             # 44 tests: reference values, store isolation, each tool (incl. Zod
                     # rejections and the write tool), agent wiring with langchain's
                     # FakeToolCallingModel (two tools in one turn), validation, HTTP behaviour
npm run acceptance   # needs a real key: runs the 13 acceptance prompts, writes evidence/
```

`evidence/responses.md` holds every request/response and `evidence/server.log` the terminal
output with the tool-execution lines.
