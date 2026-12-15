# Guía de despliegue (Etapa 1)

## 1) Neon (DB)
1. Crear proyecto/branch en https://console.neon.tech
2. Copiar `DATABASE_URL`.
3. Ejecutar migración localmente (con `backend/.env` configurado):
   ```powershell
   cd backend
   npx tsx src/scripts/migrate.ts
   ```

## 2) Auth0
- API (Custom): Identifier/Audience = `https://ai-router-compare-api` (RS256).
- App SPA:
  - Allowed Callback URLs: `http://localhost:5173, https://TU-FRONT.vercel.app`
  - Allowed Logout URLs: `http://localhost:5173, https://TU-FRONT.vercel.app`
  - Allowed Web Origins: `http://localhost:5173, https://TU-FRONT.vercel.app`

## 3) Backend en Render
1. New > Web Service > conectar repo GitHub.
2. Root Directory: `backend`
3. Build Command: `npm install && npm run build`
4. Start Command: `npm start`
5. Variables de entorno (Render dashboard):
   - `PORT=3001` (Render también puede inyectar PORT)
   - `NODE_ENV=production`
   - `FRONTEND_URL=https://TU-FRONT.vercel.app`
   - `DATABASE_URL=...` (Neon)
   - `AUTH0_DOMAIN=dev-mjl1p6toxxe6swta.us.auth0.com`
   - `AUTH0_AUDIENCE=https://ai-router-compare-api`
   - `AUTH0_ISSUER_BASE_URL=https://dev-mjl1p6toxxe6swta.us.auth0.com/`
   - `GROQ_API_KEY=...`
   - `GEMINI_API_KEY=...`
   - `COHERE_API_KEY=...`
   - `OPENROUTER_API_KEY=...` (opcional)
   - `MAX_OUTPUT_TOKENS=700`
   - `REQUEST_TIMEOUT_MS=15000`
6. Deploy. Verificar `https://TU-BACK.onrender.com/health`.

> Render free puede tardar 2-3 min en despertar.

## 4) Frontend en Vercel
1. New Project > importar repo GitHub.
2. Root Directory: `frontend`
3. Framework: Vite (auto)
4. Build Command: `npm run build`
5. Output: `dist`
6. Variables de entorno:
   - `VITE_API_URL=https://TU-BACK.onrender.com`
   - `VITE_AUTH0_DOMAIN=dev-mjl1p6toxxe6swta.us.auth0.com`
   - `VITE_AUTH0_CLIENT_ID=J7Kqrsxu4TqJ19oJv6PJdTxecbC6GWXR`
   - `VITE_AUTH0_AUDIENCE=https://ai-router-compare-api`
   - `VITE_AUTH0_CALLBACK_URL=https://TU-FRONT.vercel.app`
7. Deploy.

## 5) Conexión final
- Actualizar `FRONTEND_URL` en Render con la URL real de Vercel.
- Actualizar URLs en Auth0 con la URL real de Vercel.
- Probar login, individual (fallback), comparar 3 modelos, historial.

## 6) CI/CD
- GitHub Actions (`.github/workflows/ci.yml`): build backend y frontend en push/PR a `main`.
- Vercel y Render: autodeploy desde `main` al conectar el repo.

## 7) Backup/restore DB (Neon)
- Backup:
  ```bash
  pg_dump "$DATABASE_URL" > backup.sql
  ```
- Restore:
  ```bash
  psql "$DATABASE_URL" < backup.sql
  ```
(Usar credenciales desde Neon dashboard; no guardar en git.)
