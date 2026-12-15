# Documentación del Proyecto — AI Router Compare

## 1. Información general
- **Proyecto:** AI Router Compare (comparador/enrutador de modelos de IA)
- **Tipo:** MVP web (Etapa 1)
- **Repositorio:** https://github.com/DaniellaPR/ai-router-compare.git
- **Carpeta local:** `C:\Users\pdani\Documents\superinka\semana_1\comparativa_modelos`
- **Fecha de ejecución:** 14–15/12/2026
- **Responsable:** Paula (desarrollo) con guía del jefe (requerimientos/stack)

## 2. Objetivo
Construir una aplicación web en la nube (stack gratuito) que permita:
- **Modo Individual:** enviar un prompt a un modelo principal y, si falla/se satura, aplicar **fallback automático** a otro modelo disponible.
- **Modo Comparación:** enviar un mismo prompt y consultar hasta **3 modelos en paralelo**, mostrando respuestas lado a lado (estado, latencia, error/respuesta).
- **Login** con Auth0.
- **Historial** persistido en PostgreSQL (Neon).
- Base para Etapa 2: integrar pruebas de modelos open-weight en la nube.

## 3. Alcance implementado (MVP)
### Incluye
- Login/logout con Auth0 (SPA + JWT validado en backend).
- Selector de modo: **Individual / Comparar**.
- Comparación de **máximo 3 modelos** simultáneos (selección por chips).
- Fallback automático en modo Individual (rotación por lista ordenada ante 429/5xx/timeout/modelo no disponible).
- Consulta paralela en modo Comparar (`Promise.allSettled`): si uno falla, los otros se muestran.
- Historial por usuario (conversación + respuestas + latencia + error/fallback).
- UI simple, responsive, dark/light, con estados claros (Listo/Error/latencia).
- Inyección de fecha/hora actual en el prompt del sistema (evita respuestas tipo “no tengo fecha en tiempo real”).
- Configuración segura de secretos (`.env` ignorados, `.env.example` versionados).
- CI en GitHub Actions (build backend/frontend).

### Pendiente (despliegue productivo)
- `git push` al repositorio remoto (si aún no se ejecutó).
- Deploy backend en Render y frontend en Vercel.
- Agregar URL de Vercel en Auth0 (Callback/Logout/Web Origins) y en `FRONTEND_URL` de Render.
- Prueba end-to-end en producción.

## 4. Metodología
Se usó un enfoque **Scrum/Kanban híbrido** (ligero, orientado a entrega rápida):

- **Scrum (planificación por entregables):**
  - **Sprint 0 (preparación, hoy):** cuentas, keys, arquitectura, estructura, base técnica.
  - **Sprint 1 (MVP, mañana):** backend/frontend, integración, pruebas, despliegue y documentación.
  - Artefactos: backlog y entregables en `PLAN_SCRUM_KANBAN.md`.
- **Kanban (ejecución visual):**
  - Columnas: *To Do / Doing / Done*.
  - Control de avance por tareas pequeñas y movibles.
- **Desarrollo incremental por fases:**
  1. Planificación
  2. Tecnologías + API keys + validación de modelos
  3. Arquitectura
  4. Desarrollo/codificación
  5. Pruebas locales
  6. CI/CD y documentación
  7. Despliegue (pendiente de ejecución en plataformas)

## 5. Orden de ejecución (qué se hizo y cómo)

| Orden | Fase | Qué se hizo | Cómo / evidencia |
|---:|---|---|---|
| 1 | Levantamiento de requerimiento | Se definió el producto: comparador tipo workspace con modo Individual (fallback) y Comparar (3 IAs en paralelo), stack gratuito del jefe. | Requerimiento de reunión + prompt de diseño UI. |
| 2 | Investigación previa | Se consolidó investigación de modelos (fichas/matriz) para usarla después en la plataforma. | Entregables previos (matriz/fichas). |
| 3 | Planificación | Se creó plan de implementación y tablero Scrum/Kanban. | `PLAN_SCRUM_KANBAN.md`. |
| 4 | Estructura de proyecto | Se inicializó estructura local y repo Git. | Carpetas `frontend/`, `backend/`, `docs/`, `db/`, `.gitignore`, `README.md`. |
| 5 | Seguridad base | Se configuró `.gitignore` para bloquear `.env` y secretos; se crearon `.env.example`. | `.gitignore`, `backend/.env.example`, `frontend/.env.example`. |
| 6 | Cuentas y API keys | Se crearon/obtuvieron keys de Groq, Gemini, Cohere, OpenRouter (Auth0/Neon también). | Keys cargadas solo en `backend/.env` local (no en repo). |
| 7 | Validación real de modelos | Se ejecutó smoke test contra proveedores con las keys para confirmar modelos activos. | `backend/src/scripts/smoke-models.ts` y `smoke-models2.ts`. |
| 8 | Selección de catálogo | Se definió catálogo configurable (6) y preselección de 3 para comparar + orden de fallback. | `backend/src/config/models.ts`. |
| 9 | Arquitectura | Se definieron endpoints, flujo de fallback/comparación, auth y esquema DB. | `docs/arquitectura.md`, `db/001_init.sql`. |
| 10 | Base de datos | Se conectó Neon y se ejecutó migración SQL. | `backend/src/scripts/migrate.ts` + Neon (tabla users/conversations/responses). |
| 11 | Backend MVP | Se implementó API Express+TS: health, models, chat (fallback), compare (paralelo), history; JWT Auth0; guardado en DB. | `backend/src/*`. |
| 12 | Frontend MVP | Se implementó UI React+Vite+TS+Tailwind+Auth0: login, selector modo, selección de modelos (máx 3), grid de resultados, latencia/errores/fallback, historial. | `frontend/src/*`. |
| 13 | Integración local | Se configuraron `.env` local, Auth0 (SPA + API RS256), CORS y conexión front-back. | `.env` locales (no versionados), Auth0 dashboard. |
| 14 | Pruebas y ajustes | Se corrigieron incidencias: CSS `@import`, `.env` frontend no cargado (reinicio Vite), Audience/Auth0 API, sidebar estático. | Commits y fixes locales; build frontend OK. |
| 15 | CI/CD y docs | Se agregó workflow CI (build front/back) y guía de despliegue. | `.github/workflows/ci.yml`, `docs/deploy.md`. |
| 16 | Control de versiones | Se generaron commits locales listos para push. | `git log` local (commits feat/fix/docs). |

