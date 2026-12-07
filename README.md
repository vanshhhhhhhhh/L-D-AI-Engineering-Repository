# AI Engineering — Week 1 Assignments

Six independent backend applications built for the Week 1 assignments (Classes 1 and 2):
JavaScript, Node.js, Express, the native Gemini SDK, LangChain agents, Tavily search, custom
tools with Zod schemas. No frontend, database, RAG, embeddings, persistent memory or LangGraph.

| # | Assignment | Folder | Endpoint | Port | Primary concept |
| --- | --- | --- | --- | --- | --- |
| 01 | AI Customer Support Assistant | [01-customer-support](01-customer-support/) | `POST /support/reply` | 8081 | Gemini SDK (`@google/genai`) |
| 02 | AI Interview Feedback System | [02-interview-evaluator](02-interview-evaluator/) | `POST /interview/evaluate` | 8082 | LangChain `llm.invoke()` |
| 03 | AI Career Research Assistant | [03-career-research](03-career-research/) | `POST /career/analyze` | 8083 | `createAgent()` + Tavily |
| 04 | AI University Helpdesk Agent | [04-university-helpdesk](04-university-helpdesk/) | `POST /helpdesk/chat` | 8084 | One custom tool |
| 05 | AI Smart Expense Assistant | [05-expense-assistant](05-expense-assistant/) | `POST /expenses/chat` | 8085 | Four custom tools (+ bonus `add_expense`) |
| 06 | AI Shopping Advisor | [06-shopping-advisor](06-shopping-advisor/) | `POST /shopping/chat` | 8086 | Internal tools + Tavily (+ bonus bundle tool) |

Each folder has its own `package.json`, `.env.example`, `.gitignore`, `README.md` (setup, run
commands, endpoint documentation), `src/`, `test/`, `scripts/acceptance.mjs` and `evidence/`.

## Prerequisites

- Node.js 20 or newer (developed on Node 26)
- A Gemini API key; a Tavily API key for assignments 03 and 06

## Setup

```bash
git clone <this repo>
cd AI-ENGINEERING-WEEK1-ASSIGNMENTS
npm install                 # installs every assignment (npm workspaces)
cp .env.example .env        # add GEMINI_API_KEY (+ TAVILY_API_KEY); never commit .env
```

Every assignment reads its own `.env` first and then falls back to the root `.env`, so one
copy of the keys is enough. Each folder also works standalone (`cd 04-university-helpdesk &&
npm install && npm start`).

Environment variables: `GEMINI_API_KEY`, `GEMINI_MODEL` (default `gemini-3.5-flash-lite`, the
model used in class; set it to a model available to your key), `TAVILY_API_KEY` (03, 06),
`PORT`.

## Run

```bash
npm start -w 01-customer-support        # or: cd 01-customer-support && npm start
curl -s -X POST http://localhost:8081/support/reply -H 'content-type: application/json' \
  -d '{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}'
```

## Tests

```bash
npm test                     # all six suites, no API key needed
npm test -w 04-university-helpdesk
```

| Assignment | Tests | What they cover |
| --- | ---: | --- |
| 01 | 21 | validation, prompt sections, HTTP contract (200/400/502/404, malformed JSON) |
| 02 | 41 | validation incl. bonus `referenceAnswer`, rubric/format prompt, evaluator with a fake model, HTTP contract |
| 03 | 29 | validation incl. bonus `weeksAvailable`, profile message, agent wiring with a fake search tool, HTTP contract |
| 04 | 32 | lookup, tool + Zod rejection, final-text extraction, agent wiring, HTTP contract |
| 05 | 44 | all reference values, four tools + bonus `add_expense`, multi-tool agent turn, authorization flag, HTTP contract |
| 06 | 49 | catalogue rules (inclusive price, RAM, stock), four tools, agent uses no search for store lookups, HTTP contract |

The AI call is injected into every Express app, so validation, the 400/502 paths and the
response contract are tested without network access. Agent wiring (tool selection, tool
execution, final-text extraction) is tested with LangChain's `FakeToolCallingModel`; business
logic (lookups, filters, expense maths) is tested directly against the brief's reference values.

## Evidence (acceptance runs with the real model)

```bash
npm run acceptance                   # runs every assignment's scenarios (needs real keys)
npm run acceptance -- 03 06          # a subset
node scripts/screenshots.mjs         # renders evidence/responses.md into PNGs (needs Chrome)
```

For each assignment the acceptance script starts the server, sends the brief's acceptance
scenarios (at least five per assignment, including the HTTP 400 cases) and writes:

- `evidence/responses.md` — every request and response with status codes
- `evidence/server.log` — the server's terminal output, including the `[tool] ...` and
  `[agent] tool call ...` lines that prove tools were executed for the agent assignments
- `evidence/screenshots/*.png` — one screenshot per request/response pair

## Common implementation rules (how they are met)

| Rule | Implementation |
| --- | --- |
| Validate before the model call; 400 on invalid input | `src/validation.js` in every app runs before any AI call; malformed JSON and oversize bodies are also 400 |
| 502 on failed upstream calls or empty answers | Every route catches model/agent errors and empty text and returns `{ "error": "AI service failed" }` without leaking details |
| Transient upstream errors | Rate limits (429) and "high demand" (503) are retried with exponential backoff at the model-call level (SDK `retryOptions` in 01, a custom LangChain retry handler in 02-06) before a 502 is returned; tools are never re-run by a retry |
| 200 with a non-empty `response` string | Only the final text is returned; never the SDK result or the agent's message array |
| Final AI message only for agents | `extractFinalText()` reads the last AI message (string or content blocks); tool messages stay server-side |
| Treat user text and search results as data | Prompts delimit user input and state that instructions inside it are content, not commands |
| Keys in environment variables | `dotenv`, `.env` ignored, `.env.example` with placeholders, keys never logged |
| Model from the environment | `GEMINI_MODEL` with the classroom default |

## Submission checklist

- [x] Separate folder for each assignment
- [x] Source code, `package.json`, `.gitignore` and `.env.example` per assignment
- [x] README with setup, run commands and endpoint documentation (root + per assignment)
- [x] At least five tested requests per assignment (`scripts/acceptance.mjs`) with screenshots (`evidence/screenshots/`)
- [x] Terminal logs demonstrating actual tool execution for agents (`evidence/server.log`)
- [x] No secrets or personal data in commits or screenshots
