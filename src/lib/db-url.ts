/** Pure helpers for the database connection string (no Prisma import, so tests can load them). */

/** Tolerate values pasted with quotes, spaces or a leading `DATABASE_URL=`. */
export function cleanDatabaseUrl(raw: string | undefined): string {
  let v = (raw ?? "").trim();
  v = v.replace(/^DATABASE_URL\s*=\s*/i, "").trim();
  v = v.replace(/^["'`]+|["'`]+$/g, "").trim();
  return v;
}

export type MysqlPoolConfig = {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  connectionLimit: number;
  acquireTimeout: number;
  connectTimeout: number;
  ssl?: boolean;
  allowPublicKeyRetrieval?: boolean;
};

/**
 * Connection pool settings for a direct MySQL connection (local, VPS or any host with TCP),
 * used with Prisma's MariaDB driver adapter.
 *
 * Capping the pool stops a traffic spike from opening more connections than MySQL allows
 * ("Too many connections"): extra queries wait in line for up to 20 seconds instead.
 * DATABASE_POOL_SIZE (or `connection_limit` in the URL) sets the cap; default 5, a safe size
 * for free MySQL plans that allow 25-50 connections in total.
 * TLS is used when the URL asks for it (`sslaccept`, `ssl`, `sslmode` or `ssl-mode`).
 */
export function mysqlPoolConfig(url: string, poolSize = process.env.DATABASE_POOL_SIZE): MysqlPoolConfig | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== "mysql:" && u.protocol !== "mariadb:") return null;
  const q = u.searchParams;
  const fromUrl = Number(q.get("connection_limit"));
  const fromEnv = Number(poolSize);
  const limit =
    Number.isInteger(fromUrl) && fromUrl > 0 ? fromUrl : Number.isInteger(fromEnv) && fromEnv > 0 ? fromEnv : 5;
  const sslParam = (q.get("sslaccept") ?? q.get("ssl") ?? q.get("sslmode") ?? q.get("ssl-mode") ?? "").toLowerCase();
  const ssl = sslParam !== "" && !["false", "0", "disabled", "disable"].includes(sslParam);
  return {
    host: u.hostname,
    port: Number(u.port) || 3306,
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: decodeURIComponent(u.pathname.replace(/^\//, "")),
    connectionLimit: limit,
    acquireTimeout: 20_000,
    connectTimeout: 10_000,
    ...(ssl ? { ssl: true } : { allowPublicKeyRetrieval: true }),
  };
}

const SYSTEM_DATABASES = new Set(["sys", "mysql", "information_schema", "performance_schema", "metrics_schema"]);

/**
 * TiDB's "Connect" dialog can default to a system database (e.g. "sys"), which never holds
 * app data; the site's tables live in "test". The serverless driver wants plain
 * mysql://user:pass@host/db. Returns null when the URL is not a TiDB Cloud one.
 */
export function tidbServerlessUrl(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (!isTidbHost(url.hostname)) return null;
  let dbName = decodeURIComponent(url.pathname.replace(/^\//, ""));
  if (!dbName || SYSTEM_DATABASES.has(dbName.toLowerCase())) dbName = "test";
  return `mysql://${url.username}:${url.password}@${url.hostname}/${encodeURIComponent(dbName)}`;
}

/** True only for tidbcloud.com itself or its subdomains (not e.g. "eviltidbcloud.com"). */
export function isTidbHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return h === "tidbcloud.com" || h.endsWith(".tidbcloud.com");
}
