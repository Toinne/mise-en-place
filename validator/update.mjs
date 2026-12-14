#!/usr/bin/env node
// Download the official Peppol BIS Billing 3.0 validation rules and compile them for Node.
//
//   npm run peppol:update
//
// The rules (Schematron) are published by OpenPeppol at docs.peppol.eu. They are not
// stored in this repo: this script fetches the version that is published today, so you
// always validate against the current spec. Run it once after npm install, and again
// when Peppol publishes a new release (May and November).
//
// Output goes to validator/artefacts/ (git-ignored):
//   CEN.sef.json, PEPPOL.sef.json   compiled rules, run by saxon-js
//   rules.json                      rule id -> flag, text, context
//   version.json                    which release, when it was fetched

import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "artefacts");
const BASE = "https://docs.peppol.eu/poacc/billing/3.0/files";
const SETS = { CEN: "CEN-EN16931-UBL.sch", PEPPOL: "PEPPOL-EN16931-UBL.sch" };
const xslt3 = path.join(here, "..", "node_modules", "xslt3", "xslt3.js");

mkdirSync(out, { recursive: true });
const tmp = path.join(out, "tmp");
mkdirSync(tmp, { recursive: true });

const rules = {};
let version = "unknown";

for (const [name, file] of Object.entries(SETS)) {
  const url = `${BASE}/${file}`;
  process.stdout.write(`${name}: downloading ${url} ... `);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed: ${res.status} ${url}`);
  const sch = await res.text();
  writeFileSync(path.join(tmp, file), sch);

  if (name === "PEPPOL") {
    const m = sch.match(/Last update:\s*([^\n]+?)\.?\s*\n/);
    if (m) version = m[1].trim();
  }
  for (const rule of sch.matchAll(/<rule\b[^>]*\bcontext="([^"]*)"[^>]*>([\s\S]*?)<\/rule>/g)) {
    for (const a of rule[2].matchAll(/<assert\b([^>]*)>([\s\S]*?)<\/assert>/g)) {
      const id = a[1].match(/\bid="([^"]+)"/)?.[1];
      if (!id) continue;
      rules[id] = {
        set: name,
        flag: a[1].match(/\bflag="([^"]+)"/)?.[1] ?? "fatal",
        text: a[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").replace(/^\[[^\]]+\]-?/, "").trim(),
        context: rule[1],
      };
    }
  }

  process.stdout.write("compiling ... ");
  const xsl = path.join(tmp, `${name}.xslt`);
  execFileSync(process.execPath, [xslt3, `-s:${path.join(tmp, file)}`, `-xsl:${path.join(here, "iso", "iso_svrl_for_xslt2.xsl")}`, `-o:${xsl}`], { stdio: "pipe" });
  execFileSync(process.execPath, [xslt3, `-xsl:${xsl}`, `-export:${path.join(out, `${name}.sef.json`)}`, "-nogo"], { stdio: "pipe" });
  console.log("done");
}

rmSync(tmp, { recursive: true, force: true });
writeFileSync(path.join(out, "rules.json"), JSON.stringify(rules, null, 1));
writeFileSync(
  path.join(out, "version.json"),
  JSON.stringify({ version, fetchedAt: new Date().toISOString(), source: BASE, rules: Object.keys(rules).length }, null, 2),
);
console.log(`Peppol rules: ${version}, ${Object.keys(rules).length} rules. Ready.`);
