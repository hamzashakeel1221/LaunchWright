/**
 * Stand-in for `@prisma/adapter-mariadb` in the Cloudflare Worker build (see next.config.ts).
 * Workers can't open raw MySQL TCP connections, so on Cloudflare the database must be TiDB Cloud,
 * reached over HTTPS. Any query through this adapter fails with a clear message instead.
 */
import type { SqlDriverAdapter, SqlDriverAdapterFactory } from "@prisma/driver-adapter-utils";

export class PrismaMariaDb implements SqlDriverAdapterFactory {
  readonly provider = "mysql";
  readonly adapterName = "no-mariadb";

  // Same constructor shape as the real adapter; the pool settings are ignored.
  constructor(...args: unknown[]) {
    void args;
  }

  connect(): Promise<SqlDriverAdapter> {
    return Promise.reject(
      new Error("DATABASE_URL must be a TiDB Cloud URL on Cloudflare Workers (direct MySQL is not available)."),
    );
  }
}
