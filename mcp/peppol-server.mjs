#!/usr/bin/env node
// Peppol MCP server: gives the agent tools to check an invoice against the Peppol spec.
//
//   VS Code starts it for you from .vscode/mcp.json. To try it by hand: npm run peppol:mcp
//
// This file is the harness. It is done:
//   - it talks MCP over stdin/stdout, so VS Code (or any MCP client) can call the tools;
//   - every call is written to mcp/peppol.log, so you can see what the agent really asked.
//
// Lab 1: one example tool is done (spec_version). Add validate_invoice and explain_rule.
// A tool is four things: a name, a description, an input schema and a handler.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { appendFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { renderInvoice, ruleInfo, specInfo, validate } from "../validator/validate.mjs";

const logFile = path.join(path.dirname(fileURLToPath(import.meta.url)), "peppol.log");
const server = new McpServer({ name: "peppol", version: "1.0.0" });

/** Register a tool and log every call: time, tool, arguments, and the first line of the answer. */
function tool(name, config, handler) {
  server.registerTool(name, config, async (args) => {
    let text;
    try {
      text = await handler(args);
    } catch (err) {
      text = `Error: ${err.message}`;
    }
    const firstLine = String(text).split("\n")[0];
    appendFileSync(logFile, `${new Date().toISOString()}  ${name}  ${JSON.stringify(args)}  -> ${firstLine}\n`);
    return { content: [{ type: "text", text: String(text) }] };
  });
}

// ---------------------------------------------------------------------------
// Example tool: which version of the Peppol rules do we check against?
// ---------------------------------------------------------------------------
async function latestPublished(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
  const page = await res.text();
  return page.match(/Version (\d+\.\d+\.\d+(?:-hotfix)?)/)?.[1] ?? "unknown";
}

tool(
  "spec_version",
  {
    description:
      "Which release of the Peppol BIS Billing 3.0 validation rules is installed, and which release is " +
      "currently in force and upcoming on docs.peppol.eu. Use it before trusting a validation result.",
    inputSchema: {},
  },
  async () => {
    const installed = specInfo();
    const lines = [`Installed rules: ${installed.version} (downloaded ${installed.fetchedAt.slice(0, 10)}, ${installed.rules} rules)`];
    try {
      const base = "https://docs.peppol.eu/poacc/billing/3.0";
      lines.push(`In force on docs.peppol.eu: ${await latestPublished(`${base}/release-notes/`)}`);
      lines.push(`Upcoming: ${await latestPublished(`${base}/upcoming/release-notes/`)}`);
      lines.push("If the installed rules are older than the release in force, run: npm run peppol:update");
    } catch {
      lines.push("Could not reach docs.peppol.eu (offline?). The installed rules are the latest you have.");
    }
    return lines.join("\n");
  },
);

// ---------------------------------------------------------------------------
// TODO Lab 1, tool 1: validate_invoice
//
// Name:        validate_invoice
// Description: say what it does and when the agent should call it, in precise words.
// Schema:      one argument, table: a whole number (z.number().int()).
// Handler:     const xml = await renderInvoice(table);   // fresh from the code in src/
//              const result = await validate(xml);        // { fatal: [...], warning: [...] }
//              Return a SHORT answer the agent can act on: first line "N fatal, M warnings",
//              then one line per issue: rule id, location, text. Not the raw report.
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// TODO Lab 1, tool 2: explain_rule
//
// Name:        explain_rule
// Schema:      one argument, id: a rule id such as "BR-CO-10" (z.string()).
// Handler:     const rule = ruleInfo(id);   // null when the id doesn't exist
//              Return the rule text, its flag, and the XPath context it applies to.
//              For an unknown id, say so: don't let the agent guess.
// ---------------------------------------------------------------------------

// The imports below are for your two tools. Delete these lines once you use them.
void renderInvoice;
void validate;
void ruleInfo;
void z;

await server.connect(new StdioServerTransport());
