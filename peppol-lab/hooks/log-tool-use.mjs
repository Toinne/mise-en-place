// Lab 3: log every tool call the agent makes. Prints {}: no permission decision.
import fs from 'node:fs';
import path from 'node:path';

const event = JSON.parse(fs.readFileSync(0, 'utf8'));
const line = `${event.toolName} ${JSON.stringify(event.toolArgs ?? {})}\n`;
fs.appendFileSync(path.join(import.meta.dirname, 'tool-use.log'), line);
process.stdout.write('{}');
