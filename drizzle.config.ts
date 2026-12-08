import { defineConfig } from "drizzle-kit";

// Used by `npm run db:generate`, which turns changes in shared/schema.ts into
// a new SQL file in ./migrations. That command does not connect to a database,
// so DATABASE_URL is optional here. The server applies the migrations at start.
export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
