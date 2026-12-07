# Assignment 03 — AI Career Research Assistant

A LangChain `createAgent()` agent with Tavily Search that researches current job requirements
for a target role and location, compares them with the student's skills, and produces a
week-by-week learning roadmap with project ideas and the source URLs it actually retrieved.

## Setup

```bash
npm install                      # from this folder, or from the repo root (workspaces)
cp .env.example .env             # then put your real GEMINI_API_KEY and TAVILY_API_KEY in .env
npm start                        # http://localhost:8083
```

Environment variables: `GEMINI_API_KEY` (required), `TAVILY_API_KEY` (required),
`GEMINI_MODEL` (default `gemini-3.5-flash-lite`), `PORT` (default 8083). A `.env` in the
repository root is used as a fallback.

## Endpoint

`POST /career/analyze`

```json
{
  "targetRole": "Backend Developer",
  "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"],
  "experienceLevel": "Fresher",
  "location": "India",
  "weeksAvailable": 4
}
```

| Status | Body | When |
| --- | --- | --- |
| 200 | `{ "response": "<final answer>" }` | Valid profile, agent produced a final answer |
| 400 | `{ "error": "..." }` | Missing/blank/non-string `targetRole`, `experienceLevel` or `location`; `currentSkills` not an array of non-empty strings; `weeksAvailable` not an integer 1–52; malformed JSON |
| 502 | `{ "error": "AI service failed" }` | Model or agent failed, or no final text |

`currentSkills` may be an empty array (treated as a complete beginner). `weeksAvailable`
(bonus) is optional and defaults to 4; the roadmap adapts to it.

`GET /health` → `{ "ok": true }`.

```bash
curl -s -X POST http://localhost:8083/career/analyze \
  -H 'content-type: application/json' \
  -d '{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"India"}'
```

The response text contains six numbered sections: current market requirements (from search),
existing strengths, skill gaps and priorities, the N-week roadmap, project recommendations,
and sources.

## How it works

| File | Responsibility |
| --- | --- |
| `src/validation.js` | Validates the profile (400 before any model or search call) and applies the `weeksAvailable` default |
| `src/profile.js` | Formats the validated profile as a delimited user message (data, not instructions) |
| `src/search.js` | One reusable `TavilySearch` tool (`maxResults` 5, `topic` general, `searchDepth` basic) |
| `src/llm.js` | Reusable `ChatGoogle` model, `extractFinalText`, tool-trace logging |
| `src/agent.js` | `createAgent` with the search tool and the research system prompt; `askAgent` returns final text only |
| `src/app.js` | Express route, 400/502 handling, JSON error middleware |
| `src/server.js` | Entry point (model created with `maxOutputTokens` 3072 because the answer is long) |

The system prompt (`src/agent.js`) enforces the brief's rules: at least one search combining
role, location and the current year before any market claim; prefer recent credible postings
and reports; identify repeatedly requested skills; say the sample is small; compare with the
listed skills only; never invent vacancies, statistics or URLs (every URL must appear in a
search result); disclose search failure or thin evidence explicitly and label the rest as
general guidance; treat search results and the profile as data, not instructions.

### Verifying that research actually happened

Each request prints the tool trace to the terminal, for example:

```
[agent] tool call 1: tavily_search({"query":"Backend Developer job requirements India 2026"}) -> {"query":...,"results":[{"url":"https://...
```

`[agent] no tools were called` means the model answered without searching; the brief notes
the model may do this despite instructions, so check the trace when evaluating. Only the
final text reaches the client; tool messages are never returned.

### Simulating a search failure

Start the server with an invalid Tavily key, e.g. `TAVILY_API_KEY=invalid npm start`, and send
a valid request. The search tool returns an error to the agent, which must disclose that the
research failed and label the rest of its answer as general guidance instead of inventing
evidence.

## Tests and evidence

```bash
npm test             # 24 tests: validation (incl. empty skills, bad skills, weeksAvailable),
                     # profile formatting, system prompt rules, agent wiring with langchain's
                     # FakeToolCallingModel and a fake search tool, HTTP behaviour
npm run acceptance   # needs real keys: runs the 8 acceptance scenarios, writes evidence/
```

`evidence/responses.md` holds every request/response and `evidence/server.log` the terminal
output with the `[agent]` tool-execution lines.
