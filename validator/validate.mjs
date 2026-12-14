// The Peppol validator core. The MCP server and `npm run peppol:check` both use it.
// You don't need to change this file.
//
//   validate(xml)        run the official Peppol BIS 3.0 rules on a UBL invoice
//   renderInvoice(table) the invoice XML the app produces for a table, fresh from the code
//   ruleInfo(id)         the published text of one rule
//   specInfo()           which release of the rules is installed

import SaxonJS from "saxon-js";
import { execFile } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const artefacts = path.join(here, "artefacts");

function need(file) {
  const full = path.join(artefacts, file);
  if (!existsSync(full)) throw new Error("Peppol rules are not installed. Run: npm run peppol:update");
  return full;
}

/** Turn an XPath like /*:Invoice[namespace-uri()='…'][1]/*:Party[…][1] into /Invoice/Party. */
function shortPath(location) {
  return location.replace(/\[namespace-uri\(\)='[^']*'\]/g, "").replace(/\*:/g, "").replace(/\[1\]/g, "");
}

/**
 * Validate a UBL invoice against the CEN EN 16931 and Peppol BIS 3.0 rules.
 * @param {string} xml
 * @returns {Promise<{ fatal: Issue[], warning: Issue[] }>}
 * @typedef {{ id: string, text: string, location: string }} Issue
 */
export async function validate(xml) {
  const result = { fatal: [], warning: [] };
  for (const set of ["CEN", "PEPPOL"]) {
    const { principalResult: svrl } = await SaxonJS.transform(
      { stylesheetFileName: need(`${set}.sef.json`), sourceText: xml, destination: "serialized" },
      "async",
    );
    for (const m of svrl.matchAll(/<svrl:failed-assert\b([^>]*)>([\s\S]*?)<\/svrl:failed-assert>/g)) {
      const attr = (name) => m[1].match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? "";
      const text = (m[2].match(/<svrl:text>([\s\S]*?)<\/svrl:text>/)?.[1] ?? "").replace(/\s+/g, " ").trim();
      const issue = { id: attr("id"), text: text.replace(/^\[[^\]]+\]-?/, ""), location: shortPath(attr("location")) };
      (attr("flag") === "warning" ? result.warning : result.fatal).push(issue);
    }
  }
  return result;
}

/**
 * The invoice XML for a table, rendered by a fresh process so edits to src/ are picked up.
 * Rejects with the app's error message if the table has no business customer.
 * @param {number} table
 */
export async function renderInvoice(table) {
  const tsx = path.join(root, "node_modules", "tsx", "dist", "cli.mjs");
  try {
    const { stdout } = await promisify(execFile)(process.execPath, [tsx, path.join(root, "scripts", "render-invoice.ts"), String(table)], {
      cwd: root,
      maxBuffer: 10 * 1024 * 1024,
    });
    return stdout;
  } catch (err) {
    throw new Error((err.stderr || err.message).trim().split("\n").slice(-1)[0], { cause: err });
  }
}

/** Tables that have a business customer, so they get a Peppol invoice. */
export async function invoiceTables() {
  const tsx = path.join(root, "node_modules", "tsx", "dist", "cli.mjs");
  const { stdout } = await promisify(execFile)(process.execPath, [tsx, path.join(root, "scripts", "render-invoice.ts"), "--list"], { cwd: root });
  return JSON.parse(stdout);
}

/** @param {string} id e.g. "BR-CO-15" */
export function ruleInfo(id) {
  const rules = JSON.parse(readFileSync(need("rules.json"), "utf8"));
  const rule = rules[id.trim().toUpperCase()];
  return rule ? { id: id.trim().toUpperCase(), ...rule } : null;
}

/** @returns {{ version: string, fetchedAt: string, source: string, rules: number }} */
export function specInfo() {
  return JSON.parse(readFileSync(need("version.json"), "utf8"));
}
