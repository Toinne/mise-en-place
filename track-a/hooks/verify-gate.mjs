// Lab 2: Benny is not done until npm run verify passes.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const event = JSON.parse(fs.readFileSync(0, 'utf8'));
const run = spawnSync('npm', ['run', 'verify', '--silent'], { cwd: event.cwd, encoding: 'utf8' });
const summary = `${run.stdout}${run.stderr}`.trim().split('\n').slice(-8).join('\n');

// TODO: if verify failed (run.status is not 0), block the stop and give Benny the summary:
// process.stdout.write(JSON.stringify({ decision: 'block', reason: '...' }));
console.error(`verify-gate: exit ${run.status}\n${summary}`);
process.stdout.write('{}');
