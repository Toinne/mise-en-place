// Lab 3: the invoicer is not done until every invoice passes Peppol and npm run verify passes.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const event = JSON.parse(fs.readFileSync(0, 'utf8'));
// Refuse the stop, with a reason the agent reads. Prints the answer for the Copilot CLI and for VS Code.
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- you call it in the TODO below
const block = (reason) => {
  process.stdout.write(JSON.stringify({
    decision: 'block', reason,
    hookSpecificOutput: { hookEventName: 'Stop', decision: 'block', reason },
  }));
  process.exit(0);
};
const cwd = event.cwd ?? process.cwd();
const run = (script) => {
  const r = spawnSync('npm', ['run', script, '--silent'], { cwd, encoding: 'utf8' });
  return { ok: r.status === 0, summary: `${r.stdout}${r.stderr}`.trim().split('\n').slice(-8).join('\n') };
};
const peppol = run('peppol:check');
const verify = run('verify');

// A person decides: when the agent hits a rule that code cannot honestly fix, it writes
// handoff.md naming the rule ids and why. Those ids no longer block the stop. Every other
// fatal still does. (This part is done.)
const handoffFile = path.join(cwd, 'handoff.md');
const handedOff = fs.existsSync(handoffFile) ? fs.readFileSync(handoffFile, 'utf8') : '';
const openIds = [...peppol.summary.matchAll(/\(([^)]+)\)/g)]
  .flatMap((m) => m[1].split(',').map((id) => id.trim()))
  .filter((id) => /^[A-Z]/.test(id) && !id.startsWith('Peppol BIS') && !handedOff.includes(id));
const peppolOk = peppol.ok || openIds.length === 0;

// TODO: if peppolOk or verify.ok is false, block the stop and give the agent both summaries:
// block('...');
console.error(`invoice-gate: peppol ${peppolOk ? 'ok' : 'FAIL'}, verify ${verify.ok ? 'ok' : 'FAIL'}`);
process.stdout.write('{}');
