import { beforeEach, describe, expect, it } from "vitest";
import { addTicket, listTickets, resetKitchen, takeNextTicket } from "../src/kitchen/queue.js";

describe("kitchen queue", () => {
  beforeEach(() => resetKitchen());

  it("serves tickets first in, first out", () => {
    addTicket(4, [], new Date("2026-12-12T18:00:00Z"));
    addTicket(7, [], new Date("2026-12-12T18:05:00Z"));
    expect(takeNextTicket()?.table).toBe(4);
    expect(takeNextTicket()?.table).toBe(7);
  });

  it("lists waiting tickets oldest first", () => {
    addTicket(1, []);
    addTicket(2, []);
    expect(listTickets().map((t) => t.table)).toEqual([1, 2]);
  });
});
