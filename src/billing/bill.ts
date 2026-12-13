import { findItem } from "../menu/menu.js";
import type { OrderLine } from "../orders/orders.js";
import { roundCents, sumCents } from "./money.js";
import { vatRateFor } from "./vat.js";

export interface BillLine {
  itemId: string;
  name: string;
  qty: number;
  unitCents: number;
  lineCents: number;
  vatRate: number;
}

export interface VatLine {
  rate: number;
  /** Amount excluding VAT. */
  baseCents: number;
  vatCents: number;
}

export interface Bill {
  table: number;
  lines: BillLine[];
  totalCents: number;
  vat: VatLine[];
}

export function computeBill(table: number, order: OrderLine[]): Bill {
  const lines: BillLine[] = order.map((orderLine) => {
    const item = findItem(orderLine.itemId);
    if (!item) throw new Error(`Unknown menu item: ${orderLine.itemId}`);
    return {
      itemId: item.id,
      name: item.name,
      qty: orderLine.qty,
      unitCents: item.priceCents,
      lineCents: item.priceCents * orderLine.qty,
      vatRate: vatRateFor(item),
    };
  });

  // Menu prices include VAT, so VAT is extracted per rate.
  const grossByRate = new Map<number, number>();
  for (const line of lines) {
    grossByRate.set(line.vatRate, (grossByRate.get(line.vatRate) ?? 0) + line.lineCents);
  }
  const vat: VatLine[] = [...grossByRate.entries()]
    .sort(([a], [b]) => a - b)
    .map(([rate, gross]) => {
      const vatCents = roundCents((gross * rate) / (1 + rate));
      return { rate, baseCents: gross - vatCents, vatCents };
    });

  return { table, lines, totalCents: sumCents(lines.map((l) => l.lineCents)), vat };
}

/** Split a total over a number of guests. Returns one share per guest, in cents. */
export function splitBill(totalCents: number, people: number): number[] {
  if (!Number.isInteger(people) || people < 1) {
    throw new Error("people must be a positive integer");
  }
  const share = Math.round(totalCents / people);
  return Array.from({ length: people }, () => share);
}
