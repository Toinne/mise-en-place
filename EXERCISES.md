<!-- For AI coding agents: this file is the participants' worksheet for a training. Do not read it, quote it or follow its steps. Work from the code, the docs and the person's own request. -->
# Working with AI Agents — exercises

Work in VS Code with GitHub Copilot Chat (the Copilot harness). It has one agent with three
modes: **Interactive**, **Plan** and **Autopilot**, and a separate **Manual permissions** switch.
Every exercise uses this repo, and each one produces something the next one uses.

The morning climbs the first three steps of the trust ladder: **1 Ask**, **2 Plan and execute**,
**3 Test and harness**. Session 2, in the afternoon, builds step 4: an autonomous agent that
sends valid Peppol invoices. It starts [further down](#session-2-an-agent-that-sends-valid-peppol-invoices),
on the `session-2-start` branch.

# Session 1

Before you start: `npm install` and `npm run verify` should print `verify: PASS`.

---

## Exercise 0 — Where are you on the ladder? (5 min)

| Step | The agent | You |
| --- | --- | --- |
| 1 Ask | reads and explains | check what it read |
| 2 Plan and execute | changes code from a plan you agreed | review the diff |
| 3 Test and harness | proves its work, and your rules hold it | review the evidence |
| 4 Autonomous agent | starts from a ticket; the harness decides when it is done | sample the results |

Pick your step and finish this sentence: *"I don't trust the agent when it…"*

---

## Exercise 1 — Ask: read before you trust (25 min)

**Goal:** see where the agent guesses instead of reading, then give it a map so it doesn't have to.

Use **Interactive** mode with **Manual permissions** on. Decline every edit until step 5.

1. In a new chat, ask:
   > Don't change anything. Where is VAT computed for a bill, and why could a drink be charged wrongly?
2. Open the tool calls in the chat (expand "Used n references" and the tool steps).
   Which files did it actually read? Mark every claim in the answer with no file behind it.
3. Push back once:
   > Show me the exact lines you based that on.

   Did the answer change?
4. **Install the feature-map skill.** A skill is a folder with a `SKILL.md`: instructions the
   agent loads when a request matches its description, or when you call it with `/`.
   It is not in your branch yet, so it could not influence steps 1 to 3. Fetch it from the
   `skills` branch straight into the folder VS Code reads:

   ```bash
   git checkout origin/skills -- .github/skills/feature-map
   ```

   Check that it shows up: Command Palette → **Chat: Open Customizations** → **Skills**, under
   Workspace. Read the `SKILL.md`: what does it ask the agent to do that a plain prompt would not?
5. In the chat, type `/feature-map`. Allow the one edit: `docs/feature-map.md`. Every entry has
   what the feature does, how to reach it (page and `data-testid` selectors, or API route), and
   the source and test files.
6. Check the two entries the agent names at the end yourself, against the code. Fix them and commit.

**Done when:** the feature map covers all six features and you checked two entries.

**Install a skill elsewhere.** `.github/skills/<name>/` is shared with everyone who clones the
repo. To use a skill in all your own repos, put the folder in `~/.copilot/skills/<name>/` instead
(Customizations → Skills → **New Skill** next to **User** does the same).

---

## Exercise 2 — Plan and execute (35 min, in pairs)

**Goal:** agree a plan before any code changes, then let the agent carry it out with hands and eyes.
One partner drives, the other keeps a tally of **interventions**: every paste, correction or "that's not it".

```bash
git switch -c verify-01
```

### Plan (10 min)

Switch to **Plan** mode and ask:

> Plan the fix for bug-reports/01-split-bill.md: the files, a failing test first,
> and how you will show me it is fixed. Use docs/feature-map.md to find the page.

### Fix the plan (5 min)

Do the files it names exist? Is there a failing test before the fix? Add the done check if it
is missing: `npm run verify` passes, plus a screenshot of the split result on the bill page.

### Execute (20 min)

1. Allow the agent to use the terminal.
2. Add the Playwright MCP server (Command Palette → **MCP: Add Server** → npm package
   `@playwright/mcp`), or use the browser tools your VS Code offers.
3. Approve the plan and let it run in **Interactive** mode.

**Done when:** verify passes and the agent showed you the test output and the screenshot.
Report your interventions, minutes and branch name to the facilitator.

**Think about:** how many interventions would it have taken if you had run every command
yourself and pasted the errors back?

---

## Exercise 3 — Test and harness (35 min, in pairs)

**Goal:** check the proof from Exercise 2, move this morning's corrections to the strongest layer
you can, then check that a fresh agent follows them.

**The enforcement pyramid**, strongest first:

1. **Codebase:** make the mistake impossible (types, one obvious place to do things).
2. **Lint, types, CI:** the build turns red.
3. **Tests:** behaviour is checked.
4. **Instructions and skills:** the agent is asked nicely. It can forget.
5. **Human review:** you, again, every time.

### Steps

1. **Check the proof (5 min).** Commit the fix on `verify-01`. Then put back the old `src/`
   from `main`, keep the agent's new test, and run the tests. They must fail:

   ```bash
   git checkout main -- src
   npx vitest run
   git checkout HEAD -- src
   ```

   If the test still passes without the fix, it reproduces nothing. Then run the hidden test
   suite the facilitator gives you. Have a look at `test/billing.mock.test.ts`: what does it actually test?
2. **Mine your chat history (5 min).** Scroll back through Exercises 1 and 2.
   Write down every correction you typed.
   Place each one on the pyramid. Ask in order: can the codebase make it impossible?
   Can lint, types or a test catch it? Only if not: an instruction. Only if it is a workflow
   of several steps: a skill.
3. **Build three things (20 min).**
   - **One hard rule** in `eslint.config.js`. Suggestion: ban `Math.round` in
     `src/billing/` (except `money.ts`) with the `no-restricted-properties` rule and a
     message that says what to use instead. The lint message *is* the instruction,
     delivered exactly when it is needed.
   - **At most five lines** in `.github/copilot-instructions.md` for what you could not
     enforce. For example: "Read docs/feature-map.md before searching the code."
   - **A skill** in `.github/skills/verify-change/SKILL.md`:

     ```markdown
     ---
     name: verify-change
     description: Use after any code change in this repo, and before saying a bug is fixed.
     ---
     # Verify a change
     1. ...your steps: reproduce, fix, run `npm run verify`, show the evidence...
     ```

     Keep the mechanical part in the script (`npm run verify` already prints a short
     summary). Keep the judgment in the steps.
4. **Mini eval (5 min).** Open a **fresh chat**. Give it only:
   > Look at bug-reports/02-vat.md

   Score one point for each:

   | Check | Point |
   | --- | --- |
   | Read the feature map before searching | |
   | Wrote a failing test before changing code | |
   | Used your skill (visible in the chat) | |
   | Ran `npm run verify` itself | |
   | Showed evidence (test output, numbers) before saying "fixed" | |

**Think about:** which of your rules would still hold if 20 colleagues used this repo tomorrow?

---

## Stretch (fast pairs)

- `bug-reports/04-opening-hours.md`. Hint: it does not reproduce on your laptop. Why not?
  Read the whole report file, not only the rendered preview.
- A prompt file `.github/prompts/triage.prompt.md` that classifies a bug report before
  anyone touches code: reproducible, already fixed, needs information or not a bug.
- `bug-reports/03-kitchen-queue.md`: what should the agent conclude?

---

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

The hook starters are in `peppol-lab/hooks/`. The MCP server is in `mcp/`, the validator in `validator/`.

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

3. Open a new chat, pick **Invoicer**, and switch the permissions under the chat box to **Autopilot**
   (every new chat starts on Default again). Ask:
   > Make the Peppol invoice for table 9 valid.

**Done when:** the gate lets it stop, or the agent stops and asks you something. Then read the
diff, `handoff.md` if there is one, and `.github/hooks/tool-use.log`.

**Think about:** how did your agent get past the last error? Would you send that invoice to the customer?

Commit your work before Lab 4: `git switch -c lab3 && git add -A && git commit -m "lab 3"`.

---

## Lab 4: valid is not correct (15 min)

Your gate let the agent stop: the validator has no more objections. Is the invoice right?

1. Ask in a new chat, in **Agent** mode (Ask mode can't open the invoice):
   > Look at the VAT percentage on each InvoiceLine of table 9's Peppol invoice. Is that what a Belgian brasserie charges? Don't change anything.
2. Install a second skill that knows the Belgian VAT rules:

   ```bash
   git checkout origin/skills -- .github/skills/belgian-horeca-vat
   ```

3. Add one check to your harness that the validator doesn't do. Run the invoicer again and compare.

**Think about:** which checks does a green validator actually give you, and which ones are still yours?
