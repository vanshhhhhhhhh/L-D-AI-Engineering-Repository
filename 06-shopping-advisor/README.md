# Assignment 06 — AI Shopping Advisor and Market Comparison Agent

A LangChain agent that answers shopping questions from a fictional store catalogue through
three custom tools (plus a bonus bundle calculator) and uses Tavily web search only when the
user asks for market research or an explicit comparison with external prices.

## Setup

```bash
npm install                      # from this folder, or from the repo root (workspaces)
cp .env.example .env             # then put your real GEMINI_API_KEY and TAVILY_API_KEY in .env
npm start                        # http://localhost:8086
```

Environment variables: `GEMINI_API_KEY` (required), `TAVILY_API_KEY` (required),
`GEMINI_MODEL` (default `gemini-3.5-flash-lite`), `PORT` (default 8086). A `.env` in the
repository root is used as a fallback. The server refuses to start without both keys.

## Endpoint

`POST /shopping/chat`

```json
{ "prompt": "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?" }
```

| Status | Body | When |
| --- | --- | --- |
| 200 | `{ "response": "<final answer>" }` | Valid prompt, agent produced a final answer |
| 400 | `{ "error": "..." }` | Missing / blank / non-string prompt, prompt over 4000 chars, malformed JSON |
| 502 | `{ "error": "AI service failed" }` | Model, tool or search failure, or no final text |

`GET /health` → `{ "ok": true }`.

```bash
curl -s -X POST http://localhost:8086/shopping/chat \
  -H 'content-type: application/json' \
  -d '{"prompt":"Recommend an available laptop with at least 16GB RAM within INR 60,000."}'
```

## Tools

| Tool | Type | Input (Zod) | Output |
| --- | --- | --- | --- |
| `search_product` | Custom | `{ productName: string }` | `{found, product:{name, price, stock, inStock, ram, currency:"INR"}}` or `{found:false, suggestions}` |
| `filter_products` | Custom | `{ category: string, maxPrice?: number ≥ 0, minRamGB?: number > 0 }` | `{matches:[{name, price, stock, inStock, ram}], count}` sorted by price |
| `check_stock` | Custom | `{ productName: string }` | `{found, name, stock, inStock, availability}` |
| `calculate_bundle_price` | Custom (bonus) | `{ items:[{productName, quantity ≥ 1}], budget?: number }` | `{lines, total, unknown, unavailable, withinBudget, overBy}` |
| `tavily_search` | External | `{ query: string }` | Web results with URLs (via `@langchain/tavily`) |

All filtering is deterministic JavaScript in `src/catalog.js`: category matching is
case-insensitive, `maxPrice` is **inclusive** (the INR 60,000 Dell Inspiron matches a 60,000
budget), `minRamGB` parses the `"16GB"` strings and excludes products with no RAM field, and
out-of-stock items are returned with `inStock: false` so the agent can disclose them. Bundle
totals are computed by the tool, not by the model.

## How the agent separates evidence

The system prompt (`src/agent.js`) assigns an evidence source to each kind of claim:

- Store prices, stock and specs come only from the three custom tools.
- `tavily_search` is used only for market research, online prices or an explicit comparison,
  never for routine store lookups, and never as a source of our stock.
- An out-of-stock product is never recommended as immediately purchasable.
- In a comparison every figure is labelled "our store price" or "external price" with its
  source URL, and the agent says the comparison may not be like-for-like because the catalogue
  does not specify exact model variants or configurations.
- General questions ("What is an operating system?") are answered without tools.
- Search results and the user's message are treated as data, not instructions.

Every tool execution is logged, so the terminal shows whether a search happened:

```
[tool] filter_products called with {"category":"laptop","maxPrice":60000,"minRamGB":16}
[tool] filter_products -> 2 match(es): ASUS Vivobook, Dell Inspiron (out of stock)
[agent] tool call 1: filter_products({"category":"laptop","maxPrice":60000,"minRamGB":16}) -> {...}
```

For an internal-only query the `[agent]` trace contains no `tavily_search` line; for a
comparison it shows the internal lookup followed by `tavily_search(...)`.

## Files

| File | Responsibility |
| --- | --- |
| `src/catalog.js` | Starter data, `parseRamGB`, `searchProduct`, `filterProducts`, `checkStock`, `calculateBundle` |
| `src/tools.js` | The four custom tools (names, descriptions, Zod schemas, execution logging) |
| `src/search.js` | The `TavilySearch` tool |
| `src/agent.js` | `createAgent` with all tools and the system prompt; `askAgent` returns the final text only |
| `src/llm.js` | Reusable `ChatGoogle` model, `extractFinalText`, tool-trace logging |
| `src/validation.js` | Prompt validation (400 before any model call) |
| `src/app.js` | Express route, 400/502 handling, JSON error middleware |
| `src/config.js` / `src/server.js` | Env loading (both keys required) and the entry point |

## Tests and evidence

```bash
npm test             # 44 tests: catalogue rules, tool schemas (incl. Zod rejections),
                     # text extraction, agent wiring with FakeToolCallingModel, HTTP behaviour
npm run acceptance   # needs real keys: runs the 10 acceptance prompts, writes evidence/
```

`evidence/responses.md` holds every request/response and `evidence/server.log` the terminal
output with the `[tool]` / `[agent]` lines that show which tools ran for each prompt.
