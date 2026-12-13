---
name: verify-change
description: Use after any code change in this repo, and before saying that a bug is fixed or a feature works. Reproduces, fixes and proves with evidence.
---

# Verify a change

Do not say "fixed" or "done" without the evidence from step 5.

1. **Find it.** Look up the feature in `docs/feature-map.md`. Read the code it points to before forming a theory.
2. **Reproduce.** Write a test that fails because of the bug. Run `npm run verify` and confirm that *this* test fails for the reason in the report.
   - A test that passes before your fix reproduces nothing. Delete it and try again.
   - Do not mock the function under test.
   - Time-zone bugs: set `process.env.TZ` inside the test.
3. **Fix.** Make the smallest change that makes the test pass. Prefer a fix the type system or lint can enforce.
4. **Check everything.** Run `npm run verify`. For anything on the bill page, run `npm run verify:all` (browser tests too).
5. **Report the evidence:**
   - the test you added, and its failure message before the fix
   - the `npm run verify` summary after the fix
   - the files you changed
   - for UI changes: a screenshot or the Playwright result

If verify still fails after three attempts, stop and report what you tried and the latest summary.
