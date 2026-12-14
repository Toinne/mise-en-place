// Print the Peppol invoice XML the app produces for one table.
//   npx tsx scripts/render-invoice.ts 9
//   npx tsx scripts/render-invoice.ts --list     tables that have a business customer
import { businessTables } from "../src/orders/customers.js";
import { invoiceForTable } from "../src/invoicing/invoice.js";

const arg = process.argv[2];
if (arg === "--list") {
  process.stdout.write(JSON.stringify(businessTables()));
} else {
  const xml = invoiceForTable(Number(arg), "2026-12-14");
  if (xml === null) {
    console.error(`Table ${arg} has no business customer, so it gets no Peppol invoice.`);
    process.exit(1);
  }
  process.stdout.write(xml);
}
