# AI Router Compare — Avance de proyecto (Scrum / Kanban)

**Proyecto:** Comparador y enrutador de modelos de IA (Etapa 1)  
**Repo:** https://github.com/DaniellaPR/ai-router-compare.git  
**Carpeta local:** `C:\Users\pdani\Documents\superinka\semana_1\comparativa_modelos`  
**Stack jefe:** Frontend Vercel · Backend Render · DB Neon (PostgreSQL) · Auth Auth0 · GitHub CI/CD  
**Fecha inicio:** 2026-12-14  
**Meta inmediata:** MVP desplegado mañana (modo Individual + Comparación 3 IAs + login + historial)

---

## 1) Objetivo
Construir una web simple y rápida donde un usuario (con login) pueda:
- **Modo Individual:** enviar un prompt a un modelo principal; si falla/se satura, el sistema hace **fallback automático** a otro modelo disponible.
- **Modo Comparación:** enviar 1 prompt y comparar hasta **3 modelos en paralelo** (respuesta lado a lado, tiempo, estado/error).
- Guardar historial en base de datos.

---

## 2) Entregables

| # | Entregable | Estado | Fecha objetivo | Evidencia |
|---|---|---:|---:|---|
| E0 | Subir investigación de modelos al Drive y compartir enlace | Pendiente | Hoy | Link Drive |
| E1 | Confirmar stack + cuentas + API keys + modelos free activos | Pendiente | Hoy | `.env.example`, lista modelos |
| E2 | Arquitectura (endpoints, DB, flujo fallback, diagrama simple) | Pendiente | Hoy/Mañana | `docs/arquitectura.md` |
| E3 | Backend Node.js+Express+TS (chat/compare/fallback/DB/Auth) | Pendiente | Mañana | `/backend` |
| E4 | Frontend React+TS (login, selector modo, 3 columnas) | Pendiente | Mañana | `/frontend` |
| E5 | Despliegue Vercel + Render + Neon + Auth0 | Pendiente | Mañana | URL pública |
| E6 | CI/CD GitHub (build/lint/typecheck + autodeploy) | Pendiente | Mañana | GitHub Actions |
| E7 | Documentación (README, deploy, manual técnico/usuario, env) | Pendiente | Mañana | `/docs`, README |
| E8 | Etapa 2: integrar pruebas de modelos open-weight en la nube | Backlog | Después | Por definir |

---

## 3) Definición del producto (acordado)

- La persona puede elegir: **Individual** o **Comparar**.
- **Comparar = máximo 3 modelos** al mismo tiempo (para que sea claro y rápido).
- Se tendrá un **catálogo pequeño de modelos disponibles** (ej. 5-6 configurados en backend). El usuario podrá elegir:
  - **Individual:** 1 modelo principal (y el backend aplica fallback automático si falla).
  - **Comparar:** hasta 3 modelos (con 3 recomendados preseleccionados por velocidad).
- **Fallback (Individual):** sí, rota por una lista ordenada hasta que uno responda (o se agoten). Ej.: `Gemini -> Groq -> Cohere`.
- **Comparación:** si un modelo falla por demanda, se muestra su error pero **los otros 2 resultados se mantienen**.
- **Velocidad:** priorizar modelos rápidos (Groq/Gemini Flash/Cohere Command), timeout corto por modelo (12–15s), llamadas en paralelo en Comparar, respuestas con límite de tokens razonable.
- **Mejora UX:** backend inyectará fecha/hora actual en el prompt del sistema para que no responda “no tengo fecha en tiempo real”.
- **UI:** directa, simple y más bonita que el ejemplo (diseño limpio, estados claros, badges de modelo/latencia/fallback).

---

## 4) Kanban (tablero)

