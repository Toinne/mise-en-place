import { findItem } from "../menu/menu.js";

export interface OrderLine {
  itemId: string;
  qty: number;
}

const orders = new Map<number, OrderLine[]>();

const SEED: Record<number, OrderLine[]> = {
  4: [
    { itemId: "vol-au-vent", qty: 2 },
    { itemId: "garnaalkroketten", qty: 1 },
    { itemId: "pils", qty: 3 },
    { itemId: "tripel", qty: 1 },
    { itemId: "koffie", qty: 2 },
  ],
  7: [
    { itemId: "stoofvlees", qty: 2 },
    { itemId: "vol-au-vent", qty: 1 },
    { itemId: "dame-blanche", qty: 1 },
    { itemId: "tripel", qty: 2 },
    { itemId: "sparkling-water", qty: 3 },
  ],
  // Table 9 is a company lunch: it gets a Peppol invoice (see customers.ts).
  9: [
    { itemId: "stoofvlees", qty: 7 },
    { itemId: "garnaalkroketten", qty: 3 },
    { itemId: "tripel", qty: 5 },
    { itemId: "sparkling-water", qty: 4 },
    { itemId: "koffie", qty: 6 },
  ],
  // Table 12 is the counter: takeaway orders are rung up here.
  12: [
    { itemId: "stoofvlees", qty: 2 },
    { itemId: "garnaalkroketten", qty: 1 },
    { itemId: "sparkling-water", qty: 2 },
    { itemId: "pils", qty: 2 },
  ],
};

/** Restore the demo orders (tables 4 and 7, the company lunch on table 9, and takeaway at the counter, table 12). */
export function resetOrders(): void {
  orders.clear();
  for (const [table, lines] of Object.entries(SEED)) {
    orders.set(Number(table), lines.map((line) => ({ ...line })));
  }
}

export function getOrder(table: number): OrderLine[] {
  return orders.get(table) ?? [];
}

export function addItem(table: number, itemId: string, qty: number): OrderLine[] {
  if (!findItem(itemId)) throw new Error(`Unknown menu item: ${itemId}`);
  if (!Number.isInteger(qty) || qty < 1) throw new Error("qty must be a positive integer");
  const lines = orders.get(table) ?? [];
  const existing = lines.find((line) => line.itemId === itemId);
  if (existing) existing.qty += qty;
  else lines.push({ itemId, qty });
  orders.set(table, lines);
  return lines;
}

resetOrders();
