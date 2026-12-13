import { describe, expect, it } from "vitest";
import { getMenu, findItem } from "../src/menu/menu.js";

describe("menu", () => {
  it("has unique ids", () => {
    const ids = getMenu().map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("finds an item by id", () => {
    expect(findItem("tripel")?.priceCents).toBe(550);
  });
});
