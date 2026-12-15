import "dotenv/config";
import { MODEL_CATALOG, REQUEST_TIMEOUT_MS } from "../config/models.js";
import { callProvider } from "../services/providers.js";

const prompt = "Responde en una línea: di OK y tu nombre de modelo.";
for (const m of MODEL_CATALOG) {
  const started = Date.now();
  try {
    const out = await callProvider(m.provider, m.model, prompt, { timeoutMs: Math.min(REQUEST_TIMEOUT_MS, 15000), maxTokens: 60 });
    console.log(`OK  | ${m.key} | ${Date.now()-started}ms | ${out.outputText.replace(/\s+/g," ").slice(0,100)}`);
  } catch (e: any) {
    console.log(`ERR | ${m.key} | ${Date.now()-started}ms | ${(e?.message||String(e)).replace(/\s+/g," ").slice(0,160)}`);
  }
}
