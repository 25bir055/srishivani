import pg from 'pg';
import { readFileSync } from 'node:fs';
import { env } from './env.js';

let db;
export async function connectDb() {
  if (env.NODE_ENV === 'test') {
    const { PGlite } = await import('@electric-sql/pglite');
    db = new PGlite();
    await db.exec(readFileSync(new URL('../../schema.sql', import.meta.url), 'utf8'));
  } else {
    const url = new URL(env.DATABASE_URL);
    for (const k of [...url.searchParams.keys()]) if (k.startsWith('ssl')) url.searchParams.delete(k);

    const rejectUnauthorized = process.env.DB_SSL_REJECT_UNAUTHORIZED === 'true';

    db = new pg.Pool({
      connectionString: url.href,
      ssl: {
        rejectUnauthorized,
        ...(process.env.SUPABASE_CA_FILE ? { ca: readFileSync(process.env.SUPABASE_CA_FILE, 'utf8') } : {})
      },
      max: 5,
      connectionTimeoutMillis: 10000
    });
    db.on('error', e => console.error('Database pool error', e.code));
  }
  await query('SELECT id FROM silk.products LIMIT 1');
}
export async function query(sql, args = []) { return (await db.query(sql, args)).rows; }
export async function ready() { try { await query('SELECT 1'); return true; } catch { return false; } }
export async function disconnect() { if (db) await (db.end ? db.end() : db.close()); }
