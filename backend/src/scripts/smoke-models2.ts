import "dotenv/config";
import { callProvider } from "../services/providers.js";

const tests = [
  ["groq","llama-3.1-8b-instant"],
  ["groq","openai/gpt-oss-120b"],
  ["groq","openai/gpt-oss-20b"],
  ["groq","qwen/qwen3.8-27b"],
  ["gemini","gemini-3.8-flash"],
  ["gemini","gemini-3.5-flash-lite"],
  ["gemini","gemini-2.5-flash-lite"],
  ["cohere","command-r-08-2024"],
  ["cohere","command-r7b-12-2024"],
  ["openrouter","z-ai/glm-5.3:free"],
  ["openrouter","google/gemma-4-31b-it:free"],
  ["openrouter","nvidia/nemotron-3.5-lightning:free"],
];
const prompt = "Responde en una sola línea en español: OK. Fecha/hora actual: " + new Date().toISOString();
for (const [p,m] of tests) {
  const s = Date.now();
  try {
    const r = await callProvider(p,m,prompt,{timeoutMs:15000,maxTokens:60});
    console.log(`OK |${p}|${m}|${Date.now()-s}ms|${r.outputText.replace(/\s+/g," ").slice(0,110)}`);
  } catch (e: any) {
    console.log(`ERR|${p}|${m}|${Date.now()-s}ms|${String(e?.message||e).replace(/\s+/g," ").slice(0,150)}`);
  }
}
