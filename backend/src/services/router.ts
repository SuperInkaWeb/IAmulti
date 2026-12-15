import { getModel, REQUEST_TIMEOUT_MS, MAX_OUTPUT_TOKENS } from "../config/models.js";
import { callProvider, type ProviderResult } from "./providers.js";

export async function runWithFallback(prompt: string, primaryKey: string, fallbackOrder: string[]): Promise<ProviderResult> {
  const ordered = [primaryKey, ...fallbackOrder.filter((k) => k !== primaryKey)].filter(Boolean);
  const attempts: NonNullable<ProviderResult["attempts"]> = [];

  for (const key of ordered) {
    const cfg = getModel(key);
    if (!cfg) continue;
    const started = Date.now();
    try {
      const out = await callProvider(cfg.provider, cfg.model, prompt, { timeoutMs: REQUEST_TIMEOUT_MS, maxTokens: MAX_OUTPUT_TOKENS });
      const latencyMs = Date.now() - started;
      attempts.push({ provider: cfg.provider, model: cfg.model, status: "ok", latencyMs });
      return { provider: cfg.provider, model: cfg.model, status: "ok", latencyMs, outputText: out.outputText, usedFallback: key !== primaryKey, attempts };
    } catch (err: any) {
      const latencyMs = Date.now() - started;
      attempts.push({ provider: cfg.provider, model: cfg.model, status: "error", errorMessage: err?.message || String(err), latencyMs });
      // sigue al siguiente (fallback)
    }
  }

  const last = attempts[attempts.length - 1];
  return {
    provider: last?.provider || "unknown",
    model: last?.model || primaryKey,
    status: "error",
    latencyMs: last?.latencyMs || 0,
    errorMessage: "Ningún modelo disponible respondió. Revisa API keys/model IDs o intenta más tarde.",
    usedFallback: true,
    attempts,
  };
}

export async function runCompare(prompt: string, modelKeys: string[]): Promise<ProviderResult[]> {
  const tasks = modelKeys.map(async (key) => {
    const cfg = getModel(key);
    if (!cfg) return { provider: "unknown", model: key, status: "error" as const, latencyMs: 0, errorMessage: "Modelo no configurado" };
    const started = Date.now();
    try {
      const out = await callProvider(cfg.provider, cfg.model, prompt, { timeoutMs: REQUEST_TIMEOUT_MS, maxTokens: MAX_OUTPUT_TOKENS });
      return { provider: cfg.provider, model: cfg.model, status: "ok" as const, latencyMs: Date.now() - started, outputText: out.outputText };
    } catch (err: any) {
      return { provider: cfg.provider, model: cfg.model, status: "error" as const, latencyMs: Date.now() - started, errorMessage: err?.message || String(err) };
    }
  });
  const settled = await Promise.allSettled(tasks);
  return settled.map((r, i) => r.status === "fulfilled" ? r.value : { provider: "unknown", model: modelKeys[i], status: "error", latencyMs: 0, errorMessage: "Fallo inesperado" });
}
