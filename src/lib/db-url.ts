/** Pure helpers for the database connection string (no Prisma import, so tests can load them). */

/** Tolerate values pasted with quotes, spaces or a leading `DATABASE_URL=`. */
export function cleanDatabaseUrl(raw: string | undefined): string {
  let v = (raw ?? "").trim();
  v = v.replace(/^DATABASE_URL\s*=\s*/i, "").trim();
  v = v.replace(/^["'`]+|["'`]+$/g, "").trim();
  return v;
}

/**
 * Connection pool settings for a direct MySQL connection (local, VPS or any host with TCP).
 *
 * Prisma keeps one pool per running server. Capping it stops a traffic spike from opening
 * more connections than MySQL allows ("Too many connections"): extra queries wait in line
 * for up to `pool_timeout` seconds instead. Values already in the URL win.
 *
 * DATABASE_POOL_SIZE sets the cap (default 5, a safe size for free MySQL plans that allow
 * 25-50 connections in total).
 */
export function withPoolParams(url: string, poolSize = process.env.DATABASE_POOL_SIZE): string {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return url;
  }
  if (u.protocol !== "mysql:") return url;
  const size = Number(poolSize);
  if (!u.searchParams.has("connection_limit"))
    u.searchParams.set("connection_limit", String(Number.isInteger(size) && size > 0 ? size : 5));
  if (!u.searchParams.has("pool_timeout")) u.searchParams.set("pool_timeout", "20");
  if (!u.searchParams.has("connect_timeout")) u.searchParams.set("connect_timeout", "10");
  return u.toString();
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
