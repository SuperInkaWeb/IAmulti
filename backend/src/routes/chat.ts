import { Router } from "express";
import { MAX_COMPARE, getModel, FALLBACK_ORDER, MODEL_CATALOG } from "../config/models.js";
import { runWithFallback, runCompare } from "../services/router.js";
import { saveConversation } from "../services/history.js";

export const chatRouter = Router();

chatRouter.get("/models", (_req, res) => {
  res.json({ models: MODEL_CATALOG, maxCompare: MAX_COMPARE, defaults: MODEL_CATALOG.filter(m => m.defaultCompare).map(m => m.key) });
});

chatRouter.post("/chat", async (req: any, res, next) => {
  try {
    const prompt = String(req.body?.prompt || "").trim();
    const modelKey = String(req.body?.model || "groq:llama-3.1-8b-instant");
    if (!prompt) return res.status(400).json({ error: "Prompt requerido" });
    if (prompt.length > 6000) return res.status(400).json({ error: "Prompt demasiado largo (máx. 6000 caracteres)" });

    const result = await runWithFallback(prompt, modelKey, FALLBACK_ORDER);
    await saveConversation({ auth: req.auth, mode: "individual", prompt, results: [result] });
    res.json({ mode: "individual", prompt, ...result });
  } catch (e) { next(e); }
});

chatRouter.post("/compare", async (req: any, res, next) => {
  try {
    const prompt = String(req.body?.prompt || "").trim();
    const models = Array.isArray(req.body?.models) ? req.body.models.map(String).slice(0, MAX_COMPARE) : [];
    if (!prompt) return res.status(400).json({ error: "Prompt requerido" });
    if (prompt.length > 6000) return res.status(400).json({ error: "Prompt demasiado largo (máx. 6000 caracteres)" });
    if (models.length < 1) return res.status(400).json({ error: "Selecciona al menos 1 modelo" });
    if (models.some((k: string) => !getModel(k))) return res.status(400).json({ error: "Modelo inválido" });

    const results = await runCompare(prompt, models);
    await saveConversation({ auth: req.auth, mode: "compare", prompt, results });
    res.json({ mode: "compare", prompt, results });
  } catch (e) { next(e); }
});
