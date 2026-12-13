import { Router } from "express";
import { addItem, getOrder } from "./orders.js";
import { parseTableParam } from "../utils.js";

export const ordersRouter = Router();

ordersRouter.get("/api/tables/:table/order", (req, res) => {
  const table = parseTableParam(req.params.table);
  if (table === null) return res.status(400).json({ error: "Invalid table" });
  res.json(getOrder(table));
});

ordersRouter.post("/api/tables/:table/items", (req, res) => {
  const table = parseTableParam(req.params.table);
  if (table === null) return res.status(400).json({ error: "Invalid table" });
  try {
    const { itemId, qty = 1 } = req.body ?? {};
    res.status(201).json(addItem(table, String(itemId), Number(qty)));
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});
