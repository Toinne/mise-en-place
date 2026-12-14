#!/usr/bin/env node
// Validate the Peppol invoice of every table with a business customer, and print a SHORT summary.
//   npm run peppol:check        exit code 0 = no fatal errors
import { invoiceTables, renderInvoice, specInfo, validate } from "../validator/validate.mjs";

const spec = specInfo();
let fatal = 0;
const lines = [];
for (const table of await invoiceTables()) {
  const result = await validate(await renderInvoice(table));
  fatal += result.fatal.length;
  const ids = [...new Set(result.fatal.map((f) => f.id))];
  lines.push(
    result.fatal.length
      ? `  FAIL table ${table}: ${result.fatal.length} fatal (${ids.join(", ")})`
      : `  ok   table ${table}${result.warning.length ? ` (${result.warning.length} warnings)` : ""}`,
  );
}
console.log(`peppol: ${fatal ? "FAIL" : "PASS"}  (Peppol BIS Billing 3.0, ${spec.version})`);
console.log(lines.join("\n"));
process.exit(fatal ? 1 : 0);
