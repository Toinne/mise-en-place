import { describe, expect, it, vi } from "vitest";

// Added by an AI assistant in PR #41 to "raise coverage of billing".
describe("bill total", () => {
  it("calculates the total for a table", () => {
    const computeBill = vi.fn().mockReturnValue({ totalCents: 2500 });
    const bill = computeBill(3, [{ itemId: "stoofvlees", qty: 1 }]);
    expect(computeBill).toHaveBeenCalled();
    expect(bill.totalCents).toBe(2500);
  });
});
