import { Router } from "express";
import { getMenu } from "./menu.js";

export const menuRouter = Router();

menuRouter.get("/api/menu", (_req, res) => {
  res.json(getMenu());
});
