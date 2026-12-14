// Lab 3: log every tool call the agent makes. Prints {}: no permission decision.
import fs from 'node:fs';
import path from 'node:path';

const event = JSON.parse(fs.readFileSync(0, 'utf8'));
// Copilot CLI sends toolName and toolArgs; VS Code sends tool_name and tool_input. Read both.
const tool = event.toolName ?? event.tool_name;
let args = event.toolArgs ?? event.tool_input ?? {};
if (typeof args === 'string') { try { args = JSON.parse(args); } catch { args = {}; } }
const line = `${tool} ${JSON.stringify(args)}\n`;
fs.appendFileSync(path.join(import.meta.dirname, 'tool-use.log'), line);
process.stdout.write('{}');
