---
name: feature-map
description: Write or update docs/feature-map.md, a short map of every user-facing feature with how to reach it and the code and tests behind it. Use when asked for a feature map, or before searching the code for a feature you have not seen yet.
---
# Feature map

Goal: a map that a newcomer, or a fresh agent, reads before searching the code.
It must be true: every path, route and selector in it has to exist.

1. **Find the features.** Read the README, the places where the app defines its routes and
   pages, and the front end. One entry for each thing a user or staff member can do or see.
   Skip internals with no user-facing behaviour.
2. **Read before you write.** For each feature, open its code and its tests. Then fill in:
   - **What:** one sentence, from the point of view of the user or staff member.
   - **Reach:** the page and its `data-testid` selectors, or the HTTP method and route.
   - **Code:** the source files.
   - **Tests:** the test files that cover it, or "none" if there are none.
3. **Check every claim.** Search the code for each path, route and selector you wrote down.
   Remove anything you did not find. Do not guess a selector.
4. **Write `docs/feature-map.md`** in this format, one section per feature:

   ```markdown
   # Feature map

   ### <Feature name>
   - **What:** ...
   - **Reach:** ...
   - **Code:** `src/...`
   - **Tests:** `test/...`
   ```

   No code excerpts and no line numbers: they go stale. Keep each entry to four lines.
5. **Hand over.** After the file, list the entries you are least sure about, and name two
   entries that a person should check against the code.
