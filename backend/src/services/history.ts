import pg from "pg";
const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes("localhost") ? false : { rejectUnauthorized: false },
});

export async function ensureUser(auth: any) {
  const sub = auth?.payload?.sub;
  const email = auth?.payload?.email || null;
  const name = auth?.payload?.name || auth?.payload?.nickname || null;
  if (!sub) throw new Error("Token sin sub");
  const q = await pool.query(
    `INSERT INTO users (auth0_sub, email, name)
     VALUES ($1,$2,$3)
     ON CONFLICT (auth0_sub) DO UPDATE SET email=EXCLUDED.email, name=EXCLUDED.name
     RETURNING id`, [sub, email, name]
  );
  return q.rows[0].id as number;
}

export async function saveConversation(args: { auth: any; mode: "individual"|"compare"; prompt: string; results: any[] }) {
  const userId = await ensureUser(args.auth);
  const c = await pool.query(
    `INSERT INTO conversations (user_id, mode, prompt) VALUES ($1,$2,$3) RETURNING id`,
    [userId, args.mode, args.prompt]
  );
  const conversationId = c.rows[0].id;
  for (const r of args.results) {
    await pool.query(
      `INSERT INTO responses (conversation_id, provider, model, status, latency_ms, output_text, error_message, used_fallback)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [conversationId, r.provider, r.model, r.status, r.latencyMs ?? null, r.outputText ?? null, r.errorMessage ?? null, !!r.usedFallback]
    );
  }
  return conversationId;
}

export async function getHistory(auth: any, limit = 20) {
  const sub = auth?.payload?.sub;
  if (!sub) return [];
  const q = await pool.query(
    `SELECT c.id, c.mode, c.prompt, c.created_at,
            COALESCE(json_agg(json_build_object(
              'provider', r.provider, 'model', r.model, 'status', r.status,
              'latencyMs', r.latency_ms, 'outputText', r.output_text,
              'errorMessage', r.error_message, 'usedFallback', r.used_fallback
            ) ORDER BY r.id) FILTER (WHERE r.id IS NOT NULL), '[]') as responses
     FROM conversations c
     JOIN users u ON u.id = c.user_id
     LEFT JOIN responses r ON r.conversation_id = c.id
     WHERE u.auth0_sub = $1
     GROUP BY c.id
     ORDER BY c.created_at DESC
     LIMIT $2`, [sub, limit]
  );
  return q.rows;
}
