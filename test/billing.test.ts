import { describe, expect, it } from "vitest";
import { computeBill, splitBill } from "../src/billing/bill.js";

describe("computeBill", () => {
  it("adds up the lines of table 7", () => {
    const bill = computeBill(7, [
      { itemId: "stoofvlees", qty: 2 },
      { itemId: "vol-au-vent", qty: 1 },
      { itemId: "dame-blanche", qty: 1 },
      { itemId: "tripel", qty: 2 },
      { itemId: "sparkling-water", qty: 3 },
    ]);
    expect(bill.totalCents).toBe(10000);
    expect(bill.lines).toHaveLength(5);
  });

  it("extracts 12 % VAT from a food-only order", () => {
    const bill = computeBill(1, [{ itemId: "vol-au-vent", qty: 1 }]);
    expect(bill.vat).toEqual([{ rate: 0.12, baseCents: 1964, vatCents: 236 }]);
  });

  it("rejects unknown items", () => {
    expect(() => computeBill(1, [{ itemId: "pizza", qty: 1 }])).toThrow(/Unknown menu item/);
  });
});

describe("splitBill", () => {
  it("splits an even amount between two guests", () => {
    expect(splitBill(5000, 2)).toEqual([2500, 2500]);
  });

  it("refuses zero guests", () => {
    expect(() => splitBill(5000, 0)).toThrow();
  });
});
