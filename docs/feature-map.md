# Feature map

How to reach every feature of Brasserie Orders, from the user's point of view.
Read this before searching the code. Keep it up to date when you add or move a feature.

The app runs on http://localhost:3000 (`npm start`). Tables 4, 7, 9 (company lunch) and 12 (takeaway) have seeded orders.

## Bill page (`/`)

The only page. Staff pick a table and see its bill.

| Element | Selector | Notes |
| --- | --- | --- |
| Table picker | `data-testid="table-select"` | Tables 1–12; table 7 is selected on load |
| Bill lines | `data-testid="bill-lines"` | One row per menu item |
| Total | `data-testid="bill-total"` | Formatted as `€ 100,00` (nl-BE) |
| VAT lines | `data-testid="vat-lines"`, each line `data-testid="vat-12"` / `"vat-21"` | One line per VAT rate on the bill |
| Guests to split | `data-testid="split-count"` | Number input |
| Split button | `data-testid="split-button"` | |
| Shares | `data-testid="split-shares"` | One `<li>` per guest |
| Split check | `data-testid="split-check"` | "Shares add up to € …" |
| Open/closed badge | `data-testid="open-status"` | Header, top right |

## Features

### Menu
- **What:** the dishes and drinks with prices (VAT included).
- **Reach:** `GET /api/menu`.
- **Code:** `src/menu/menu.data.ts` (data), `src/menu/menu.ts`, `src/menu/menu.routes.ts`.
- **Tests:** `test/menu.test.ts`.

### Table orders
- **What:** what each table ordered. Stored in memory; restarting the app resets to the seed.
- **Reach:** `GET /api/tables/:table/order`, `POST /api/tables/:table/items` with `{ "itemId", "qty" }`.
- **Code:** `src/orders/orders.ts`, `src/orders/orders.routes.ts`.
- **Tests:** `test/api.test.ts`.

### Bill and VAT
- **What:** the bill of a table: lines, total, and the VAT included per rate (food 12 %, drinks 21 %).
- **Reach:** bill page; `GET /api/tables/:table/bill`.
- **Code:** `src/billing/bill.ts` (`computeBill`), `src/billing/vat.ts` (rates), `src/billing/money.ts` (rounding).
- **Tests:** `test/billing.test.ts`, `test/api.test.ts`, `test/e2e/bill.spec.ts`.

### Split bill
- **What:** divide a table's total between guests. Shares must add up to the total exactly.
- **Reach:** bill page, "Split the bill" card; `GET /api/tables/:table/bill/split?people=3`.
- **Code:** `src/billing/bill.ts` (`splitBill`), `src/billing/billing.routes.ts`.
- **Tests:** `test/billing.test.ts`, `test/e2e/bill.spec.ts`.

### Kitchen queue
- **What:** tickets sent to the kitchen, served oldest first.
- **Reach:** `GET /api/kitchen/tickets`, `POST /api/kitchen/tickets` with `{ "table" }`, `POST /api/kitchen/tickets/next`.
- **Code:** `src/kitchen/queue.ts`, `src/kitchen/kitchen.routes.ts`.
- **Tests:** `test/kitchen.test.ts`.

### Opening hours
- **What:** whether the brasserie is open now, in Brussels time. Closed on Mondays.
- **Reach:** badge on the bill page; `GET /api/status`.
- **Code:** `src/hours/openingHours.ts`.
- **Tests:** none yet. To reproduce time-zone problems, set `process.env.TZ` in a test.

### Peppol e-invoice
- **What:** a UBL invoice (Peppol BIS Billing 3.0) for tables with a business customer; table 9 is the seeded company lunch.
- **Reach:** `GET /api/tables/9/invoice.xml`; `npm run peppol:check`; the `peppol` MCP server (`mcp/peppol-server.mjs`).
- **Code:** `src/invoicing/ubl.ts`, `src/invoicing/invoice.ts`, `src/invoicing/invoice.routes.ts`, `src/orders/customers.ts`; validator in `validator/`.
- **Tests:** `test/invoice.test.ts`.
