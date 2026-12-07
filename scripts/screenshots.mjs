/**
 * Turns every <app>/evidence/responses.md produced by the acceptance runs into one PNG per
 * request/response pair under <app>/evidence/screenshots/, rendered with headless Chrome.
 *
 *   node scripts/screenshots.mjs            # all apps that have evidence
 *   node scripts/screenshots.mjs 01 04      # only some
 *   CHROME="/path/to/chrome" node scripts/screenshots.mjs
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CHROME =
  process.env.CHROME ||
  ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(existsSync);
if (!CHROME) {
  console.error("No Chrome/Chromium found. Set CHROME=/path/to/chrome");
  process.exit(1);
}

const ALL = ["01-customer-support", "02-interview-evaluator", "03-career-research", "04-university-helpdesk", "05-expense-assistant", "06-shopping-advisor"];
const wanted = process.argv.slice(2);
const apps = (wanted.length ? ALL.filter((a) => wanted.some((w) => a.startsWith(w))) : ALL)
  .filter((a) => existsSync(path.join(root, a, "evidence", "responses.md")));

/** Parses the responses.md format written by each app's scripts/acceptance.mjs. */
export function parseResponsesMarkdown(markdown) {
  const header = { title: markdown.match(/^# (.+)$/m)?.[1] ?? "", runAt: markdown.match(/^Run at: (.+)$/m)?.[1] ?? "", model: markdown.match(/^Model: (.+)$/m)?.[1] ?? "" };
  const cases = [];
  const sectionRe = /^## (\d+)\. (.+)\n\nRequest: `(\w+) ([^`]+)`\n\n```json\n([\s\S]*?)\n```\n\nResponse: HTTP (\d+) \(expected (\d+)\) (.)\n\n```json\n([\s\S]*?)\n```/gm;
  let m;
  while ((m = sectionRe.exec(markdown))) {
    cases.push({ index: Number(m[1]), title: m[2], method: m[3], path: m[4], requestJson: m[5], status: Number(m[6]), expected: Number(m[7]), ok: m[8] === "✅", responseJson: m[9] });
  }
  return { header, cases };
}

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

export function renderHtml(app, header, c) {
  const statusColor = c.status === 200 ? "#1b7f3b" : c.status < 500 ? "#b36b00" : "#b3261e";
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  body{margin:0;background:#f3f4f6;font-family:-apple-system,"Segoe UI",Helvetica,Arial,sans-serif;color:#111827}
  .wrap{width:960px;margin:0 auto;padding:20px 0}
  .top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px}
  h1{font-size:16px;margin:0;color:#374151}.sub{font-size:12px;color:#6b7280}
  .card{background:#fff;border:1px solid #e5e7eb;border-radius:10px;box-shadow:0 1px 2px rgba(0,0,0,.05);margin-bottom:14px;overflow:hidden}
  .bar{display:flex;gap:10px;align-items:center;padding:10px 14px;border-bottom:1px solid #e5e7eb;background:#f9fafb;font-size:13px}
  .method{font-weight:700;color:#1d4ed8}.url{font-family:ui-monospace,Menlo,monospace;color:#111827}
  .badge{margin-left:auto;font-weight:700;color:#fff;background:${statusColor};padding:3px 9px;border-radius:999px;font-size:12px}
  pre{margin:0;padding:14px;font:13px/1.45 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;word-break:break-word}
  .label{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#6b7280;padding:8px 14px 0}
  .ok{color:#1b7f3b}.bad{color:#b3261e}
  </style></head><body><div class="wrap">
  <div class="top"><h1>${esc(app)} &mdash; ${c.index}. ${esc(c.title)}</h1><div class="sub">${esc(header.runAt)} &middot; ${esc(header.model)}</div></div>
  <div class="card"><div class="bar"><span class="method">${c.method}</span><span class="url">http://localhost${esc(c.path)}</span><span class="badge">Request</span></div><div class="label">Body (JSON)</div><pre>${esc(c.requestJson)}</pre></div>
  <div class="card"><div class="bar"><span>Response</span><span class="${c.ok ? "ok" : "bad"}">expected ${c.expected} ${c.ok ? "✓" : "✗"}</span><span class="badge">HTTP ${c.status}</span></div><div class="label">Body (JSON)</div><pre>${esc(c.responseJson)}</pre></div>
  </div></body></html>`;
}

function slug(s) {
  return s.toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);
}

export async function screenshot(htmlPath, pngPath, heightHint) {
  const height = Math.min(2400, Math.max(500, heightHint));
  const profile = await mkdtempSafe();
  await new Promise((resolve, reject) => {
    const child = spawn(CHROME, [
      "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
      `--user-data-dir=${profile}`, `--window-size=1000,${height}`, `--screenshot=${pngPath}`, `file://${htmlPath}`,
    ], { stdio: "ignore" });
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`chrome exited ${code}`))));
  });
  await rm(profile, { recursive: true, force: true });
}

async function mkdtempSafe() {
  const dir = path.join(os.tmpdir(), `shot-profile-${process.pid}-${Math.random().toString(36).slice(2)}`);
  await mkdir(dir, { recursive: true });
  return dir;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let total = 0;
  for (const app of apps) {
    const evidenceDir = path.join(root, app, "evidence");
    const { header, cases } = parseResponsesMarkdown(await readFile(path.join(evidenceDir, "responses.md"), "utf8"));
    const outDir = path.join(evidenceDir, "screenshots");
    await mkdir(outDir, { recursive: true });
    for (const c of cases) {
      const base = `${String(c.index).padStart(2, "0")}-${slug(c.title)}`;
      const htmlPath = path.join(os.tmpdir(), `${app}-${base}.html`);
      const pngPath = path.join(outDir, `${base}.png`);
      await writeFile(htmlPath, renderHtml(app, header, c));
      const lines = c.requestJson.split("\n").length + c.responseJson.split("\n").length + Math.ceil(c.responseJson.length / 110);
      await screenshot(htmlPath, pngPath, 260 + lines * 21);
      await rm(htmlPath, { force: true });
      total += 1;
      console.log(`wrote ${path.relative(root, pngPath)}`);
    }
  }
  console.log(`${total} screenshot(s) written`);
}
