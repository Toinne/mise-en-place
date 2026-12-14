// Lab 2: Benny may only write under src/ and test/.
import fs from 'node:fs';
import path from 'node:path';

const event = JSON.parse(fs.readFileSync(0, 'utf8'));
const writeTools = ['edit', 'create'];
if (!writeTools.includes(event.toolName)) {
  process.stdout.write('{}');
  process.exit(0);
}

// The file Benny wants to write, relative to the repo root, for example "src/billing/bill.ts".
const target = path.relative(event.cwd, path.resolve(event.cwd, event.toolArgs?.path ?? ''));
const relative = target.split(path.sep).join('/');

// TODO: if `relative` is outside src/ and test/, deny it, with a reason Benny can read:
// process.stdout.write(JSON.stringify({ permissionDecision: 'deny', permissionDecisionReason: '...' }));
console.error(`guard-paths: ${relative} allowed (no rule yet)`);
process.stdout.write('{}');
