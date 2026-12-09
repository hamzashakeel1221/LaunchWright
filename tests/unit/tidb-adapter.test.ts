import { describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { ColumnTypeEnum } from "@prisma/driver-adapter-utils";
import { PrismaTiDBCloud, fieldToColumnType, hexToBytes, mapArg, parseDatabaseError } from "@/lib/tidb-adapter";
import { DatabaseError } from "@tidbcloud/serverless";

type Field = { name: string; type: string; nullable: boolean };
type Answer = { types?: Field[]; rows?: (string | null)[][]; rowsAffected?: number; sLastInsertID?: string };

type Reply = Answer | { error: { code: string; message: string }; status?: number };

/**
 * A stand-in for TiDB Cloud's HTTPS endpoint: records each SQL statement and answers the
 * SELECT/INSERT ones with the next canned reply (BEGIN/COMMIT get an empty one), so the real
 * PrismaClient runs end to end through the adapter.
 */
function fakeTidb(answers: Reply[]) {
  const sql: string[] = [];
  const fetch = async (_url: string, init?: { body: string }) => {
    const query: string = JSON.parse(init!.body).query;
    sql.push(query);
    const isData = /^\s*(SELECT|INSERT|UPDATE|DELETE)/i.test(query);
    const next = (isData && answers.shift()) || { types: [], rows: [], rowsAffected: 0 };
    const headers = new Headers({ "TiDB-Session": "s1" });
    if ("error" in next) {
      return new Response(JSON.stringify(next.error), { status: next.status ?? 400, headers });
    }
    return new Response(JSON.stringify(next), { status: 200, headers });
  };
  const prisma = new PrismaClient({
    adapter: new PrismaTiDBCloud({ url: "mysql://u:p@gateway01.us-east-1.prod.aws.tidbcloud.com/test", fetch }),
  });
  return { prisma, sql };
}

describe("TiDB adapter with the real Prisma client", () => {
  it("reads rows, dates and blobs", async () => {
    const { prisma, sql } = fakeTidb([
      {
        types: [
          { name: "id", type: "INT", nullable: false },
          { name: "mimeType", type: "VARCHAR", nullable: false },
          { name: "data", type: "MEDIUMBLOB", nullable: false },
          { name: "createdAt", type: "DATETIME", nullable: false },
        ],
        rows: [["7", "image/png", "89504e47", "2026-12-08 10:11:12.345"]],
      },
    ]);
    const img = await prisma.image.findUnique({ where: { id: 7 } });
    expect(img?.id).toBe(7);
    expect(Array.from(img!.data)).toEqual([0x89, 0x50, 0x4e, 0x47]);
    expect(img?.createdAt.toISOString()).toBe("2026-12-08T10:11:12.345Z");
    expect(sql[0]).toMatch(/WHERE .*`id` = 7/);
  });

  it("escapes values and sends blobs as hex", async () => {
    const { prisma, sql } = fakeTidb([
      { types: [], rows: [], rowsAffected: 1, sLastInsertID: "42" },
      {
        types: [
          { name: "id", type: "INT", nullable: false },
          { name: "mimeType", type: "VARCHAR", nullable: false },
          { name: "createdAt", type: "DATETIME", nullable: false },
        ],
        rows: [["42", "x'); DROP TABLE Image; --", "2026-12-08 00:00:00"]],
      },
    ]);
    const created = await prisma.image.create({
      data: { mimeType: "x'); DROP TABLE Image; --", data: new Uint8Array([1, 2, 255]) },
      select: { id: true, mimeType: true, createdAt: true },
    });
    expect(created.id).toBe(42);
    const insert = sql.find((q) => q.startsWith("INSERT"));
    expect(insert).toContain("'x\\'); DROP TABLE Image; --'");
    expect(insert).toContain("0x0102ff");
  });

  it("turns a duplicate key into Prisma's P2002", async () => {
    const { prisma } = fakeTidb([
      {
        error: {
          code: "1062",
          message: "Error 1062 (23000): Duplicate entry 'home' for key 'Project.Project_slug_key'",
        },
      },
    ]);
    await expect(
      prisma.contactMessage.create({ data: { name: "a", email: "a@b.co", message: "hi" }, select: { id: true } }),
    ).rejects.toMatchObject({ code: "P2002" });
  });

  it("commits interactive transactions on the same session", async () => {
    const { prisma, sql } = fakeTidb([
      { types: [{ name: "_count$_all", type: "BIGINT", nullable: false }], rows: [["3"]] },
    ]);
    await prisma.$transaction(async (tx) => {
      expect(await tx.review.count()).toBe(3);
    });
    expect(sql[0]).toBe("BEGIN");
    expect(sql.at(-1)).toBe("COMMIT");
  });

  it("rejects isolation levels TiDB doesn't have", async () => {
    const { prisma } = fakeTidb([]);
    await expect(prisma.$transaction(async () => {}, { isolationLevel: "Serializable" })).rejects.toThrow(
      /SERIALIZABLE/,
    );
  });
});

describe("helpers", () => {
  it("maps TiDB column types", () => {
    expect(fieldToColumnType("UNSIGNED INT")).toBe(ColumnTypeEnum.Int64);
    expect(fieldToColumnType("MEDIUMBLOB")).toBe(ColumnTypeEnum.Bytes);
    expect(() => fieldToColumnType("GEOMETRY")).toThrow();
  });

  it("decodes hex", () => {
    expect(Array.from(hexToBytes("00ff10"))).toEqual([0, 255, 16]);
  });

  it("formats dates with four-digit years", () => {
    expect(mapArg(new Date("0999-01-02T03:04:05Z"), { scalarType: "datetime", arity: "scalar" })).toBe(
      "0999-01-02 03:04:05",
    );
    expect(mapArg(new Date("2026-12-08T00:00:00Z"), { scalarType: "datetime", dbType: "DATE", arity: "scalar" })).toBe(
      "2026-12-08",
    );
  });

  it("refuses NaN instead of writing it into SQL", () => {
    expect(() => mapArg(Number.NaN, { scalarType: "float", arity: "scalar" })).toThrow();
  });

  it("reads the MySQL error code from TiDB's reply", () => {
    const e = new DatabaseError("x", 400, {
      code: "1146",
      message: "Error 1146 (42S02): Table 'test.X' doesn't exist",
    });
    expect(parseDatabaseError(e)).toEqual({ code: 1146, state: "42S02", message: "Table 'test.X' doesn't exist" });
  });
});
