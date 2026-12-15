# AI Router Compare

App web para consultar y comparar modelos de IA gratuitos (modo Individual con fallback + modo Comparación de hasta 3 modelos).

## Stack
- Frontend: React + Vite + TypeScript (Vercel)
- Backend: Node.js + Express + TypeScript (Render)
- DB: PostgreSQL (Neon)
- Auth: Auth0
- CI/CD: GitHub (main + GitHub Actions)

## Estructura
```text
/frontend   # UI web
/backend    # API REST
/db         # migraciones SQL
/docs       # arquitectura, despliegue, manuales
```

## Seguridad (importante)
- No subir `.env` ni API keys.
- Usar `backend/.env.example` y `frontend/.env.example` como plantilla.
- Las API keys de IA van solo en backend (Render / `.env` local).

## Estado
En desarrollo (Etapa 1). Ver `PLAN_SCRUM_KANBAN.md`.
