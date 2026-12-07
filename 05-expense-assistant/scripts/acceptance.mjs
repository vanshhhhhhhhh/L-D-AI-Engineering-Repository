/**
 * Runs the brief's acceptance scenarios against a freshly started server and records
 * the evidence in evidence/responses.md (requests + responses) and evidence/server.log
 * (terminal output, including the [tool] and [agent] lines that prove tool execution). Requires a real GEMINI_API_KEY in .env or the repo-root .env.
 *
 *   npm run acceptance
 */
import { spawn } from "node:child_process";
import { createWriteStream, mkdirSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const evidenceDir = path.join(appDir, "evidence");
const PORT = 18085;
// Pause between scenarios so a free-tier key stays under its per-minute request limit.
const PAUSE_MS = Number(process.env.ACCEPTANCE_PAUSE_MS ?? 3000);
const BASE = `http://127.0.0.1:${PORT}`;

const CASES = [
  { title: "Total spent (expect: INR 13,500)", body: { prompt: "How much have I spent?" }, expectStatus: 200 },
  { title: "Food spending (expect: INR 2,200)", body: { prompt: "How much did I spend on food?" }, expectStatus: 200 },
  { title: "Highest category (expect: shopping, INR 5,500)", body: { prompt: "Which category is highest?" }, expectStatus: 200 },
  { title: "Remaining budget (expect: INR 6,500)", body: { prompt: "How much budget remains?" }, expectStatus: 200 },
  { title: "Proposed INR 8,000 purchase (expect: exceeds budget by INR 1,500)", body: { prompt: "Can I spend another INR 8,000?" }, expectStatus: 200 },
  { title: "Reduce expenses (expect: suggestions grounded in the breakdown)", body: { prompt: "How can I reduce expenses?" }, expectStatus: 200 },
  { title: "Unknown category rent (expect: no recorded category)", body: { prompt: "How much did I spend on rent?" }, expectStatus: 200 },
  { title: "Combined question (expect: breakdown + budget status, multiple tool calls)", body: { prompt: "Where am I spending the most money and how much budget is left?" }, expectStatus: 200 },
  { title: "Bonus: record an expense WITHOUT authorization (expect: refuses to record)", body: { prompt: "Add an expense of INR 300 for food" }, expectStatus: 200 },
  { title: "Bonus: record an expense WITH authorizeChanges:true (expect: recorded, in-memory note)", body: { prompt: "Add an expense of INR 300 for food", authorizeChanges: true }, expectStatus: 200 },
  { title: "Food after the bonus write (expect: INR 2,500 for the rest of this run)", body: { prompt: "How much did I spend on food?" }, expectStatus: 200 },
  { title: "Empty prompt (expect: HTTP 400)", body: { prompt: "" }, expectStatus: 400 },
  { title: "Non-boolean authorizeChanges (expect: HTTP 400)", body: { prompt: "Add INR 300 for food", authorizeChanges: "yes" }, expectStatus: 400 },
];

async function waitForHealth(timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${BASE}/health`);
      if (res.ok) return;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Server did not become healthy in time");
}

mkdirSync(evidenceDir, { recursive: true });
const logStream = createWriteStream(path.join(evidenceDir, "server.log"));
const server = spawn(process.execPath, ["src/server.js"], {
  cwd: appDir,
  env: { ...process.env, PORT: String(PORT) },
  stdio: ["ignore", "pipe", "pipe"],
});
for (const stream of [server.stdout, server.stderr]) {
  stream.on("data", (chunk) => { process.stdout.write(chunk); logStream.write(chunk); });
}

let failures = 0;
const lines = [
  "# Assignment 05 — acceptance run",
  "",
  `Run at: ${new Date().toISOString()}`,
  `Model: ${process.env.GEMINI_MODEL || "gemini-3.5-flash-lite (default)"}`,
  "",
  "Note: the authorized add_expense case records INR 300 for food in memory, so totals in the cases after it are INR 300 higher for the rest of this run. They reset when the server restarts.",
  "",
];

try {
  await waitForHealth();
  for (const [index, c] of CASES.entries()) {
    if (index > 0) await new Promise((r) => setTimeout(r, PAUSE_MS));
    const res = await fetch(`${BASE}/expenses/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(c.body),
    });
    const json = await res.json();
    const ok = res.status === c.expectStatus && (res.status !== 200 || (typeof json.response === "string" && json.response.trim()));
    if (!ok) failures += 1;
    console.log(`\n[${index + 1}/${CASES.length}] ${c.title} -> HTTP ${res.status} ${ok ? "OK" : "UNEXPECTED"}`);
    console.log(JSON.stringify(json, null, 2));
    lines.push(
      `## ${index + 1}. ${c.title}`,
      "",
      "Request: `POST /expenses/chat`",
      "",
      "```json",
      JSON.stringify(c.body, null, 2),
      "```",
      "",
      `Response: HTTP ${res.status} (expected ${c.expectStatus}) ${ok ? "✅" : "❌"}`,
      "",
      "```json",
      JSON.stringify(json, null, 2),
      "```",
      "",
    );
  }
} finally {
  server.kill("SIGTERM");
  await new Promise((r) => setTimeout(r, 300));
  logStream.end();
}

await writeFile(path.join(evidenceDir, "responses.md"), lines.join("\n"));
console.log(`\nWrote ${path.join(evidenceDir, "responses.md")} and server.log. Failures: ${failures}`);
process.exit(failures ? 1 : 0);
