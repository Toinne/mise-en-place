// Lab 3: the invoicer may only change the invoice export, add tests, and write a hand-off note.
import fs from 'node:fs';
import path from 'node:path';

const event = JSON.parse(fs.readFileSync(0, 'utf8'));
const writeTools = ['edit', 'create'];
if (!writeTools.includes(event.toolName)) {
  process.stdout.write('{}');
  process.exit(0);
}

// The file the agent wants to write, relative to the repo root, for example "src/invoicing/ubl.ts".
const target = path.relative(event.cwd, path.resolve(event.cwd, event.toolArgs?.path ?? ''));
const relative = target.split(path.sep).join('/');

// TODO: allow only src/invoicing/, test/ and the file handoff.md. Deny everything else
// (the validator, the MCP server, customer data, the hooks themselves), with a reason the agent can read:
// process.stdout.write(JSON.stringify({ permissionDecision: 'deny', permissionDecisionReason: '...' }));
console.error(`guard-paths: ${relative} allowed (no rule yet)`);
process.stdout.write('{}');
