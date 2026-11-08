import 'server-only';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';

const globalDb = globalThis as unknown as { openpagePool?: Pool };

export function getPool(): Pool {
  if (!process.env.DATABASE_URL) throw new Error('Banco do portal ainda não configurado.');
  return (globalDb.openpagePool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 3 }));
}

export function db() {
  const pool = getPool();
  return drizzle(pool, { schema });
}
