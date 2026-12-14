import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { resetOrders } from "../src/orders/orders.js";

const app = createApp();

describe("Peppol invoice export", () => {
  beforeEach(() => resetOrders());

  it("exports a UBL invoice for the company lunch on table 9", async () => {
    const res = await request(app).get("/api/tables/9/invoice.xml");
    expect(res.status).toBe(200);
    expect(res.type).toBe("application/xml");
    expect(res.text).toContain("<Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\"");
    expect(res.text).toContain("Kantoor Zuid NV");
  });

  it("gives no invoice for a table without a business customer", async () => {
    const res = await request(app).get("/api/tables/4/invoice.xml");
    expect(res.status).toBe(404);
  });
});
