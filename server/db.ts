import path from "path";
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// An idle connection can drop, for example when the database restarts. The pool
// replaces it, so log the error instead of letting it crash the server.
pool.on("error", (err) => {
  console.error("Database pool error:", err);
});

export const db = drizzle({ client: pool, schema });

// Errors that mean the database cannot be reached (yet), as opposed to a
// problem with a migration itself.
const CONNECTION_ERROR_CODES = [
  "ECONNREFUSED",
  "ECONNRESET",
  "ENOTFOUND",
  "EAI_AGAIN",
  "ETIMEDOUT",
  "57P03", // PostgreSQL: the database system is starting up
];

// Create or update the tables from the SQL files in ./migrations. The database
// may still be starting when the server starts, so wait for it for a while.
export async function migrateDatabase() {
  const migrationsFolder = path.resolve(process.cwd(), "migrations");
  const maxAttempts = 10;

  for (let attempt = 1; ; attempt++) {
    try {
      await migrate(db, { migrationsFolder });
      return;
    } catch (err: any) {
      const canRetry = CONNECTION_ERROR_CODES.includes(err?.code);
      if (!canRetry || attempt >= maxAttempts) throw err;

      console.log(
        `Database not reachable yet (${err.code}), attempt ${attempt} of ${maxAttempts}. Retrying in 3 seconds.`,
      );
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
}
