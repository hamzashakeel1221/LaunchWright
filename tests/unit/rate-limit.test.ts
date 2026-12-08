import { describe, expect, it } from "vitest";
import { clientIp, createMemoryLimiter, rateLimit } from "@/lib/rate-limit";

describe("createMemoryLimiter", () => {
  it("allows up to the limit, then blocks until the window passes", async () => {
    let now = 1_000_000;
    const limiter = createMemoryLimiter({ limit: 3, window: "1 m" }, () => now);
    for (let i = 0; i < 3; i++) expect((await limiter.limit("ip")).success).toBe(true);
    expect((await limiter.limit("ip")).success).toBe(false);

    now += 61_000;
    expect((await limiter.limit("ip")).success).toBe(true);
  });

  it("keeps keys separate", async () => {
    const limiter = createMemoryLimiter({ limit: 1, window: "1 m" });
    expect((await limiter.limit("a")).success).toBe(true);
    expect((await limiter.limit("b")).success).toBe(true);
    expect((await limiter.limit("a")).success).toBe(false);
  });

  it("reset clears a key", async () => {
    const limiter = createMemoryLimiter({ limit: 1, window: "1 m" });
    await limiter.limit("a");
    await limiter.reset("a");
    expect((await limiter.limit("a")).success).toBe(true);
  });
});

describe("rateLimit without Upstash configured", () => {
  it("falls back to memory and blocks the 6th contact form in 10 minutes", async () => {
    delete process.env.UPSTASH_REDIS_REST_URL;
    const key = `test-${Math.random()}`;
    const results = [];
    for (let i = 0; i < 6; i++) results.push((await rateLimit("contact", key)).success);
    expect(results).toEqual([true, true, true, true, true, false]);
  });
});

describe("clientIp", () => {
  it("prefers Cloudflare's header, which visitors cannot fake", () => {
    const h = new Headers({ "cf-connecting-ip": "1.1.1.1", "x-forwarded-for": "6.6.6.6" });
    expect(clientIp(h)).toBe("1.1.1.1");
  });

  it("uses the first x-forwarded-for entry", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "2.2.2.2, 10.0.0.1" }))).toBe("2.2.2.2");
  });

  it("returns 'unknown' without headers", () => {
    expect(clientIp(new Headers())).toBe("unknown");
  });
});
