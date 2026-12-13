import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { resetOrders } from "../src/orders/orders.js";

const app = createApp();

describe("API", () => {
  beforeEach(() => resetOrders());

  it("returns the bill of table 7", async () => {
    const res = await request(app).get("/api/tables/7/bill");
    expect(res.status).toBe(200);
    expect(res.body.totalCents).toBe(10000);
  });

  it("adds an item to an order", async () => {
    const res = await request(app).post("/api/tables/2/items").send({ itemId: "koffie", qty: 2 });
    expect(res.status).toBe(201);
    expect(res.body).toEqual([{ itemId: "koffie", qty: 2 }]);
  });

  it("rejects an unknown item", async () => {
    const res = await request(app).post("/api/tables/2/items").send({ itemId: "pizza" });
    expect(res.status).toBe(400);
  });

  it("rejects an invalid table", async () => {
    const res = await request(app).get("/api/tables/abc/bill");
    expect(res.status).toBe(400);
  });
});
