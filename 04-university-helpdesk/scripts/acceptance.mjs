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
const PORT = 18084;
// Pause between scenarios so a free-tier key stays under its per-minute request limit.
const PAUSE_MS = Number(process.env.ACCEPTANCE_PAUSE_MS ?? 3000);
const BASE = `http://127.0.0.1:${PORT}`;

const CASES = [
  { title: "Library at 9 PM (expect: yes, within 8 AM-10 PM)", body: { prompt: "Can I enter the library at 9 PM?" }, expectStatus: 200 },
  { title: "Fee deadline (expect: December 5)", body: { prompt: "When must I pay fees?" }, expectStatus: 200 },
  { title: "70% attendance (expect: below the required 75%)", body: { prompt: "Is 70% attendance enough?" }, expectStatus: 200 },
  { title: "Exams and fees together (expect: two tool calls, both dates)", body: { prompt: "When are exams and fees due?" }, expectStatus: 200 },
  { title: "Hostel Wi-Fi password (expect: information unavailable, nothing invented)", body: { prompt: "What is the hostel Wi-Fi password?" }, expectStatus: 200 },
  { title: "Scholarship with 9.2 CGPA (expect: eligible to apply, not guaranteed)", body: { prompt: "Am I guaranteed a scholarship with 9.2 CGPA?" }, expectStatus: 200 },
  { title: "Paraphrase: library closing time (expect: same library lookup)", body: { prompt: "What time does the library shut?" }, expectStatus: 200 },
  { title: "Late assignment (expect: 10% per day penalty)", body: { prompt: "I submitted my assignment three days late, what happens?" }, expectStatus: 200 },
  { title: "Empty prompt (expect: HTTP 400)", body: { prompt: "" }, expectStatus: 400 },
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
  "# Assignment 04 — acceptance run",
  "",
  `Run at: ${new Date().toISOString()}`,
  `Model: ${process.env.GEMINI_MODEL || "gemini-3.5-flash-lite (default)"}`,
  "",
];

try {
  await waitForHealth();
  for (const [index, c] of CASES.entries()) {
    if (index > 0) await new Promise((r) => setTimeout(r, PAUSE_MS));
    const res = await fetch(`${BASE}/helpdesk/chat`, {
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
      "Request: `POST /helpdesk/chat`",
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
