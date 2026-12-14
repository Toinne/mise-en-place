# Session 1: Working with AI Agents — exercises

Work in VS Code with GitHub Copilot Chat (the Copilot harness). It has one agent with three
modes: **Interactive**, **Plan** and **Autopilot**, and a separate **Manual permissions** switch.
Every exercise uses this repo, and each one produces something the next one uses.

The morning climbs the first three steps of the trust ladder: **1 Ask**, **2 Plan and execute**,
**3 Test and harness**. Session 2, in the afternoon, builds step 4: an autonomous agent that
sends valid Peppol invoices. Its exercises are in this file on the `session-2-start` branch:
`git switch session-2-start`.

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
