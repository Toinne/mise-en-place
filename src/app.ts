import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { menuRouter } from "./menu/menu.routes.js";
import { ordersRouter } from "./orders/orders.routes.js";
import { billingRouter } from "./billing/billing.routes.js";
import { kitchenRouter } from "./kitchen/kitchen.routes.js";
import { invoiceRouter } from "./invoicing/invoice.routes.js";
import { isOpen } from "./hours/openingHours.js";

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");

export function createApp() {
  const app = express();
  app.use(express.json());
  app.use(express.static(publicDir));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });
  app.get("/api/status", (_req, res) => {
    res.json({ open: isOpen() });
  });

  app.use(menuRouter);
  app.use(ordersRouter);
  app.use(billingRouter);
  app.use(kitchenRouter);
  app.use(invoiceRouter);
  return app;
}
