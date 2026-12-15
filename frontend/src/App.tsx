import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import ReactMarkdown from "react-markdown";
import {
  Sparkles, Send, Plus, Menu, Sun, Moon, LogOut, Copy, Maximize2, Minimize2,
  Trophy, Clock, AlertCircle, Loader2, Trash2, ChevronRight
} from "lucide-react";
import { apiFetch } from "./api";
import type { ChatResult, HistoryItem, Mode, ModelConfig } from "./types";

const FALLBACK_MODELS: ModelConfig[] = [
  { key: "groq:openai/gpt-oss-120b", provider: "groq", model: "openai/gpt-oss-120b", label: "Groq · GPT-OSS 120B", fast: true, defaultCompare: true },
  { key: "gemini:gemini-3.5-flash-lite", provider: "gemini", model: "gemini-3.5-flash-lite", label: "Gemini · 3.5 Flash Lite", fast: true, defaultCompare: true },
  { key: "cohere:command-r-08-2024", provider: "cohere", model: "command-r-08-2024", label: "Cohere · Command R", fast: true, defaultCompare: true },
  { key: "groq:qwen/qwen3.8-27b", provider: "groq", model: "qwen/qwen3.8-27b", label: "Groq · Qwen 3.8 27B", fast: true },
  { key: "cohere:command-r7b-12-2024", provider: "cohere", model: "command-r7b-12-2024", label: "Cohere · Command R7B", fast: true },
];

type Msg = { id: string; role: "user" | "assistant"; prompt?: string; results?: ChatResult[]; mode: Mode; ts: number; bestKey?: string };

const demo: Msg[] = [
  { id: "d1", role: "user", mode: "compare", prompt: "Explica qué es RAG en una arquitectura de IA para una empresa y dame 3 buenas prácticas.", ts: Date.now() - 1000 * 60 * 20 },
  { id: "d2", role: "assistant", mode: "compare", ts: Date.now() - 1000 * 60 * 20 + 1000, results: [
    { provider:"groq", model:"openai/gpt-oss-120b", status:"ok", latencyMs: 842, outputText: "## RAG (Retrieval-Augmented Generation)\nRAG conecta un modelo de lenguaje con fuentes externas (documentos, base de conocimiento) para responder con información actual y propia de la empresa.\n\n### 3 buenas prácticas\n1. **Chunking + metadatos**: divide documentos por secciones y guarda fuente/fecha.\n2. **Evaluación continua**: mide precisión, citas y alucinaciones con pruebas reales.\n3. **Control de acceso**: filtra resultados por permisos del usuario antes de enviar contexto al modelo." },
    { provider:"gemini", model:"gemini-3.5-flash-lite", status:"ok", latencyMs: 1210, outputText: "**RAG** es un patrón donde el modelo primero recupera información relevante (por ejemplo desde un índice vectorial) y luego genera la respuesta usando ese contexto.\n\n**Buenas prácticas:**\n- Usar embeddings adecuados y actualizar el índice cuando cambien los documentos.\n- Incluir citas/fuentes en la respuesta para trazabilidad.\n- Limitar el contexto a lo más relevante para reducir costo y ruido." },
    { provider:"cohere", model:"command-r-08-2024", status:"ok", latencyMs: 1680, outputText: "RAG significa *Generación Aumentada por Recuperación*. En lugar de depender solo del conocimiento interno del modelo, el sistema busca documentos de la empresa y los pasa como contexto.\n\n1. **Calidad de datos**: limpia y versiona la base documental.\n2. **Retriever + reranker**: recupera y luego reordena para mayor relevancia.\n3. **Observabilidad**: registra prompts, fuentes usadas y latencia para mejorar el sistema." },
  ]}
];

