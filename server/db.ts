import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// node-postgres works with any PostgreSQL server: Railway, Neon, or a local one.
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// An idle connection can drop, for example when the database restarts. The pool
// replaces it, so log the error instead of letting it crash the server.
pool.on("error", (err) => {
  console.error("Database pool error:", err);
});

export const db = drizzle({ client: pool, schema });
