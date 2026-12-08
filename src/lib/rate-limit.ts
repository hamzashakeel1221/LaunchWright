/**
 * Rate limiting for forms and the admin login.
 *
 * With UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN set, limits are shared
 * across every Cloudflare location and worker instance (Upstash Redis over HTTPS).
 * Without them, a per-instance in-memory limiter is used, which is fine for local
 * development and tests but easy to get around in production.
 */
import { Ratelimit, type Duration } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { logger } from "./logger";

export type LimitResult = { success: boolean; remaining: number; reset: number };

type Rule = { limit: number; window: Duration };

/** Named limits used across the site. */
export const RULES = {
  contact: { limit: 5, window: "10 m" },
  review: { limit: 3, window: "10 m" },
  login: { limit: 5, window: "15 m" },
  api: { limit: 60, window: "1 m" },
} as const satisfies Record<string, Rule>;

export type RuleName = keyof typeof RULES;

function durationMs(d: Duration): number {
  const m = /^(\d+)\s*(ms|s|m|h|d)$/.exec(d);
  if (!m) throw new Error(`Bad duration: ${d}`);
  const n = Number(m[1]);
  const unit = { ms: 1, s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[m[2] as "ms" | "s" | "m" | "h" | "d"];
  return n * unit;
}

/** Sliding-window limiter kept in memory. Exported for tests. */
export function createMemoryLimiter(rule: Rule, now: () => number = Date.now) {
  const hits = new Map<string, number[]>();
  const windowMs = durationMs(rule.window);
  return {
    async limit(key: string): Promise<LimitResult> {
      const t = now();
      const recent = (hits.get(key) ?? []).filter((x) => t - x < windowMs);
      const success = recent.length < rule.limit;
      if (success) recent.push(t);
      hits.set(key, recent);
      if (hits.size > 10_000) hits.delete(hits.keys().next().value as string);
      return { success, remaining: Math.max(0, rule.limit - recent.length), reset: (recent[0] ?? t) + windowMs };
    },
    async reset(key: string) {
      hits.delete(key);
    },
  };
}

type Limiter = { limit(key: string): Promise<LimitResult>; reset(key: string): Promise<void> };
const limiters = new Map<RuleName, Limiter>();

function redisFromEnv(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  return url && token ? new Redis({ url, token }) : null;
}

function getLimiter(name: RuleName): Limiter {
  const cached = limiters.get(name);
  if (cached) return cached;
  const rule = RULES[name];
  const redis = redisFromEnv();
  let limiter: Limiter;
  if (redis) {
    const rl = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(rule.limit, rule.window),
      prefix: `webdoorstep:rl:${name}`,
      analytics: false,
    });
    limiter = {
      limit: (key) => rl.limit(key),
      reset: (key) => rl.resetUsedTokens(key),
    };
  } else {
    limiter = createMemoryLimiter(rule);
  }
  limiters.set(name, limiter);
  return limiter;
}

/**
 * Counts one hit for `key` under the named rule. If Upstash is unreachable the
 * request is allowed (fail open) so an outage never locks visitors out.
 */
export async function rateLimit(name: RuleName, key: string): Promise<LimitResult> {
  try {
    return await getLimiter(name).limit(key);
  } catch (err) {
    logger.error({ err, rule: name }, "rate limiter unavailable");
    return { success: true, remaining: 0, reset: Date.now() };
  }
}

export async function resetRateLimit(name: RuleName, key: string) {
  try {
    await getLimiter(name).reset(key);
  } catch (err) {
    logger.warn({ err, rule: name }, "rate limiter reset failed");
  }
}

/** The visitor's IP. Cloudflare sets cf-connecting-ip itself, so it cannot be faked like x-forwarded-for. */
export function clientIp(h: Headers): string {
  return (h.get("cf-connecting-ip") ?? h.get("x-real-ip") ?? h.get("x-forwarded-for") ?? "unknown")
    .split(",")[0]!
    .trim();
}