function uid() { return Math.random().toString(36).slice(2, 10); }
function fmtMs(ms?: number) { if (!ms && ms !== 0) return "-"; return ms < 1000 ? `${ms}ms` : `${(ms/1000).toFixed(2)}s`; }
function providerDot(provider: string) {
  const p = provider.toLowerCase();
  if (p.includes("groq")) return "bg-orange-400";
  if (p.includes("gemini") || p.includes("google")) return "bg-sky-400";
  if (p.includes("cohere")) return "bg-violet-400";
  if (p.includes("openrouter")) return "bg-pink-400";
  return "bg-zinc-400";
}

export default function App() {
  const { isLoading, isAuthenticated, user, loginWithRedirect, logout, getAccessTokenSilently, error: authError } = useAuth0();
  const [theme, setTheme] = useState<"dark"|"light">(() => (localStorage.getItem("theme") as any) || "dark");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mode, setMode] = useState<Mode>("compare");
  const [models, setModels] = useState<ModelConfig[]>(FALLBACK_MODELS);
  const [selected, setSelected] = useState<string[]>(["groq:openai/gpt-oss-120b", "gemini:gemini-3.5-flash-lite", "cohere:command-r-08-2024"]);
  const [primary, setPrimary] = useState<string>("groq:openai/gpt-oss-120b");
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Msg[]>(demo);
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null); // result key
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { document.documentElement.setAttribute("data-theme", theme); localStorage.setItem("theme", theme); }, [theme]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy]);

  useEffect(() => {
    if (!isAuthenticated) return;
    (async () => {
      try {
        const token = (await getAccessTokenSilently()) as string;
        const data = await apiFetch("/api/models", token);
        if (data?.models?.length) {
          setModels(data.models);
          const defs = (data.models.filter((m: ModelConfig) => m.defaultCompare).map((m: ModelConfig) => m.key)).slice(0,3);
          if (defs.length) setSelected(defs);
          if (data.models[0]) setPrimary(data.models[0].key);
        }
        const h = await apiFetch("/api/history?limit=10", token);
        if (h?.items) setHistory(h.items);
      } catch (e: any) {
        setNotice("Conectado a Auth0, pero no pude cargar modelos/historial del backend. Verifica que el backend esté encendido y VITE_API_URL/AUTH0_AUDIENCE. " + (e?.message || ""));
      }
    })();
  }, [isAuthenticated, getAccessTokenSilently]);

  const activeModels = useMemo(() => selected.map(k => models.find(m => m.key === k)).filter(Boolean) as ModelConfig[], [selected, models]);
  const canSend = prompt.trim().length > 0 && !busy && (mode === "individual" ? !!primary : activeModels.length > 0);

  function toggleModel(key: string) {
    setSelected(prev => {
      if (prev.includes(key)) return prev.filter(k => k !== key);
      if (prev.length >= 3) { setNotice("Máximo 3 modelos al mismo tiempo en comparación."); return prev; }
      return [...prev, key];
    });
  }

  async function send() {
    const text = prompt.trim();
    if (!text || busy) return;
    if (mode === "compare" && activeModels.length === 0) { setNotice("Selecciona al menos 1 modelo (máx. 3)."); return; }
    setNotice(null);
    setPrompt("");
    const userMsg: Msg = { id: uid(), role: "user", prompt: text, mode, ts: Date.now() };
    setMessages(m => [...m, userMsg]);
    setBusy(true);
    try {
      const token = (await getAccessTokenSilently()) as string;
      if (mode === "individual") {
        const data = await apiFetch("/api/chat", token, { method: "POST", body: JSON.stringify({ prompt: text, model: primary }) });
        const result: ChatResult = { provider: data.provider, model: data.model, status: data.status, latencyMs: data.latencyMs, outputText: data.outputText, errorMessage: data.errorMessage, usedFallback: data.usedFallback, attempts: data.attempts };
        setMessages(m => [...m, { id: uid(), role: "assistant", mode, ts: Date.now(), results: [result] }]);
      } else {
        const data = await apiFetch("/api/compare", token, { method: "POST", body: JSON.stringify({ prompt: text, models: selected.slice(0,3) }) });
        setMessages(m => [...m, { id: uid(), role: "assistant", mode, ts: Date.now(), results: data.results || [] }]);
      }
      // refresh history quietly
      apiFetch("/api/history?limit=10", token).then(h => h?.items && setHistory(h.items)).catch(() => {});
    } catch (e: any) {
      setMessages(m => [...m, { id: uid(), role: "assistant", mode, ts: Date.now(), results: [{ provider: "sistema", model: "error", status: "error", latencyMs: 0, errorMessage: e?.message || "Error al consultar el backend" }] }]);
    } finally { setBusy(false); }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); send(); }
  }

  function clearChat() { setMessages([]); setNotice(null); }

  if (isLoading) return <Shell theme={theme}><Center><Loader2 className="animate-spin" color="var(--accent)" /> <span style={{color:"var(--muted)"}}>Cargando...</span></Center></Shell>;
  if (authError) return <Shell theme={theme}><Center><div className="card" style={{maxWidth:520}}><h2 style={{margin:0}}>Error de autenticación</h2><p style={{color:"var(--muted)"}}>{authError.message}</p><button className="btn-primary" onClick={() => loginWithRedirect()}>Reintentar</button></div></Center></Shell>;

  if (!isAuthenticated) {
    return (
      <Shell theme={theme}>
        <div style={{display:"grid", placeItems:"center", minHeight:"100vh", padding:24}}>
          <div style={{width:"100%", maxWidth:460, background:"var(--panel)", border:"1px solid var(--border)", borderRadius:16, padding:28}}>
            <div style={{display:"flex", alignItems:"center", gap:10, marginBottom:18}}>
              <div style={{width:36,height:36,borderRadius:10,display:"grid",placeItems:"center",background:"var(--accent-soft)",border:"1px solid rgba(16,185,129,.25)"}}>
                <Sparkles size={18} color="var(--accent)" />
              </div>
              <div>
                <div style={{fontWeight:700, letterSpacing:"-0.02em"}}>AI Router Compare</div>
                <div className="mono" style={{fontSize:11, color:"var(--muted)"}}>workspace v1.0</div>
              </div>
            </div>
            <h1 style={{margin:"0 0 8px", fontSize:28, lineHeight:1.15, letterSpacing:"-0.03em"}}>Compara modelos de IA en un solo lugar.</h1>
            <p style={{margin:"0 0 20px", color:"var(--muted)", lineHeight:1.6}}>Chat individual con fallback automático o comparación en paralelo de hasta 3 modelos gratuitos.</p>
            <button className="btn-primary" style={{width:"100%", justifyContent:"center"}} onClick={() => loginWithRedirect()}>
              Iniciar sesión con Auth0 <ChevronRight size={16} />
            </button>
            <div style={{marginTop:14, display:"flex", justifyContent:"space-between", alignItems:"center"}}>
              <span style={{fontSize:12, color:"var(--muted)"}}>Acceso seguro · historial por usuario</span>
              <button className="btn-ghost" onClick={()=>setTheme(t=>t==="dark"?"light":"dark")} title="Cambiar tema">{theme==="dark"?<Sun size={15}/>:<Moon size={15}/>}</button>
            </div>
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell theme={theme}>
      <div style={{display:"flex", height:"100vh", overflow:"hidden"}}>
        {/* Sidebar */}
        <aside style={{width: sidebarOpen?260:0, transition:"width .18s ease", overflow:"hidden", borderRight: sidebarOpen?"1px solid var(--border)":"none", background:"var(--bg-soft)", flexShrink:0, height:"100vh", position:"sticky", top:0}}>
          <div style={{width:260, height:"100%", display:"flex", flexDirection:"column", padding:14}}>
            <div style={{display:"flex", alignItems:"center", gap:10, padding:"6px 6px 14px"}}>
              <div style={{width:30,height:30,borderRadius:9,display:"grid",placeItems:"center",background:"var(--accent-soft)",border:"1px solid rgba(16,185,129,.25)"}}><Sparkles size={15} color="var(--accent)"/></div>
              <div style={{lineHeight:1.1}}>
                <div style={{fontWeight:650, fontSize:14}}>AI Router Compare</div>
                <div className="mono" style={{fontSize:10,color:"var(--muted)"}}>v1.0</div>
              </div>
            </div>
            <button className="btn-secondary" style={{width:"100%", justifyContent:"center", marginBottom:14}} onClick={clearChat}><Plus size={15}/> Nueva comparación</button>
            <div className="mono" style={{fontSize:10, color:"var(--muted)", padding:"6px 8px", letterSpacing:".06em"}}>HISTORIAL</div>
            <div style={{flex:1, overflow:"auto", display:"flex", flexDirection:"column", gap:4}}>
              {history.length === 0 && <div style={{padding:"10px 8px", fontSize:13, color:"var(--muted)"}}>Aún no hay conversaciones guardadas.</div>}
              {history.map(h => (
                <button key={h.id} className="history-item" onClick={() => {
                  setPrompt(h.prompt); setMode(h.mode);
                  setMessages([{id:uid(), role:"user", prompt:h.prompt, mode:h.mode, ts:new Date(h.created_at).getTime()}, {id:uid(), role:"assistant", mode:h.mode, ts:new Date(h.created_at).getTime(), results:h.responses}]);
                }}>
                  <div style={{fontSize:13, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis"}}>{h.prompt}</div>
                  <div className="mono" style={{fontSize:10, color:"var(--muted)", marginTop:3}}>{h.mode === "compare" ? "comparación" : "individual"} · {new Date(h.created_at).toLocaleDateString("es-PE")}</div>
                </button>
              ))}
            </div>
            <div style={{borderTop:"1px solid var(--border)", paddingTop:12, marginTop:10, display:"flex", alignItems:"center", gap:10}}>
              <div style={{width:30,height:30,borderRadius:999,background:"var(--accent-soft)", border:"1px solid rgba(16,185,129,.25)", display:"grid", placeItems:"center", fontSize:12, fontWeight:700, color:"var(--accent)"}}>
                {(user?.name || user?.email || "U").slice(0,1).toUpperCase()}
              </div>
              <div style={{flex:1, minWidth:0}}>
                <div style={{fontSize:13, fontWeight:500, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis"}}>{user?.name || user?.email || "Usuario"}</div>
                <div style={{fontSize:11, color:"var(--muted)"}}>Auth0</div>
              </div>
              <button className="btn-ghost" title="Cerrar sesión" onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}><LogOut size={15}/></button>
            </div>
          </div>
        </aside>

        {/* Main */}
        <div style={{flex:1, minWidth:0, display:"flex", flexDirection:"column", height:"100vh", overflow:"auto"}}>
          <header style={{padding:"14px 18px", borderBottom:"1px solid var(--border)", display:"flex", alignItems:"center", gap:12, position:"sticky", top:0, background:"color-mix(in srgb, var(--bg) 88%, transparent)", backdropFilter:"blur(10px)", zIndex:5}}>
            <button className="btn-ghost" onClick={()=>setSidebarOpen(v=>!v)}><Menu size={16}/></button>
            <div style={{display:"flex", background:"var(--panel)", border:"1px solid var(--border)", borderRadius:10, padding:3, gap:2}}>
              {(["individual","compare"] as Mode[]).map(m => (
                <button key={m} onClick={()=>setMode(m)} style={{padding:"7px 12px", borderRadius:8, border:"none", cursor:"pointer", fontSize:13, fontWeight:500, background: mode===m?"var(--panel-2)":"transparent", color: mode===m?"var(--text)":"var(--muted)", boxShadow: mode===m?"inset 0 0 0 1px var(--border)":"none"}}>
                  {m==="individual"?"Chat individual":"Modo comparación"}
                </button>
              ))}
            </div>
            <div style={{flex:1}} />
            <div className="mono" style={{fontSize:12, color:"var(--muted)"}}>
              {mode==="compare" ? `${activeModels.length}/3 modelos activos` : "1 modelo + fallback"}
            </div>
            <button className="btn-ghost" onClick={()=>setTheme(t=>t==="dark"?"light":"dark")} title="Tema">{theme==="dark"?<Sun size={15}/>:<Moon size={15}/>}</button>
            <button className="btn-ghost" onClick={clearChat} title="Limpiar chat"><Trash2 size={15}/></button>
          </header>

          {/* Model selector */}
          <div style={{padding:"12px 18px", borderBottom:"1px solid var(--border)", display:"flex", gap:8, flexWrap:"wrap", alignItems:"center"}}>
            <span className="mono" style={{fontSize:11, color:"var(--muted)", marginRight:4}}>MODELOS</span>
            {mode === "individual" ? (
              <select value={primary} onChange={e=>setPrimary(e.target.value)} style={{background:"var(--panel)", color:"var(--text)", border:"1px solid var(--border)", borderRadius:8, padding:"8px 10px", fontSize:13}}>
                {models.map(m => <option key={m.key} value={m.key}>{m.label}</option>)}
              </select>
            ) : (
              models.map(m => {
                const active = selected.includes(m.key);
                return (
                  <button key={m.key} onClick={()=>toggleModel(m.key)} className="chip" style={{borderColor: active?"rgba(16,185,129,.5)":"var(--border)", background: active?"var(--accent-soft)":"var(--panel)", color: active?"var(--text)":"var(--muted)"}}>
                    <span style={{width:7,height:7,borderRadius:999,background: active?"var(--accent)":"#52525b", display:"inline-block"}} />
                    <span className="mono" style={{fontSize:12}}>{m.label}</span>
                  </button>
                );
              })
            )}
            {mode==="compare" && <span style={{fontSize:12, color:"var(--muted)", marginLeft:"auto"}}>Elige hasta 3 para comparar</span>}
          </div>

          {notice && <div style={{margin:"12px 18px 0", padding:"10px 12px", border:"1px solid #7c2d12", background:"rgba(127,29,18,.12)", color:"#fdba74", borderRadius:10, fontSize:13}}>{notice}</div>}

          {/* Content */}
          <main style={{flex:1, overflow:"auto", padding:"20px 18px 140px"}}>
            <div style={{maxWidth:1280, margin:"0 auto"}}>
              {messages.length === 0 && (
                <div style={{padding:"60px 10px", textAlign:"center", color:"var(--muted)"}}>
                  <div style={{fontSize:28, fontWeight:650, color:"var(--text)", letterSpacing:"-0.03em", marginBottom:8}}>¿Qué quieres probar hoy?</div>
                  <div>Escribe un prompt y compara respuestas entre modelos gratuitos.</div>
                </div>
              )}

              {messages.map((msg) => (
                msg.role === "user" ? (
                  <div key={msg.id} style={{margin:"18px 0 14px"}}>
                    <div className="mono" style={{fontSize:10, color:"var(--muted)", marginBottom:8, letterSpacing:".06em"}}>PROMPT</div>
                    <div style={{fontSize:20, lineHeight:1.45, letterSpacing:"-0.02em", maxWidth:980}}>{msg.prompt}</div>
                  </div>
                ) : (
                  <div key={msg.id} style={{display:"grid", gridTemplateColumns: `repeat(${Math.max(1, Math.min(3, msg.results?.length || 1))}, minmax(0,1fr))`, gap:12, margin:"0 0 26px"}}>
                    {(msg.results || []).map((r, idx) => {
                      const k = `${msg.id}-${idx}`;
                      const isExpanded = expanded === k;
                      const modelLabel = models.find(m => m.provider===r.provider && m.model===r.model)?.label || `${r.provider} · ${r.model}`;
                      return (
                        <div key={k} style={{background:"var(--panel)", border:`1px solid ${msg.bestKey===k?"rgba(16,185,129,.55)":"var(--border)"}`, borderRadius:14, minWidth:0, display:"flex", flexDirection:"column", ...(isExpanded?{position:"fixed", inset:24, zIndex:40, boxShadow:"0 20px 80px rgba(0,0,0,.45)"}:{})}}>
                          <div style={{padding:"12px 14px", borderBottom:"1px solid var(--border)", display:"flex", alignItems:"center", gap:10}}>
                            <span style={{width:8,height:8,borderRadius:999, background:providerDot(r.provider)}} />
                            <span className="mono" style={{fontSize:12, fontWeight:500, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis"}}>{modelLabel}</span>
                            <span style={{marginLeft:"auto"}} />
                            <StatusBadge status={r.status} />
                            <span className="mono" style={{fontSize:11, color:"var(--muted)", display:"inline-flex", alignItems:"center", gap:4}}><Clock size={12}/>{fmtMs(r.latencyMs)}</span>
                            <IconBtn title="Copiar" onClick={() => navigator.clipboard.writeText(r.outputText || r.errorMessage || "")}><Copy size={14}/></IconBtn>
                            <IconBtn title={isExpanded?"Cerrar":"Expandir"} onClick={()=>setExpanded(isExpanded?null:k)}>{isExpanded?<Minimize2 size={14}/>:<Maximize2 size={14}/>}</IconBtn>
                          </div>
                          <div style={{padding:16, overflow:"auto", flex:1, minHeight:120}}>
                            {r.status === "ok" ? (
                              <div className="md"><ReactMarkdown>{r.outputText || ""}</ReactMarkdown></div>
                            ) : (
                              <div style={{color:"#fca5a5", fontSize:14, lineHeight:1.6, display:"flex", gap:8}}>
                                <AlertCircle size={16} style={{marginTop:2, flexShrink:0}}/>
                                <div>
                                  <div style={{fontWeight:600, marginBottom:4}}>No disponible / error</div>
                                  <div style={{color:"var(--muted)"}}>{r.errorMessage || "Error desconocido"}</div>
                                </div>
                              </div>
                            )}
                            {r.usedFallback && <div style={{marginTop:14, fontSize:12, color:"#86efac", background:"rgba(16,185,129,.08)", border:"1px solid rgba(16,185,129,.18)", padding:"8px 10px", borderRadius:8}}>Fallback automático: este modelo respondió porque el principal falló.</div>}
                          </div>
                          <div style={{padding:"10px 14px", borderTop:"1px solid var(--border)", display:"flex", justifyContent:"space-between", alignItems:"center"}}>
                            <button className="btn-ghost" style={{fontSize:12, color: msg.bestKey===k?"var(--accent)":"var(--muted)"}} onClick={() => setMessages(ms => ms.map(x => x.id===msg.id ? ({...x, bestKey: x.bestKey===k?undefined:k}) : x))}>
                              <Trophy size={13}/> {msg.bestKey===k?"Mejor respuesta":"Marcar como mejor"}
                            </button>
                            <span className="mono" style={{fontSize:10, color:"var(--muted)"}}>{r.provider}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              ))}
              {busy && <div style={{display:"flex", gap:10, alignItems:"center", color:"var(--muted)", padding:"8px 2px"}}><Loader2 size={16} className="animate-spin" color="var(--accent)"/> <span>Consultando modelos... (Render free puede tardar 2-3 min si estaba dormido)</span></div>}
              <div ref={bottomRef} />
            </div>
          </main>

          {/* Prompt dock */}
          <div style={{position:"sticky", bottom:0, padding:"0 18px 18px", background:"linear-gradient(to top, var(--bg) 60%, transparent)"}}>
            <div style={{maxWidth:980, margin:"0 auto", background:"var(--panel)", border:"1px solid var(--border-strong)", borderRadius:16, padding:10, boxShadow:"0 8px 30px rgba(0,0,0,.18)"}}>
              <textarea
                value={prompt}
                onChange={e=>setPrompt(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder={mode==="compare" ? "Escribe un prompt para comparar entre los modelos seleccionados..." : "Escribe un prompt... (si el modelo falla, se usará fallback automático)"}
                rows={2}
                style={{width:"100%", resize:"none", background:"transparent", border:"none", outline:"none", padding:"10px 10px 6px", lineHeight:1.6, fontSize:14}}
              />
              <div style={{display:"flex", alignItems:"center", justifyContent:"space-between", gap:10, padding:"4px 4px 2px"}}>
                <span style={{fontSize:12, color:"var(--muted)"}}>{mode==="compare"?`Comparará en ${activeModels.length || 0} modelo(s) en paralelo`:"Fallback automático activado"} · <span className="mono">Ctrl + Enter</span></span>
                <button className="btn-primary" onClick={send} disabled={!canSend} style={{opacity: canSend?1:.5}}>
                  {busy ? <Loader2 size={15} className="animate-spin"/> : <Send size={15}/>} Enviar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>{css}</style>
    </Shell>
  );
}

function Shell({children, theme}:{children:any; theme:string}) { return <div data-theme={theme} style={{minHeight:"100vh", background:"var(--bg)", color:"var(--text)"}}>{children}</div>; }
function Center({children}:{children:any}) { return <div style={{minHeight:"100vh", display:"grid", placeItems:"center", gap:10}}>{children}</div>; }
function StatusBadge({status}:{status:string}) {
  const ok = status === "ok";
  return <span className="mono" style={{fontSize:10, padding:"4px 8px", borderRadius:999, border:`1px solid ${ok?"rgba(16,185,129,.25)":"rgba(239,68,68,.25)"}`, color: ok?"#6ee7b7":"#fca5a5", background: ok?"rgba(16,185,129,.08)":"rgba(239,68,68,.08)", display:"inline-flex", alignItems:"center", gap:6}}>
    <span style={{width:5,height:5,borderRadius:999,background: ok?"#10B981":"#ef4444"}} />{ok?"Listo":"Error"}
  </span>;
}
function IconBtn({children,onClick,title}:{children:any;onClick?:()=>void;title?:string}) {
  return <button className="btn-ghost" title={title} onClick={onClick} style={{padding:6}}>{children}</button>;
}

const css = `
.btn-primary{background:var(--accent);color:#052e1f;border:none;padding:10px 14px;border-radius:10px;font-weight:600;font-size:13px;display:inline-flex;align-items:center;gap:8px;cursor:pointer}
.btn-primary:hover{filter:brightness(1.05)}
.btn-secondary{background:var(--panel);color:var(--text);border:1px solid var(--border);padding:10px 12px;border-radius:10px;font-weight:500;font-size:13px;display:inline-flex;align-items:center;gap:8px;cursor:pointer}
.btn-secondary:hover{border-color:var(--border-strong)}
.btn-ghost{background:transparent;color:var(--muted);border:1px solid transparent;padding:8px;border-radius:8px;display:inline-flex;align-items:center;gap:8px;cursor:pointer}
.btn-ghost:hover{background:var(--panel);color:var(--text);border-color:var(--border)}
.chip{display:inline-flex;align-items:center;gap:8px;padding:8px 10px;border-radius:999px;border:1px solid var(--border);cursor:pointer}
.history-item{text-align:left;padding:10px 8px;border-radius:10px;border:1px solid transparent;background:transparent;color:var(--text);cursor:pointer}
.history-item:hover{background:var(--panel);border-color:var(--border)}
.md{font-size:14px;line-height:1.75;color:var(--text)}
.md p{margin:0 0 10px}
.md ul,.md ol{margin:0 0 10px 18px;padding:0}
.md code{background:rgba(161,161,170,.12);padding:2px 5px;border-radius:6px;font-size:12px}
.md pre{background:#0b0b0d;border:1px solid var(--border);padding:12px;border-radius:10px;overflow:auto}
.md pre code{background:transparent;padding:0}
.md h1,.md h2,.md h3{margin:10px 0 8px;line-height:1.2;letter-spacing:-0.02em}
@keyframes spin{to{transform:rotate(360deg)}} .animate-spin{animation:spin 1s linear infinite}
@media (max-width: 1000px){ main [style*="grid-template-columns"]{grid-template-columns:1fr !important} }
`;







