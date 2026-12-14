# Session 1: Working with AI Agents — exercises

Work in VS Code with GitHub Copilot Chat in **Agent** mode. Every exercise uses this repo,
and each one produces something the next one uses.

Before you start: `npm install` and `npm run verify` should print `verify: PASS`.

---

## Exercise 0 — Where are you on the trust ladder? (5 min)

| Rung | What it looks like |
| --- | --- |
| 1 | Autocomplete and chat. You write the code. |
| 2 | The agent writes, **you** run it and paste errors back. |
| 3 | The agent runs tests, the app and the browser, and **shows you evidence**. |
| 4 | Several agents in parallel, or a cloud agent working on its own. |
| 5 | Bug reports and tickets start agent work without you passing them on. |
| 6 | Agents merge their own work; you review samples afterwards. |

Pick your rung and finish this sentence: *"I don't trust the agent when it…"*

---

## Exercise 1 — Read before you guess (35 min)

**Goal:** see where the agent guesses instead of reading, then give it a map so it doesn't have to.

1. In a new chat, ask:
   > Where is VAT computed for a bill, and why could a drink be charged wrongly?
2. Open the tool calls in the chat (expand "Used n references" and the tool steps).
   Which files did it actually read? Mark every claim in the answer with no file behind it.
3. Push back once:
   > Show me the exact lines you based that on.

   Did the answer change?
4. Ask the agent to write `docs/feature-map.md`. One entry per feature (menu, orders, bill
   and VAT, split bill, kitchen queue, opening hours), each with:
   - what the feature does, from a **guest's or staff member's** point of view
   - how to reach it: page and `data-testid` selectors, or API route
   - the source files and test files involved
5. Check two entries yourself against the code and fix them. Commit.

**Done when:** the feature map covers all six features and you checked two entries.

---

## Exercise 2 — Let the agent prove it (35 min, in pairs)

**Goal:** give the agent hands and eyes, and make it prove its own fix with evidence you can check.
One partner drives, the other keeps a tally of **interventions**: every paste, correction or "that's not it".

### Set up (5 min)

```bash
git switch -c verify-01
```

1. Allow the agent to use the terminal.
2. Add the Playwright MCP server (Command Palette → **MCP: Add Server** → npm package
   `@playwright/mcp`), or use the browser tools your VS Code offers.

### Fix (20 min)

Prompt:

> Fix bug-reports/01-split-bill.md. Reproduce the bug with a failing test first.
> Then fix it. You are done only when `npm run verify` passes and you have shown me the
> test output and a screenshot of the split result on the bill page.
> Use docs/feature-map.md to find the page.

### Check the proof (5 min)

Take the fix out of `src/` only and run the agent's new test. It must fail:

```bash
git stash push -- src
npx vitest run
git stash pop
```

If the test still passes without the fix, it reproduces nothing.

### Score (5 min)

Report to the facilitator: interventions, minutes and your branch name.
The facilitator gives you a hidden test suite to run on your branch.

**Think about:** how many interventions would it have taken if you had run every command
yourself and pasted the errors back? Have a look at `test/billing.mock.test.ts`: what does it actually test?

---

## Exercise 3 — From correction to constraint (30 min, in pairs)

**Goal:** move this morning's corrections to the strongest layer you can, then check that a fresh agent follows them.

**The enforcement pyramid**, strongest first:

1. **Codebase:** make the mistake impossible (types, one obvious place to do things).
2. **Lint, types, CI:** the build turns red.
3. **Tests:** behaviour is checked.
4. **Instructions and skills:** the agent is asked nicely. It can forget.
5. **Human review:** you, again, every time.

### Steps

1. **Mine your chat history (5 min).** Scroll back through Exercises 1 and 2.
   Write down every correction you typed.
2. **Place each one on the pyramid (5 min).** Ask in order: can the codebase make it impossible?
   Can lint, types or a test catch it? Only if not: an instruction. Only if it is a workflow
   of several steps: a skill.
3. **Build three things (15 min).**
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
