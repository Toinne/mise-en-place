import { Router } from "express";
import { addTicket, listTickets, takeNextTicket } from "./queue.js";
import { getOrder } from "../orders/orders.js";
import { parseTableParam } from "../utils.js";

export const kitchenRouter = Router();

kitchenRouter.get("/api/kitchen/tickets", (_req, res) => {
  res.json(listTickets());
});

kitchenRouter.post("/api/kitchen/tickets", (req, res) => {
  const table = parseTableParam(String(req.body?.table));
  if (table === null) return res.status(400).json({ error: "Invalid table" });
  res.status(201).json(addTicket(table, getOrder(table)));
});

kitchenRouter.post("/api/kitchen/tickets/next", (_req, res) => {
  const ticket = takeNextTicket();
  if (!ticket) return res.status(204).end();
  res.json(ticket);
});
