export type Provider = "groq" | "gemini" | "cohere" | "openrouter";

export type ModelConfig = {
  key: string;          // provider:modelId
  provider: Provider;
  model: string;        // ID exacto del proveedor
  label: string;
  fast?: boolean;
  defaultCompare?: boolean;
};

// Catálogo (IDs confirmables por smoke test; ajustar si tu cuenta no tiene acceso)
export const MODEL_CATALOG: ModelConfig[] = [
  { key: "groq:openai/gpt-oss-120b", provider: "groq", model: "openai/gpt-oss-120b", label: "Groq · GPT-OSS 120B", fast: true, defaultCompare: true },
  { key: "gemini:gemini-3.5-flash-lite", provider: "gemini", model: "gemini-3.5-flash-lite", label: "Gemini · 3.5 Flash Lite", fast: true, defaultCompare: true },
  { key: "cohere:command-r-08-2024", provider: "cohere", model: "command-r-08-2024", label: "Cohere · Command R (08-2024)", fast: true, defaultCompare: true },
  { key: "groq:qwen/qwen3.8-27b", provider: "groq", model: "qwen/qwen3.8-27b", label: "Groq · Qwen 3.8 27B", fast: true },
  { key: "cohere:command-r7b-12-2024", provider: "cohere", model: "command-r7b-12-2024", label: "Cohere · Command R7B (12-2024)", fast: true },
  { key: "gemini:gemini-3.8-flash", provider: "gemini", model: "gemini-3.8-flash", label: "Gemini · 3.8 Flash", fast: false },
];

export const FALLBACK_ORDER = [
  "groq:openai/gpt-oss-120b",
  "groq:qwen/qwen3.8-27b",
  "gemini:gemini-3.5-flash-lite",
  "cohere:command-r-08-2024",
  "cohere:command-r7b-12-2024",
];

export function getModel(key: string) {
  return MODEL_CATALOG.find((m) => m.key === key);
}

export const MAX_COMPARE = 3;
export const MAX_OUTPUT_TOKENS = Number(process.env.MAX_OUTPUT_TOKENS || 700);
export const REQUEST_TIMEOUT_MS = Number(process.env.REQUEST_TIMEOUT_MS || 15000);
