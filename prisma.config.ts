import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Load .env.local first (Next.js convention), fallback to .env
config({ path: ".env.local" });
config({ path: ".env" });

// For migrations, use DIRECT_URL (direct or session pooler port 5432).
// If DIRECT_URL is blocked, try replacing the port 5432 with 5432 on the pooler host.
// Or set MIGRATE_URL in .env.local to override.
const migrateUrl =
  process.env["MIGRATE_URL"] ??
  process.env["DIRECT_URL"] ??
  process.env["DATABASE_URL"];

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: migrateUrl,
  },
});
