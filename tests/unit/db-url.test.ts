import { describe, expect, it } from "vitest";
import { cleanDatabaseUrl, tidbServerlessUrl, withPoolParams } from "@/lib/db-url";

describe("cleanDatabaseUrl", () => {
  it("strips pasted quotes and a DATABASE_URL= prefix", () => {
    expect(cleanDatabaseUrl(' DATABASE_URL="mysql://u:p@h/db" ')).toBe("mysql://u:p@h/db");
  });
});

describe("withPoolParams", () => {
  it("adds a connection pool cap and timeouts", () => {
    const u = new URL(withPoolParams("mysql://u:p@localhost:3306/app", "8"));
    expect(u.searchParams.get("connection_limit")).toBe("8");
    expect(u.searchParams.get("pool_timeout")).toBe("20");
    expect(u.searchParams.get("connect_timeout")).toBe("10");
  });

  it("defaults to 5 connections", () => {
    expect(new URL(withPoolParams("mysql://u:p@localhost/app", undefined)).searchParams.get("connection_limit")).toBe(
      "5",
    );
  });

  it("keeps values already in the URL", () => {
    const u = new URL(withPoolParams("mysql://u:p@localhost/app?connection_limit=2&sslaccept=strict", "8"));
    expect(u.searchParams.get("connection_limit")).toBe("2");
    expect(u.searchParams.get("sslaccept")).toBe("strict");
  });

  it("leaves non-MySQL or broken URLs alone", () => {
    expect(withPoolParams("not a url")).toBe("not a url");
    expect(withPoolParams("postgres://x@y/z")).toBe("postgres://x@y/z");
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
