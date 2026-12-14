# Brasserie Orders (mise-en-place)

The lab app for the **Working with AI Agents** and **Building AI Agents** training.
A small Node.js + TypeScript app for a Belgian brasserie: menu, table orders, the bill
with VAT, split bill, a kitchen ticket queue and an opening-hours badge.

> The app has known bugs on purpose. Their reports are in `bug-reports/`.

## Setup (Windows, macOS or Linux)

Requires Node.js 26 (the current LTS; 24 also works) and Git. With nvm: `nvm install` reads `.nvmrc`.

The browser tests start the app on port 3000. If that port is taken, run them with another one, for example `PORT=3100 npm run test:e2e`.

```bash
npm install
npx playwright install chromium   # browser for the UI tests
npm run verify                     # should print "verify: PASS"
npm start                          # http://localhost:3000
```

If `npx playwright install` is blocked on your network, use your installed Chrome instead:
set `PW_CHANNEL=chrome` (PowerShell: `$env:PW_CHANNEL="chrome"`).

## Commands

| Command | What it does |
| --- | --- |
| `npm start` | Run the app on http://localhost:3000 |
| `npm run verify` | Lint + typecheck + unit tests, with a short summary. Exit code 0 = all good |
| `npm run verify:all` | The same, plus the browser tests |
| `npm test` | Unit tests only (Vitest) |
| `npm run test:e2e` | Browser tests only (Playwright) |

## Layout

```
src/
  menu/       menu data and lookup
  orders/     table orders (in memory, tables 4 and 7 are seeded; table 12 is the takeaway counter)
  billing/    bill, VAT and split bill; money.ts is the only place that rounds
  kitchen/    kitchen ticket queue
  hours/      opening hours
  utils.ts    shared helpers
public/       the bill page (index.html, app.js)
test/         unit and API tests (Vitest), test/e2e browser tests (Playwright)
bug-reports/  reports from the brasserie staff
scripts/      verify.mjs
skills/       skills to install in Exercise 1 (feature-map)
track-a/      Session 2, Track A: build the agent inside VS Code (README and starter hooks)
```

## House rules

- All amounts are integer euro cents. Menu prices include VAT.
- VAT (simplified for the lab): food 12 %, drinks 21 %.
- Opening hours are in Brussels time. Closed on Mondays.
