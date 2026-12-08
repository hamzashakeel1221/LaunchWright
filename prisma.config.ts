// Prisma CLI settings (Prisma 7). The app itself connects through a driver adapter in src/lib/db.ts.
import { defineConfig } from "prisma/config";
import { cleanDatabaseUrl } from "./src/lib/db-url";

// Prisma 7 no longer reads .env by itself; load it for local CLI use if present.
try {
  process.loadEnvFile();
} catch {
  // no .env file: variables come from the host (Cloudflare, GitHub Actions)
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Used by `prisma migrate` / `db push`. Not needed for `prisma generate`.
  datasource: { url: cleanDatabaseUrl(process.env.DATABASE_URL) },
});
