export type ProviderResult = {
  provider: string;
  model: string;
  status: "ok" | "error";
  latencyMs: number;
  outputText?: string;
  errorMessage?: string;
  usedFallback?: boolean;
  attempts?: Array<{ provider: string; model: string; status: string; errorMessage?: string; latencyMs: number }>;
};

const nowContext = () => {
  const d = new Date();
  return `Fecha/hora actual (referencia del sistema): ${d.toISOString()} (${d.toLocaleString("es-PE", { timeZone: "America/Lima" })} hora Perú).`;
};

const SYSTEM_PROMPT = (dateCtx: string) =>
  `Eres un asistente útil, directo y claro. Responde en español cuando el usuario escriba en español. ` +
  `Sé breve (máximo una hoja). Si no sabes algo, dilo con honestidad. ${dateCtx}`;

export async function callProvider(provider: string, model: string, prompt: string, opts: { timeoutMs: number; maxTokens: number }): Promise<{ outputText: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs);
  try {
    const dateCtx = nowContext();
    const system = SYSTEM_PROMPT(dateCtx);

    if (provider === "groq") return await callOpenAICompatible({
      url: "https://api.groq.com/openai/v1/chat/completions",
      apiKey: process.env.GROQ_API_KEY,
      model, system, prompt, maxTokens: opts.maxTokens, signal: controller.signal,
      extraHeaders: {},
    });

    if (provider === "openrouter") return await callOpenAICompatible({
      url: "https://openrouter.ai/api/v1/chat/completions",
      apiKey: process.env.OPENROUTER_API_KEY,
      model, system, prompt, maxTokens: opts.maxTokens, signal: controller.signal,
      extraHeaders: { "HTTP-Referer": "https://ai-router-compare.vercel.app", "X-Title": "AI Router Compare" },
    });

    if (provider === "gemini") return await callGemini({ model, system, prompt, maxTokens: opts.maxTokens, signal: controller.signal });

    if (provider === "cohere") return await callCohere({ model, system, prompt, maxTokens: opts.maxTokens, signal: controller.signal });

    throw new Error(`Proveedor no soportado: ${provider}`);
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenAICompatible(args: { url: string; apiKey?: string; model: string; system: string; prompt: string; maxTokens: number; signal: AbortSignal; extraHeaders: Record<string, string>; }) {
  if (!args.apiKey) throw new Error("API key no configurada");
  const r = await fetch(args.url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${args.apiKey}`, ...args.extraHeaders },
    body: JSON.stringify({
      model: args.model,
      messages: [{ role: "system", content: args.system }, { role: "user", content: args.prompt }],
      temperature: 0.3,
      max_tokens: args.maxTokens,
    }),
    signal: args.signal,
  });
  const data: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data?.error?.message || data?.message || `HTTP ${r.status}`);
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("Respuesta vacía del modelo");
  return { outputText: String(text).trim() };
}

async function callGemini(args: { model: string; system: string; prompt: string; maxTokens: number; signal: AbortSignal; }) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY no configurada");
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(args.model)}:generateContent?key=${encodeURIComponent(key)}`;
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: args.system }] },
      contents: [{ role: "user", parts: [{ text: args.prompt }] }],
      generationConfig: { temperature: 0.3, maxOutputTokens: args.maxTokens },
    }),
    signal: args.signal,
  });
  const data: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data?.error?.message || `HTTP ${r.status}`);
  const text = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || "").join("").trim();
  if (!text) throw new Error(data?.promptFeedback?.blockReason ? `Bloqueado: ${data.promptFeedback.blockReason}` : "Respuesta vacía del modelo");
  return { outputText: text };
}

async function callCohere(args: { model: string; system: string; prompt: string; maxTokens: number; signal: AbortSignal; }) {
  const key = process.env.COHERE_API_KEY;
  if (!key) throw new Error("COHERE_API_KEY no configurada");
  const r = await fetch("https://api.cohere.com/v2/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${key}` },
    body: JSON.stringify({
      model: args.model,
      messages: [
        { role: "system", content: args.system },
        { role: "user", content: args.prompt },
      ],
      max_tokens: args.maxTokens,
      temperature: 0.3,
    }),
    signal: args.signal,
  });
  const data: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data?.message || data?.error || `HTTP ${r.status}`);
  // Cohere v2: content puede ser array de items
  const items = data?.message?.content;
  const text = Array.isArray(items) ? items.map((i: any) => i.text || "").join("").trim() : (data?.text || "");
  if (!text) throw new Error("Respuesta vacía del modelo");
  return { outputText: String(text).trim() };
}
