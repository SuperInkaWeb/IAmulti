# Arquitectura (Etapa 1) — AI Router Compare

## 1) Flujo general
Usuario (browser) -> Frontend Vercel (React) -> Backend Render (Express API) -> Proveedores IA (Groq/Gemini/Cohere/OpenRouter)
                                                     |-> Neon PostgreSQL (historial)
Frontend -> Auth0 (login) -> JWT -> Backend valida JWT en `/api/*`

## 2) Modos
### Individual
- Usuario elige 1 modelo principal.
- Backend intenta principal; si falla (429/5xx/timeout/saturación), hace **fallback** al siguiente de la lista ordenada hasta obtener respuesta.
- Respuesta incluye: texto, modelo que respondió, latencia, si hubo fallback.

### Comparar (máx. 3)
- Usuario elige hasta 3 modelos (3 recomendados preseleccionados).
- Backend llama a los 3 **en paralelo** (`Promise.allSettled`).
- Si 1 falla, se devuelve error de ese modelo y los otros resultados igual.

## 3) Endpoints (backend)
- `GET /health` → estado (sin auth).
- `POST /api/chat` (auth)  
  body: `{ "prompt": "...", "model": "groq:llama-3.1-8b-instant" }`  
  resp: `{ mode:"individual", answer, provider, model, latencyMs, usedFallback, attempts[] }`
- `POST /api/compare` (auth)  
  body: `{ "prompt": "...", "models": ["groq:...", "gemini:...", "cohere:..."] }` (1-3)  
  resp: `{ mode:"compare", results:[{provider,model,status,latencyMs,outputText,errorMessage}] }`
- `GET /api/history?limit=20` (auth) → historial del usuario.

## 4) Fallback / manejo de errores
- Timeout por proveedor: 15s.
- Reintento solo por fallback (no bucles infinitos).
- Errores tratados como fallback/disponibles para UI: 401/403 key, 404 modelo, 429 rate limit, 5xx, timeout, red.
- Se registra en DB: status, error, latencia, `used_fallback`.
- Backend agrega contexto del sistema: "Fecha/hora actual: ..." para respuestas directas.

## 5) Base de datos (Neon/Postgres)
Tablas: `users`, `conversations`, `responses` (ver `db/001_init.sql`).
- Se guarda prompt, modo, proveedor/modelo, resultado/error, latencia.

## 6) Auth (Auth0)
- Frontend: Auth0 React SDK (login/logout, obtiene access token).
- Backend: valida JWT (issuer + audience) con middleware.
- Sin login no se consume `/api/*`.
- CORS solo permite `FRONTEND_URL` (Vercel/local).

## 7) Catálogo de modelos (configurable en código/env)
Máx. 6 en catálogo, 3 preseleccionados para comparar.
- Groq: `llama-3.1-8b-instant` (default rápido), `openai/gpt-oss-20b`, `llama-3.3-70b-versatile`
- Gemini: `gemini-2.0-flash` (confirmar ID activo)
- Cohere: `command-r-08-2024` (confirmar ID activo)
- OpenRouter (respaldo): `meta-llama/llama-3.3-70b-instruct:free` (confirmar)

> Los IDs se confirman en codificación con pruebas reales; si uno falla se ajusta config sin tocar lógica.

## 8) Variables de entorno
- Backend (`backend/.env`): API keys IA, DATABASE_URL, AUTH0_DOMAIN/AUDIENCE/ISSUER, FRONTEND_URL, PORT, timeouts/modelos.
- Frontend (`frontend/.env`): `VITE_API_URL`, `VITE_AUTH0_*` (solo públicos).
- Plantillas: `.env.example` (sin secretos). `.env` ignorado por git.

## 9) Despliegue / CI-CD
- GitHub `main` = estable. PR/feat branches.
- GitHub Actions: build/typecheck front+back.
- Render: autodeploy backend desde `main`.
- Vercel: autodeploy frontend desde `main`.
- Neon: DB productiva + migración `001_init.sql`.

## 10) UX (simple/bonita)
- Pantalla limpia: login -> workspace.
- Selector grande: Individual / Comparar.
- Comparar: 3 tarjetas/columnas con nombre modelo, latencia, estado, respuesta.
- Mensajes claros: “modelo saturado, usando fallback…” / “despertando servidor…”.
- Respuestas limitadas a ~1 hoja (max tokens).
