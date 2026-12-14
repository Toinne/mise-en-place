import { computeBill } from "../billing/bill.js";
import { getCustomer } from "../orders/customers.js";
import { getOrder } from "../orders/orders.js";
import { buildInvoice } from "./ubl.js";

/** The Peppol invoice for a table, or null when the table has no business customer. */
export function invoiceForTable(table: number, issueDate = new Date().toISOString().slice(0, 10)): string | null {
  const customer = getCustomer(table);
  if (!customer) return null;
  const bill = computeBill(table, getOrder(table));
  const id = `INV-${issueDate.replace(/-/g, "")}-T${table}`;
  return buildInvoice(bill, customer, { id, issueDate });
}
