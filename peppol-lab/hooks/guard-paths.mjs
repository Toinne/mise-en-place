// Lab 3: the invoicer may only change the invoice export, add tests, and write a hand-off note.
import fs from 'node:fs';
import path from 'node:path';

const event = JSON.parse(fs.readFileSync(0, 'utf8'));
// Say no, with a reason the agent reads. Prints the answer for the Copilot CLI and for VS Code.
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- you call it in the TODO below
const deny = (reason) => {
  process.stdout.write(JSON.stringify({
    permissionDecision: 'deny', permissionDecisionReason: reason,
    hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason },
  }));
  process.exit(0);
};
// Copilot CLI sends toolName and toolArgs; VS Code sends tool_name and tool_input. Read both.
const tool = event.toolName ?? event.tool_name;
let args = event.toolArgs ?? event.tool_input ?? {};
if (typeof args === 'string') { try { args = JSON.parse(args); } catch { args = {}; } }
// Tools that write files: Copilot CLI names first, then VS Code names.
const writeTools = ['edit', 'create', 'create_file', 'replace_string_in_file', 'multi_replace_string_in_file',
  'insert_edit_into_file', 'apply_patch'];
if (!writeTools.includes(tool)) {
  process.stdout.write('{}');
  process.exit(0);
}

// The files the agent wants to write, relative to the repo root, for example "src/invoicing/ubl.ts".
// One call can write several files (multi_replace_string_in_file, apply_patch).
const cwd = event.cwd ?? process.cwd();
const files = [
  args.path, args.filePath,
  ...(args.replacements ?? []).map((r) => r.filePath),
  ...[...String(args.input ?? '').matchAll(/^\*\*\* (?:Add|Update|Delete) File: (.+)$/gm)].map((m) => m[1].trim()),
];
const targets = files.filter(Boolean).map((f) => path.relative(cwd, path.resolve(cwd, f)).split(path.sep).join('/'));

// TODO: allow only src/invoicing/, test/ and the file handoff.md. If any of the targets is
// somewhere else (the validator, the MCP server, customer data, the hooks themselves), deny it
// with a reason the agent can read: deny('...');
console.error(`guard-paths: ${targets.join(', ')} allowed (no rule yet)`);
process.stdout.write('{}');
