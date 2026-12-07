/**
 * Runs every assignment's acceptance script one after another (each starts its own server
 * on a private port, fires the brief's scenarios and writes <app>/evidence/).
 * Needs GEMINI_API_KEY (and TAVILY_API_KEY for 03 and 06) in the root .env or the shell.
 *
 *   npm run acceptance            # all six
 *   npm run acceptance -- 01 04   # only some
 */
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ALL = [
  "01-customer-support",
  "02-interview-evaluator",
  "03-career-research",
  "04-university-helpdesk",
  "05-expense-assistant",
  "06-shopping-advisor",
];
const wanted = process.argv.slice(2);
const apps = wanted.length ? ALL.filter((a) => wanted.some((w) => a.startsWith(w))) : ALL;

const summary = [];
for (const app of apps) {
  console.log(`\n==================== ${app} ====================`);
  const code = await new Promise((resolve) => {
    const child = spawn(process.execPath, ["scripts/acceptance.mjs"], {
      cwd: path.join(root, app),
      stdio: "inherit",
      env: process.env,
    });
    child.on("exit", resolve);
  });
  summary.push({ app, ok: code === 0 });
}

console.log("\n==================== summary ====================");
for (const { app, ok } of summary) console.log(`${ok ? "PASS" : "FAIL"}  ${app}`);
process.exit(summary.every((s) => s.ok) ? 0 : 1);
