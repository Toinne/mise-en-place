#!/usr/bin/env node
// One command that checks the whole repo and prints a SHORT summary.
// Agents (and people) should run this instead of reading thousands of log lines.
//
//   npm run verify          lint + typecheck + unit tests
//   npm run verify:all      ... + browser tests (Playwright)
//
// Exit code 0 = everything passed.

import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, existsSync } from "node:fs";

const withE2e = process.argv.includes("--e2e");
const MAX_LINES = 15;
mkdirSync(".verify", { recursive: true });

function run(cmd, args) {
  const result = spawnSync(cmd, args, { encoding: "utf8", shell: true, maxBuffer: 50 * 1024 * 1024 });
  return { code: result.status ?? 1, out: `${result.stdout ?? ""}\n${result.stderr ?? ""}` };
}

const checks = [];

// 1. Lint
{
  const { code, out } = run("npx", ["eslint", ".", "--format", "json", "--output-file", ".verify/eslint.json"]);
  const details = [];
  if (existsSync(".verify/eslint.json")) {
    try {
      for (const file of JSON.parse(readFileSync(".verify/eslint.json", "utf8"))) {
        for (const m of file.messages) {
          const rel = file.filePath.replace(process.cwd(), "").replace(/^[\\/]/, "");
          details.push(`${rel}:${m.line}  ${m.message}${m.ruleId ? ` (${m.ruleId})` : ""}`);
        }
      }
    } catch {
      details.push(out.trim().split("\n").slice(0, 5).join("\n"));
    }
  }
  checks.push({ name: "lint", ok: code === 0, details });
}

// 2. Typecheck
{
  const { code, out } = run("npx", ["tsc", "--noEmit", "--pretty", "false"]);
  const details = out.split("\n").filter((l) => /error TS\d+/.test(l)).map((l) => l.trim());
  checks.push({ name: "typecheck", ok: code === 0, details });
}

// 3. Unit tests
{
  const { code, out } = run("npx", ["vitest", "run", "--reporter=json", "--outputFile=.verify/vitest.json"]);
  const details = [];
  let summary = "";
  try {
    const report = JSON.parse(readFileSync(".verify/vitest.json", "utf8"));
    summary = `${report.numPassedTests}/${report.numTotalTests} passed`;
    for (const file of report.testResults) {
      const rel = file.name.replace(process.cwd(), "").replace(/^[\\/]/, "");
      if (file.status === "failed" && file.assertionResults.length === 0) {
        details.push(`${rel}: ${String(file.message).split("\n")[0]}`);
      }
      for (const t of file.assertionResults) {
        if (t.status !== "failed") continue;
        const reason = String(t.failureMessages?.[0] ?? "").split("\n")[0];
        details.push(`${rel} > ${t.fullName}\n      ${reason}`);
      }
    }
  } catch {
    details.push(out.trim().split("\n").slice(-5).join("\n"));
  }
  checks.push({ name: "unit tests", ok: code === 0, summary, details });
}

// 4. Browser tests (optional)
if (withE2e) {
  const { code, out } = run("npx", ["playwright", "test", "--reporter=line"]);
  const details = out
    .split("\n")
    .filter((l) => /^\s*\d+\)|Error:|expect\(/.test(l))
    .map((l) => l.trim());
  checks.push({ name: "browser tests", ok: code === 0, details });
}

// Report
const allOk = checks.every((c) => c.ok);
console.log(`verify: ${allOk ? "PASS" : "FAIL"}`);
for (const c of checks) {
  console.log(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.summary ? ` (${c.summary})` : ""}`);
  if (!c.ok) {
    for (const line of c.details.slice(0, MAX_LINES)) console.log(`       ${line}`);
    if (c.details.length > MAX_LINES) console.log(`       ... ${c.details.length - MAX_LINES} more`);
  }
}
process.exit(allOk ? 0 : 1);
