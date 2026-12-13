import { Router } from "express";
import { getOrder } from "../orders/orders.js";
import { parseTableParam } from "../utils.js";
import { computeBill, splitBill } from "./bill.js";

export const billingRouter = Router();

billingRouter.get("/api/tables/:table/bill", (req, res) => {
  const table = parseTableParam(req.params.table);
  if (table === null) return res.status(400).json({ error: "Invalid table" });
  res.json(computeBill(table, getOrder(table)));
});

billingRouter.get("/api/tables/:table/bill/split", (req, res) => {
  const table = parseTableParam(req.params.table);
  if (table === null) return res.status(400).json({ error: "Invalid table" });
  try {
    const bill = computeBill(table, getOrder(table));
    const shares = splitBill(bill.totalCents, Number(req.query.people));
    res.json({ table, totalCents: bill.totalCents, shares });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});
