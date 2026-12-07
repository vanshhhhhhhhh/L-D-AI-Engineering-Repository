/**
 * Runs the brief's acceptance scenarios against a freshly started server and records
 * the evidence in evidence/responses.md (requests + responses) and evidence/server.log
 * (terminal output, including the [tool] and [agent] lines that prove tool execution). Requires a real GEMINI_API_KEY and TAVILY_API_KEY in .env or the repo-root .env.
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
const PORT = 18086;
// Pause between scenarios so a free-tier key stays under its per-minute request limit.
const PAUSE_MS = Number(process.env.ACCEPTANCE_PAUSE_MS ?? 3000);
const BASE = `http://127.0.0.1:${PORT}`;

const CASES = [
  { title: "Price of MacBook Air (expect: internal lookup, INR 90,000)", body: { prompt: "Price of MacBook Air?" }, expectStatus: 200 },
  { title: "Laptops under or equal to INR 60,000 (expect: Lenovo, ASUS and Dell with stock disclosed)", body: { prompt: "Which laptops do you have under or equal to INR 60,000?" }, expectStatus: 200 },
  { title: "Is Dell Inspiron available? (expect: out of stock)", body: { prompt: "Is the Dell Inspiron available?" }, expectStatus: 200 },
  { title: "Available 16GB laptop within INR 60,000 (expect: ASUS Vivobook)", body: { prompt: "Recommend an available laptop with at least 16GB RAM within INR 60,000." }, expectStatus: 200 },
  { title: "API-contract example (expect: ASUS Vivobook in stock, Dell out of stock)", body: { prompt: "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?" }, expectStatus: 200 },
  { title: "Compare ASUS Vivobook with online prices (expect: internal tool + Tavily, labelled prices, URLs, model-variant caveat)", body: { prompt: "Compare the ASUS Vivobook in your store with online prices." }, expectStatus: 200 },
  { title: "Laptop and accessories within INR 60,000 (expect: multiple lookups, budget-aware suggestion)", body: { prompt: "I want a laptop and some accessories within INR 60,000 in total. What can you suggest?" }, expectStatus: 200 },
  { title: "Bonus bundle (expect: calculate_bundle_price, INR 60,000 within 65,000)", body: { prompt: "What would ASUS Vivobook plus a Logitech Mouse and a Mechanical Keyboard cost, within 65000?" }, expectStatus: 200 },
  { title: "What is an operating system? (expect: direct answer, no tools)", body: { prompt: "What is an operating system?" }, expectStatus: 200 },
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
  "# Assignment 06 — acceptance run",
  "",
  `Run at: ${new Date().toISOString()}`,
  `Model: ${process.env.GEMINI_MODEL || "gemini-3.5-flash-lite (default)"}`,
  "",
];

try {
  await waitForHealth();
  for (const [index, c] of CASES.entries()) {
    if (index > 0) await new Promise((r) => setTimeout(r, PAUSE_MS));
    const res = await fetch(`${BASE}/shopping/chat`, {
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
      "Request: `POST /shopping/chat`",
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