## 6. Arquitectura técnica
### Flujo
- Usuario → Frontend (Vercel/localhost) → Auth0 (login) → JWT.
- Frontend → Backend (Render/localhost) `/api/*` con Bearer token.
- Backend valida JWT (Auth0) → llama proveedores IA → guarda resultado en Neon.
- Respuesta al frontend con estado, latencia, modelo usado y fallback.

### Endpoints
- `GET /health` (público)
- `GET /api/models` (auth)
- `POST /api/chat` (auth, individual + fallback)
- `POST /api/compare` (auth, paralelo, máx. 3)
- `GET /api/history?limit=20` (auth)

### Base de datos (Neon/PostgreSQL)
- `users` (auth0_sub, email, name)
- `conversations` (user_id, mode, prompt)
- `responses` (conversation_id, provider, model, status, latency_ms, output_text, error_message, used_fallback)

## 7. Catálogo de modelos (validado por smoke test)
> Los IDs se confirmaron con pruebas reales usando las keys disponibles. Pueden cambiar por disponibilidad del proveedor.

| Estado | Provider | Model ID | Uso |
|---|---|---|---|
| OK | Groq | `openai/gpt-oss-120b` | Default comparar / rápido |
| OK | Groq | `qwen/qwen3.8-27b` | Alternativa rápida |
| OK | Gemini | `gemini-3.5-flash-lite` | Default comparar |
| OK | Cohere | `command-r-08-2024` | Default comparar / respaldo |
| OK | Cohere | `command-r7b-12-2024` | Respaldo |
| Timeout/variable | Gemini | `gemini-3.8-flash` | Opcional (depende de disponibilidad) |

**Fallback (individual):** `groq/openai/gpt-oss-120b -> groq/qwen/qwen3.8-27b -> gemini/gemini-3.5-flash-lite -> cohere/command-r-08-2024 -> cohere/command-r7b-12-2024`.

## 8. Seguridad y buenas prácticas
- `.env` y secretos fuera de Git (`.gitignore`).
- API keys de IA solo en backend/variables de entorno del servidor.
- Frontend solo usa variables públicas `VITE_*`.
- JWT Auth0 validado en backend (`audience`, `issuer`, RS256).
- CORS restringido por `FRONTEND_URL`.
- Límite de prompt y timeout para controlar costo/latencia.
- `.env.example` para configuración segura sin exponer credenciales.

## 9. Pruebas realizadas
- **Smoke test de proveedores/modelos:** verificación de respuesta/latencia/error por modelo.
- **Prueba local funcional:** login Auth0, modo individual, modo comparación (3 modelos), historial, fallback.
- **Build frontend:** OK (`npm run build`).
- **Correcciones verificadas:** carga de `.env` frontend tras reinicio de Vite; Auth0 audience correcto; sidebar estático.

## 10. Entregables
- Código fuente: `frontend/`, `backend/`
- SQL: `db/001_init.sql`
- Documentación: `README.md`, `docs/arquitectura.md`, `docs/deploy.md`, `PLAN_SCRUM_KANBAN.md`, esta documentación.
- CI: `.github/workflows/ci.yml`
- Configuración segura: `.gitignore`, `backend/.env.example`, `frontend/.env.example`

## 11. Estado de entrega
- **MVP local:** completado y funcional.
- **Scrum/Kanban:** documentado en `PLAN_SCRUM_KANBAN.md`.
- **GitHub:** los cambios están **commiteados localmente**; se publican en GitHub al ejecutar `git push -u origin main`.
- **Producción:** pendiente de deploy en Render/Vercel y ajuste de URLs Auth0.

## 12. Comandos útiles
```powershell
# Backend
cd backend
npm install
npx tsx src/scripts/migrate.ts
npm run dev

# Frontend
cd frontend
npm install
npm run dev

# Publicar en GitHub (requiere login/autorización)
cd ..
git push -u origin main
```
