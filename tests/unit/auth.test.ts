import { beforeAll, describe, expect, it } from "vitest";
import { hashPassword, safeEqual, verifyPassword } from "@/lib/password";
import { createSessionToken, verifySessionToken } from "@/lib/session";

describe("password hashing", () => {
  it("verifies the right password and rejects a wrong one", () => {
    const hash = hashPassword("correct horse battery");
    expect(hash).toMatch(/^scrypt:[0-9a-f]{32}:[0-9a-f]{128}$/);
    expect(verifyPassword("correct horse battery", hash)).toBe(true);
    expect(verifyPassword("wrong password", hash)).toBe(false);
  });

  it("uses a new salt every time", () => {
    expect(hashPassword("same")).not.toBe(hashPassword("same"));
  });

  it("rejects malformed or missing hashes", () => {
    expect(verifyPassword("x", undefined)).toBe(false);
    expect(verifyPassword("x", "bcrypt:abc:def")).toBe(false);
    expect(verifyPassword("x", "garbage")).toBe(false);
  });

  it("safeEqual compares exactly", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
  });
});

describe("admin session tokens", () => {
  beforeAll(() => {
    process.env.SESSION_SECRET = "unit-test-secret-that-is-long-enough-0123456789";
    process.env.DATABASE_URL = "mysql://u:p@localhost/test";
  });

  it("round-trips a valid token", async () => {
    const token = await createSessionToken("admin@example.com");
    const payload = await verifySessionToken(token);
    expect(payload?.sub).toBe("admin@example.com");
    expect(payload?.role).toBe("admin");
  });

  it("rejects tampered, empty and foreign tokens", async () => {
    const token = await createSessionToken("admin@example.com");
    expect(await verifySessionToken(token.slice(0, -2) + "xx")).toBeNull();
    expect(await verifySessionToken(undefined)).toBeNull();
    expect(await verifySessionToken("not.a.jwt")).toBeNull();
  });
});
