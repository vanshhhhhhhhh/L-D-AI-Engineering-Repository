# Assignment 04 — AI University Helpdesk Agent

A LangChain agent that answers questions about university policy by calling one custom tool,
`get_university_information`, instead of guessing. No web search is used; every university fact
in an answer comes from the tool, which reads fictional starter data.

## Setup

```bash
npm install                      # from this folder, or from the repo root (workspaces)
cp .env.example .env             # then put your real GEMINI_API_KEY in .env
npm start                        # http://localhost:8084
```

Environment variables: `GEMINI_API_KEY` (required), `GEMINI_MODEL` (default
`gemini-3.5-flash-lite`), `PORT` (default 8084). A `.env` in the repository root is used as a
fallback.

## Endpoint

`POST /helpdesk/chat`

```json
{ "prompt": "What happens if my attendance is 70%?" }
```

| Status | Body | When |
| --- | --- | --- |
| 200 | `{ "response": "<final answer>" }` | Valid prompt, agent produced a final answer |
| 400 | `{ "error": "..." }` | Missing / blank / non-string prompt, prompt over 4000 chars, malformed JSON |
| 502 | `{ "error": "AI service failed" }` | Model or agent failed, or no final text |

`GET /health` → `{ "ok": true }`.

```bash
curl -s -X POST http://localhost:8084/helpdesk/chat \
  -H 'content-type: application/json' -d '{"prompt":"When are exams and fees due?"}'
```

## The custom tool

| Name | Input (Zod) | Output |
| --- | --- | --- |
| `get_university_information` | `{ topic: string }` | `{found: true, topic, information}` or `{found: false, requestedTopic, availableTopics}` |

`src/university.js` holds the starter data and a plain JavaScript lookup (case-insensitive,
tolerates prefixes and plurals such as `exam`, `exams`, `scholarships`). `src/tools.js` wraps it
with LangChain's `tool()` helper and a Zod schema and logs every execution:

```
[tool] get_university_information called with topic="fees"
[tool] get_university_information -> found "fees"
[agent] tool call 1: get_university_information({"topic":"fees"}) -> {"found":true,...}
```

The system prompt (`src/agent.js`) lists the topic names but none of the policy text, so the
model has to call the tool. Changing the starter data changes the answers without touching the
model. The agent is told to call the tool once per topic for multi-topic questions, to report
unknown topics as unavailable, and never to invent consequences or guarantees.

## Files

| File | Responsibility |
| --- | --- |
| `src/university.js` | Starter data + `lookupUniversityInformation(topic)` |
| `src/tools.js` | The `get_university_information` tool (name, description, Zod schema, logging) |
| `src/llm.js` | Reusable `ChatGoogle` model, `extractFinalText`, tool-trace logging |
| `src/agent.js` | `createAgent` with the tool and the system prompt; `askAgent` returns final text only |
| `src/validation.js` | Prompt validation (400 before any model call) |
| `src/app.js` | Express route, 400/502 handling, JSON error middleware |
| `src/server.js` | Entry point |

## Tests and evidence

```bash
npm test             # 32 tests: lookup, tool (incl. Zod rejection), text extraction,
                     # agent wiring with langchain's FakeToolCallingModel, HTTP behaviour
npm run acceptance   # needs a real key: runs the 9 acceptance prompts, writes evidence/
```

`evidence/responses.md` holds every request/response and `evidence/server.log` the terminal
output with the tool-execution lines.
