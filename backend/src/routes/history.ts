import { Router } from "express";
import { getHistory } from "../services/history.js";

export const historyRouter = Router();

historyRouter.get("/history", async (req: any, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit || 20), 50);
    const items = await getHistory(req.auth, limit);
    res.json({ items });
  } catch (e) { next(e); }
});