### To Do (Pendiente)
- [ ] Subir investigación al Drive y compartir enlace
- [ ] Crear estructura del repo (`frontend/`, `backend/`, `docs/`)
- [ ] Configurar `.gitignore` y `.env.example` (front/back)
- [ ] Confirmar 3+ modelos free activos (Groq/Gemini/Cohere)
- [ ] Crear cuentas y obtener API keys (sin subirlas a git)
- [ ] Diseñar arquitectura y esquema DB
- [ ] Implementar backend (endpoints, fallback, compare paralelo)
- [ ] Implementar frontend (login, individual, comparar 3 columnas)
- [ ] Configurar Auth0 (callbacks local/prod)
- [ ] Configurar Neon + migración SQL
- [ ] Desplegar backend en Render
- [ ] Desplegar frontend en Vercel
- [ ] Configurar CI/CD GitHub Actions
- [ ] Pruebas end-to-end y documentación final

### Doing (En curso)
- [ ] Plan de implementación definido (este documento)

### Done (Hecho)
- [x] Repositorio GitHub creado: `DaniellaPR/ai-router-compare`
- [x] Stack definido por jefe (Vercel/Render/Neon/Auth0)
- [x] Investigación de modelos open-weight consolidada (matriz/fichas)

---

## 5) Backlog Scrum (historias / tareas)

### Sprint 0 — Hoy (preparación)
| ID | Tipo | Tarea | Prioridad | Estado |
|---|---|---|---:|---:|
| S0-1 | Tarea | Subir doc investigación a Drive y compartir enlace | Alta | Pendiente |
| S0-2 | Tarea | Clonar repo y crear estructura base | Alta | Pendiente |
| S0-3 | Tarea | Crear `.gitignore` y `.env.example` | Alta | Pendiente |
| S0-4 | Tarea | Crear cuentas: Groq, Google AI Studio, Cohere, Auth0, Neon, Render, Vercel | Alta | Pendiente |
| S0-5 | Tarea | Obtener API keys y confirmar model IDs activos | Alta | Pendiente |
| S0-6 | Decisión | Definir catálogo de modelos y orden de fallback | Alta | Pendiente |

### Sprint 1 — Mañana (MVP)
| ID | Tipo | Tarea | Prioridad | Estado |
|---|---|---|---:|---:|
| S1-1 | Dev | Backend: endpoint `/api/chat` (individual + fallback) | Alta | Pendiente |
| S1-2 | Dev | Backend: endpoint `/api/compare` (3 modelos en paralelo) | Alta | Pendiente |
| S1-3 | Dev | Backend: Auth middleware (JWT Auth0) | Alta | Pendiente |
| S1-4 | Dev | Backend: conexión Neon + guardar historial/métricas | Alta | Pendiente |
| S1-5 | UI | Frontend: login Auth0 + ruta protegida | Alta | Pendiente |
| S1-6 | UI | Frontend: selector Individual/Comparar + prompt | Alta | Pendiente |
| S1-7 | UI | Frontend: vista 3 columnas con estado/latencia/error | Alta | Pendiente |
| S1-8 | UI | Frontend: historial y diseño visual limpio | Media | Pendiente |
| S1-9 | DevOps | Deploy Render + Vercel + variables de entorno | Alta | Pendiente |
| S1-10 | DevOps | GitHub Actions (build/typecheck) | Media | Pendiente |
| S1-11 | QA | Pruebas: login, fallback, saturación, paralelo, CORS | Alta | Pendiente |
| S1-12 | Docs | README + deploy + manual técnico/usuario + env.example | Alta | Pendiente |

---

## 6) Reglas de seguridad (obligatorias)
- No subir `.env` ni API keys al repo (nunca).
- `.gitignore` debe ignorar `.env`, `.env.*` y permitir solo `.env.example`.
- API keys de IA solo en backend/variables de entorno de Render.
- Frontend solo usa variables públicas (`VITE_`) y nunca secretos de proveedores.
- Si una key se expone por error: **rotarla inmediatamente**.

---

## 7) Registro de avances (log)

| Fecha | Avance | Bloqueo | Siguiente paso |
|---|---|---|---|
| 2026-12-14 | Plan aprobado a nivel general, repo creado, carpeta de trabajo definida | Faltan API keys/model IDs activos | Fase 1: elegir modelos free y crear claves |
