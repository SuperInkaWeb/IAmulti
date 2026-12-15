import "dotenv/config";
import fs from "fs";
import path from "path";
import pg from "pg";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sqlPath = path.resolve(__dirname, "../../../db/001_init.sql");
const sql = fs.readFileSync(sqlPath, "utf8");
const url = process.env.DATABASE_URL;
if (!url || url.includes("USER:PASSWORD")) {
  console.log("DATABASE_URL missing/placeholder. Set it in backend/.env");
  process.exit(1);
}
const pool = new pg.Pool({ connectionString: url, ssl: url.includes("localhost") ? false : { rejectUnauthorized: false } });
try {
  await pool.query(sql);
  console.log("Migration OK:", sqlPath);
} finally {
  await pool.end();
}
