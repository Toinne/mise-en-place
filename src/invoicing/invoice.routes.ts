import { Router } from "express";
import { parseTableParam } from "../utils.js";
import { invoiceForTable } from "./invoice.js";

export const invoiceRouter = Router();

invoiceRouter.get("/api/tables/:table/invoice.xml", (req, res) => {
  const table = parseTableParam(req.params.table);
  if (table === null) return res.status(400).json({ error: "Invalid table" });
  const xml = invoiceForTable(table);
  if (xml === null) return res.status(404).json({ error: "This table has no business customer" });
  res.type("application/xml").send(xml);
});
