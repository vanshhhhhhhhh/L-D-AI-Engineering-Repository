/**
 * Runs the brief's acceptance scenarios against a freshly started server and records
 * the evidence in evidence/responses.md (requests + responses) and evidence/server.log
 * (terminal output, including the [tool] and [agent] lines that prove tool execution). Requires real GEMINI_API_KEY and TAVILY_API_KEY values in .env or the repo-root .env.
 * To simulate a search failure, run with TAVILY_API_KEY=invalid; the agent must disclose it.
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
const PORT = 18083;
// Pause between scenarios so a free-tier key stays under its per-minute request limit.
const PAUSE_MS = Number(process.env.ACCEPTANCE_PAUSE_MS ?? 3000);
const BASE = `http://127.0.0.1:${PORT}`;

const CASES = [
  {
    title: "Frontend role with React skills, India (expect: frontend-specific roadmap)",
    body: { targetRole: "Frontend Developer", currentSkills: ["HTML", "CSS", "JavaScript", "React"], experienceLevel: "Fresher", location: "India" },
    expectStatus: 200,
  },
  {
    title: "Backend role with Node.js skills, India (expect: backend-specific roadmap)",
    body: { targetRole: "Backend Developer", currentSkills: ["JavaScript", "Node.js", "Express", "MongoDB"], experienceLevel: "Fresher", location: "India" },
    expectStatus: 200,
  },
  {
    title: "AI Engineer with no AI skills (expect: beginner-friendly plan)",
    body: { targetRole: "AI Engineer", currentSkills: [], experienceLevel: "Student", location: "India" },
    expectStatus: 200,
  },
  {
    title: "Backend role in Germany (expect: location-relevant research)",
    body: { targetRole: "Backend Developer", currentSkills: ["Java", "Spring Boot", "SQL"], experienceLevel: "1 year", location: "Germany" },
    expectStatus: 200,
  },
  {
    title: "Bonus: weeksAvailable 6 (expect: six-week roadmap)",
    body: { targetRole: "Data Analyst", currentSkills: ["Excel", "SQL"], experienceLevel: "Fresher", location: "India", weeksAvailable: 6 },
    expectStatus: 200,
  },
  {
    title: "Missing targetRole (expect: HTTP 400)",
    body: { currentSkills: ["JavaScript"], experienceLevel: "Fresher", location: "India" },
    expectStatus: 400,
  },
  {
    title: "currentSkills is not an array (expect: HTTP 400)",
    body: { targetRole: "Backend Developer", currentSkills: "JavaScript", experienceLevel: "Fresher", location: "India" },
    expectStatus: 400,
  },
  {
    title: "weeksAvailable 0 (expect: HTTP 400)",
    body: { targetRole: "Backend Developer", currentSkills: ["JavaScript"], experienceLevel: "Fresher", location: "India", weeksAvailable: 0 },
    expectStatus: 400,
  },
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
  "# Assignment 03 — acceptance run",
  "",
  `Run at: ${new Date().toISOString()}`,
  `Model: ${process.env.GEMINI_MODEL || "gemini-3.5-flash-lite (default)"}`,
  "",
];

try {
  await waitForHealth();
  for (const [index, c] of CASES.entries()) {
    if (index > 0) await new Promise((r) => setTimeout(r, PAUSE_MS));
    const res = await fetch(`${BASE}/career/analyze`, {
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
      "Request: `POST /career/analyze`",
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
