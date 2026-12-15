export type Provider = "groq" | "gemini" | "cohere" | "openrouter";
export type Mode = "individual" | "compare";

export type ModelConfig = {
  key: string;
  provider: Provider;
  model: string;
  label: string;
  fast?: boolean;
  defaultCompare?: boolean;
};

export type ChatResult = {
  provider: string;
  model: string;
  status: "ok" | "error";
  latencyMs: number;
  outputText?: string;
  errorMessage?: string;
  usedFallback?: boolean;
  attempts?: Array<{ provider: string; model: string; status: string; errorMessage?: string; latencyMs: number }>;
};

export type HistoryItem = {
  id: number;
  mode: Mode;
  prompt: string;
  created_at: string;
  responses: ChatResult[];
};
