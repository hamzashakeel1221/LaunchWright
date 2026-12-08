import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaTiDBCloud } from "@tidbcloud/prisma-adapter";
import { cleanDatabaseUrl, mysqlPoolConfig, tidbServerlessUrl } from "./db-url";
import { logger } from "./logger";

/**
 * On Cloudflare there are no raw TCP database connections, so when the database is
 * TiDB Cloud we talk to it over HTTPS with TiDB's serverless driver (TiDB pools the
 * connections on its side). Anywhere else (local MySQL/MariaDB, a VPS) Prisma connects
 * over TCP with the MariaDB driver adapter and a capped connection pool, see mysqlPoolConfig.
 */

const isWorkers = () => typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";

function createClient(): { client: PrismaClient; viaAdapter: boolean } {
  const value = cleanDatabaseUrl(process.env.DATABASE_URL);
  const tidb = tidbServerlessUrl(value);
  if (tidb) {
    return { client: new PrismaClient({ adapter: new PrismaTiDBCloud({ url: tidb }) }), viaAdapter: true };
  }
  if (isWorkers()) {
    let parsed: URL | null = null;
    try {
      parsed = new URL(value);
    } catch {
      parsed = null;
    }
    // Safe hint for the logs: never print the value itself.
    logger.error(
      { set: value.length > 0, parses: parsed !== null, protocol: parsed?.protocol ?? "-" },
      "DATABASE_URL is not a TiDB Cloud URL; Workers cannot open direct MySQL connections",
    );
  }
  const pool = mysqlPoolConfig(value);
  return {
    client: new PrismaClient({
      // Prisma 7 always connects through a driver adapter. With no usable URL, queries fail
      // with a clear connection error (public pages fall back to empty lists).
      adapter: new PrismaMariaDb(
        pool ?? { host: "127.0.0.1", port: 3306, user: "", password: "", database: "", connectionLimit: 1 },
      ),
      log: [
        { level: "warn", emit: "event" },
        { level: "error", emit: "event" },
      ],
    }),
    viaAdapter: false,
  };
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function getClient(): PrismaClient {
  if (globalForPrisma.prisma) return globalForPrisma.prisma;
  const { client, viaAdapter } = createClient();
  if (!viaAdapter) {
    const c = client as unknown as {
      $on(e: "warn" | "error", cb: (ev: { message: string; target: string }) => void): void;
    };
    c.$on("warn", (ev) => logger.warn({ target: ev.target }, ev.message));
    c.$on("error", (ev) => logger.error({ target: ev.target }, ev.message));
  }
  // Only reuse a working client; a misconfigured one is rebuilt on the next
  // request so a fixed DATABASE_URL takes effect without waiting.
  if (viaAdapter || !isWorkers()) globalForPrisma.prisma = client;
  return client;
}

// Created on first use, so the environment is ready by then.
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
