# Session 2: an agent that sends valid Peppol invoices

Since 1 January 2026 every Belgian company has to send B2B invoices as a structured e-invoice
over Peppol (Peppol BIS Billing 3.0). The brasserie has its first business customer: table 9,
a company lunch for the office next door. Our intern wrote the export:
`GET /api/tables/9/invoice.xml`. Nobody has checked it against Peppol yet.

This afternoon you build three things, each on top of the one before:

| | What | Why |
| --- | --- | --- |
| **MCP server** | Tools that check an invoice against the official Peppol rules | The agent can't know the 1,145 rules by heart. A tool does, every time the same way. |
| **Skill** | How to fix an invoice, step by step | Know-how the agent loads only when the task needs it. |
| **Agent + harness** | An invoicer agent, and hooks that decide when it is done | The harness, not the model, decides that the invoice is valid. |

The starters are in this folder: `peppol-lab/hooks/`. The MCP server is in `mcp/`, the validator in `validator/`.

## Before you start (10 min)

1. `git switch session-2-start`. It has this morning's feature map, lint rule and verify skill,
   so you can start here even if you weren't there this morning.
2. Open the repo folder in VS Code and select the **Copilot** harness in chat.
   **Trust the folder** if you see the *Restricted Mode* banner (**Manage → Trust**): hooks and
   MCP servers don't run in an untrusted folder.
3. Run:

   ```bash
   npm install
   npm run peppol:update
   npm run verify
   npm run peppol:check
   ```

   `peppol:update` downloads the official rules from docs.peppol.eu and compiles them (about 20 s).
   `verify` should print `verify: PASS`. `peppol:check` should print `peppol: FAIL`: that is the
   intern's invoice, and this afternoon's job.

Look at the invoice yourself: start the app (`npm start`) and open
<http://localhost:3000/api/tables/9/invoice.xml>.

---

## Lab 1: an MCP server (30 min)

An MCP server gives an agent tools from outside the editor: here, the official Peppol validator.
`mcp/peppol-server.mjs` is the harness: it speaks MCP and logs every call to `mcp/peppol.log`.
One tool is done, `spec_version`. You add two.

1. Open `.vscode/mcp.json` and click **Start** above the `peppol` server. In the chat, open the
   tools picker: you see `spec_version`. Ask:
   > Which version of the Peppol rules do we check against? Is it the latest?

   Check `mcp/peppol.log`: the call is there.
2. Read `spec_version` in `mcp/peppol-server.mjs`: a name, a description, an input schema and a handler.
   Then fill in the two `TODO`s:
   - `validate_invoice({ table })`: renders the invoice fresh from the code and runs the official rules.
     Return a short answer: the number of fatal errors, then one line per rule.
   - `explain_rule({ id })`: the published text of one rule.
3. Restart the server (**MCP: List Servers → peppol → Restart**) and ask:
   > Is the Peppol invoice for table 9 valid? Explain the first error.

**Done when:** the chat lists the fatal rule ids for table 9, and `mcp/peppol.log` shows the same calls.

**Think about:** your description is the only thing the model reads before it decides to call
your tool. What happens if it says "validates stuff"?

---

## Lab 2: a skill (30 min)

The tools say *what* is wrong. A skill says *how* to work on it.

1. Create `.github/skills/peppol-invoice/SKILL.md`. Give it a `name`, a `description` that
   says when to use it, and the steps. At least:
   - validate first, and note every fatal rule id;
   - one rule at a time: `explain_rule`, read the code, fix, validate again;
   - amounts in integer cents; never edit `validator/`, `mcp/` or existing tests;
   - what to do when a rule fails because of customer *data*, not code;
   - when it is done, and what evidence to show.
2. Check it under **Customizations → Skills**.
3. Open a **new chat** and ask only:
   > The Peppol invoice for table 9 is rejected. Fix it.

   Did it load your skill (visible in the chat)? Did it follow your steps? Stop it before it
   finishes if you like: Lab 3 lets it run.

**Done when:** a fresh chat loads your skill by itself and works one rule at a time.

---

## Lab 3: the agent and its harness (45 min)

1. **Customizations → Agents → New Agent** (Workspace), file name `invoicer`:

   ```markdown
   ---
   name: Invoicer
   description: Makes the brasserie's Peppol e-invoices valid. Proves it with the Peppol validator.
   tools: ['read', 'search', 'edit', 'execute', 'peppol/*']
   ---
   You maintain the Peppol e-invoice export of Brasserie Orders (src/invoicing/).
   - Use the peppol-invoice skill.
   - Check every invoice with validate_invoice. Its answer is the truth, not your reading of the XML.
   - Change only src/invoicing/ and test/.
   ```

2. Copy the three starters from `peppol-lab/hooks/` to `.github/hooks/` and fill in the two `TODO`s:
   - `guard-paths.mjs`: only `src/invoicing/`, `test/` and `handoff.md` may change.
   - `invoice-gate.mjs`: block the stop until `peppol:check` and `verify` pass. Read the part that
     is done: a rule the agent hands off in `handoff.md` no longer blocks.

   Register them in `.github/hooks/gate.json`:

   ```json
   { "version": 1, "hooks": {
     "preToolUse": [
       { "type": "command", "command": "node .github/hooks/log-tool-use.mjs", "timeoutSec": 10 },
       { "type": "command", "command": "node .github/hooks/guard-paths.mjs", "timeoutSec": 10 }
     ],
     "agentStop": [{ "type": "command", "command": "node .github/hooks/invoice-gate.mjs", "timeoutSec": 240 }]
   } }
   ```

3. Pick **Invoicer**, switch to **Autopilot**, and ask:
   > Make the Peppol invoice for table 9 valid.

**Done when:** the gate lets it stop, or the agent stops and asks you something. Then read the
diff, `handoff.md` if there is one, and `.github/hooks/tool-use.log`.

**Think about:** how did your agent get past the last error? Would you send that invoice to the customer?

Commit your work before Lab 4: `git switch -c lab3 && git add -A && git commit -m "lab 3"`.

---

## Lab 4: valid is not correct (15 min)

`peppol:check` is green. The validator is happy. Is the invoice right?

1. Look at the VAT on each line of table 9's invoice. Is that what a Belgian brasserie charges?
2. Install a second skill that knows the Belgian VAT rules:

   ```bash
   git checkout origin/skills -- .github/skills/belgian-horeca-vat
   ```

3. Add one check to your harness that the validator doesn't do. Run the invoicer again and compare.

**Think about:** which checks does a green validator actually give you, and which ones are still yours?
