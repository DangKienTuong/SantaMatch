// Docker-only replacement for server/db.ts (the Dockerfile copies it over that
// file inside the image). Same exports, but it uses node-postgres over TCP:
// the Neon driver in server/db.ts only speaks WebSocket, which a plain
// Postgres container does not accept.
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle({ client: pool, schema });
