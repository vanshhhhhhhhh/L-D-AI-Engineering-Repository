# Assignment 01 — AI Customer Support Assistant

Drafts professional, friendly or apologetic customer-support replies that are grounded in
four fixed company policies, using the native Gemini SDK (`@google/genai`) behind an Express
endpoint.

## Setup

```bash
npm install                      # from this folder, or from the repo root (workspaces)
cp .env.example .env             # then put your real GEMINI_API_KEY in .env
npm start                        # http://localhost:8081
```

Environment variables: `GEMINI_API_KEY` (required), `GEMINI_MODEL` (default
`gemini-3.5-flash-lite`), `PORT` (default 8081). The app also falls back to a `.env` in the
repository root.

## Endpoint

`POST /support/reply`

```json
{ "customerName": "Rahul", "complaint": "I received a damaged product yesterday.", "tone": "professional" }
```

| Status | Body | When |
| --- | --- | --- |
| 200 | `{ "response": "<reply text>" }` | Valid request, model produced text |
| 400 | `{ "error": "..." }` | Missing / blank / non-string field, unsupported tone, malformed JSON, oversize body |
| 502 | `{ "error": "AI service failed" }` | Gemini call failed or returned an empty answer |

Allowed tones: `professional`, `friendly`, `apologetic` (case-insensitive, trimmed).

`GET /health` → `{ "ok": true }`.

```bash
curl -s -X POST http://localhost:8081/support/reply \
  -H 'content-type: application/json' \
  -d '{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}'
```

## How it works

| File | Responsibility |
| --- | --- |
| `src/policies.js` | Company policies and allowed tones, kept apart from user input |
| `src/validation.js` | Rejects bad input before any paid model call |
| `src/prompt.js` | Builds the prompt: role, policies, tone, delimited complaint (data, not instructions), rules |
| `src/gemini.js` | One reusable `GoogleGenAI` client; `generateText(prompt)` returns only the text |
| `src/app.js` | Express routes, 400/502 handling, JSON error middleware |
| `src/server.js` | Entry point: loads env, wires the client into the app, listens |

The prompt forbids inventing policies, approvals or compensation, forbids claiming actions
already happened, and tells the model to treat the complaint as data even if it contains
instructions.

## Tests and evidence

```bash
npm test             # 21 unit/HTTP tests, no API key needed (model call is injected)
npm run acceptance   # needs a real key: runs the 8 acceptance scenarios, writes evidence/
```

`evidence/responses.md` holds every request and response from the acceptance run and
`evidence/server.log` the server's terminal output.
