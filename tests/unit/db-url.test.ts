import { describe, expect, it } from "vitest";
import { cleanDatabaseUrl, isTidbHost, tidbServerlessUrl, mysqlPoolConfig } from "@/lib/db-url";

describe("cleanDatabaseUrl", () => {
  it("strips pasted quotes and a DATABASE_URL= prefix", () => {
    expect(cleanDatabaseUrl(' DATABASE_URL="mysql://u:p@h/db" ')).toBe("mysql://u:p@h/db");
  });
});

describe("mysqlPoolConfig", () => {
  it("parses the URL and caps the pool", () => {
    expect(mysqlPoolConfig("mysql://us%40r:p%3Ass@db.example.com:3307/app", "8")).toEqual({
      host: "db.example.com",
      port: 3307,
      user: "us@r",
      password: "p:ss",
      database: "app",
      connectionLimit: 8,
      acquireTimeout: 20_000,
      connectTimeout: 10_000,
      allowPublicKeyRetrieval: true,
    });
  });

  it("defaults to port 3306 and 5 connections", () => {
    const c = mysqlPoolConfig("mysql://u:p@localhost/app", undefined);
    expect(c?.port).toBe(3306);
    expect(c?.connectionLimit).toBe(5);
  });

  it("prefers connection_limit from the URL", () => {
    expect(mysqlPoolConfig("mysql://u:p@localhost/app?connection_limit=2", "8")?.connectionLimit).toBe(2);
  });

  it("turns on TLS when the URL asks for it", () => {
    const c = mysqlPoolConfig("mysql://u:p@host:4000/app?sslaccept=strict");
    expect(c?.ssl).toBe(true);
    expect(c?.allowPublicKeyRetrieval).toBeUndefined();
  });

  it("returns null for non-MySQL or broken URLs", () => {
    expect(mysqlPoolConfig("not a url")).toBeNull();
    expect(mysqlPoolConfig("postgres://x@y/z")).toBeNull();
  });
});

describe("tidbServerlessUrl", () => {
  it("returns null for non-TiDB hosts", () => {
    expect(tidbServerlessUrl("mysql://u:p@localhost/app")).toBeNull();
  });

  it("swaps a system database for 'test' and drops params", () => {
    expect(tidbServerlessUrl("mysql://u:p@gateway01.us-east-1.prod.aws.tidbcloud.com:4000/sys?sslaccept=strict")).toBe(
      "mysql://u:p@gateway01.us-east-1.prod.aws.tidbcloud.com/test",
    );
  });

  it("keeps a real database name", () => {
    expect(tidbServerlessUrl("mysql://u:p@x.tidbcloud.com:4000/webdoorstep")).toBe(
      "mysql://u:p@x.tidbcloud.com/webdoorstep",
    );
  });
});

describe("isTidbHost", () => {
  it("matches tidbcloud.com and its subdomains only", () => {
    expect(isTidbHost("gateway01.us-east-1.prod.aws.tidbcloud.com")).toBe(true);
    expect(isTidbHost("tidbcloud.com")).toBe(true);
    expect(isTidbHost("eviltidbcloud.com")).toBe(false);
    expect(isTidbHost("tidbcloud.com.evil.net")).toBe(false);
  });

  it("does not use the serverless driver for look-alike hosts", () => {
    expect(tidbServerlessUrl("mysql://u:p@eviltidbcloud.com/app")).toBeNull();
  });
});
