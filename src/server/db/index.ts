import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export type Database = NodePgDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { merkPool?: Pool; merkDb?: Database };

function createDb(): Database {
  const pool =
    globalForDb.merkPool ??
    new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      // Neon requires TLS; "sslmode=require" in the URL is enough for pg.
    });
  if (process.env.NODE_ENV !== "production") globalForDb.merkPool = pool;
  return drizzle(pool, { schema });
}

/** Shared Drizzle client (reused across hot reloads in dev). */
export const db: Database = globalForDb.merkDb ?? createDb();
if (process.env.NODE_ENV !== "production") globalForDb.merkDb = db;

export { schema };
