/**
 * Prisma 7 driver adapter for TiDB Cloud's HTTPS serverless driver (`@tidbcloud/serverless`).
 *
 * Why it lives here: TiDB's own `@tidbcloud/prisma-adapter` stopped at 6.17 and is built against
 * Prisma 6's adapter interface. This port of it is typed against `@prisma/driver-adapter-utils`
 * pinned to the same version as `@prisma/client`, so a Prisma upgrade that changes the adapter
 * contract fails `npm run typecheck` instead of failing on the live site.
 *
 * Changes from TiDB's adapter (Apache-2.0, github.com/tidbcloud/prisma-adapter):
 * - database errors become Prisma errors (a duplicate slug is P2002, not an unknown crash);
 * - blobs are returned as Uint8Array and decoded natively, not through per-byte number arrays,
 *   which matters for the 4 MB project images on a Worker with a small CPU budget;
 * - savepoints (nested transactions) and the isolation levels TiDB supports are wired up;
 * - years before 1000 keep four digits, matching Prisma's own MySQL adapters.
 */
import { Connection, DatabaseError, type Config, type FullResult, type Tx } from "@tidbcloud/serverless";
import {
  ColumnTypeEnum,
  DriverAdapterError,
  type ArgType,
  type ColumnType,
  type ConnectionInfo,
  type IsolationLevel,
  type MappedError,
  type SqlDriverAdapter,
  type SqlDriverAdapterFactory,
  type SqlQuery,
  type SqlResultSet,
  type Transaction,
  type TransactionOptions,
} from "@prisma/driver-adapter-utils";

const ADAPTER_NAME = "launchwright-tidbcloud";
const DEFAULT_DATABASE = "test";

type Executor = Pick<Connection<Config>, "execute">;

/* ------------------------------------------------------------------ column types */

export function fieldToColumnType(field: string): ColumnType {
  switch (field) {
    case "TINYINT":
    case "UNSIGNED TINYINT":
    case "SMALLINT":
    case "UNSIGNED SMALLINT":
    case "MEDIUMINT":
    case "UNSIGNED MEDIUMINT":
    case "INT":
    case "YEAR":
    case "NULL":
      return ColumnTypeEnum.Int32;
    case "UNSIGNED INT":
    case "BIGINT":
    case "UNSIGNED BIGINT":
      return ColumnTypeEnum.Int64;
    case "FLOAT":
      return ColumnTypeEnum.Float;
    case "DOUBLE":
      return ColumnTypeEnum.Double;
    case "TIMESTAMP":
    case "DATETIME":
      return ColumnTypeEnum.DateTime;
    case "DATE":
      return ColumnTypeEnum.Date;
    case "TIME":
      return ColumnTypeEnum.Time;
    case "DECIMAL":
      return ColumnTypeEnum.Numeric;
    case "CHAR":
    case "TINYTEXT":
    case "TEXT":
    case "MEDIUMTEXT":
    case "LONGTEXT":
    case "VARCHAR":
      return ColumnTypeEnum.Text;
    case "JSON":
      return ColumnTypeEnum.Json;
    case "TINYBLOB":
    case "BLOB":
    case "MEDIUMBLOB":
    case "LONGBLOB":
    case "BINARY":
    case "VARBINARY":
    case "BIT":
      return ColumnTypeEnum.Bytes;
    case "SET":
      return ColumnTypeEnum.Set;
    case "ENUM":
      return ColumnTypeEnum.Enum;
    default:
      throw new DriverAdapterError({ kind: "UnsupportedNativeDataType", type: field });
  }
}

/* ------------------------------------------------------------------ values */

/** Hex text from the driver to bytes, using the fastest decoder the runtime has. */
export function hexToBytes(hex: string): Uint8Array {
  const native = (Uint8Array as unknown as { fromHex?: (s: string) => Uint8Array }).fromHex;
  if (native) return native(hex);
  if (typeof Buffer !== "undefined") {
    const b = Buffer.from(hex, "hex");
    return new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
  }
  const out = new Uint8Array(hex.length >> 1);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}

const decoders = {
  BINARY: hexToBytes,
  VARBINARY: hexToBytes,
  TINYBLOB: hexToBytes,
  BLOB: hexToBytes,
  MEDIUMBLOB: hexToBytes,
  LONGBLOB: hexToBytes,
  BIT: hexToBytes,
  // Prisma parses JSON itself; hand it the text the database sent.
  JSON: (v: string) => v,
};

const pad = (n: number, width = 2) => String(n).padStart(width, "0");
const fraction = (d: Date) => (d.getUTCMilliseconds() ? "." + pad(d.getUTCMilliseconds(), 3) : "");
const formatDate = (d: Date) => `${pad(d.getUTCFullYear(), 4)}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const formatTime = (d: Date) =>
  `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}${fraction(d)}`;

/** Converts one Prisma query argument into a value the serverless driver can escape. */
export function mapArg(arg: unknown, argType: ArgType): unknown {
  if (arg === null || arg === undefined) return null;
  if (Array.isArray(arg) && argType.arity === "list") return arg.map((a) => mapArg(a, { ...argType, arity: "scalar" }));
  if (typeof arg === "string" && argType.scalarType === "bigint") return BigInt(arg);
  if (typeof arg === "string" && argType.scalarType === "datetime") arg = new Date(arg);
  if (arg instanceof Date) {
    if (Number.isNaN(arg.getTime()))
      throw new DriverAdapterError({ kind: "InvalidInputValue", message: "Invalid date" });
    switch (argType.dbType) {
      case "TIME":
      case "TIME2":
        return formatTime(arg);
      case "DATE":
      case "NEWDATE":
        return formatDate(arg);
      default:
        return `${formatDate(arg)} ${formatTime(arg)}`;
    }
  }
  if (typeof arg === "string" && argType.scalarType === "bytes") return Uint8Array.from(Buffer.from(arg, "base64"));
  if (Array.isArray(arg) && argType.scalarType === "bytes") return Uint8Array.from(arg as number[]);
  if (ArrayBuffer.isView(arg)) return new Uint8Array(arg.buffer, arg.byteOffset, arg.byteLength);
  if (typeof arg === "number" && !Number.isFinite(arg)) {
    throw new DriverAdapterError({ kind: "InvalidInputValue", message: `Cannot store ${arg} in MySQL` });
  }
  return arg;
}

/* ------------------------------------------------------------------ errors */

type ParsedError = { code: number; message: string; state?: string };

/** TiDB answers e.g. `{"code":"1062","message":"Error 1062 (23000): Duplicate entry ..."}`. */
export function parseDatabaseError(error: unknown): ParsedError | null {
  if (!(error instanceof Error)) return null;
  const details = error instanceof DatabaseError ? error.details : null;
  const text = details?.message ?? error.message;
  const m = /Error (\d+) \(([0-9A-Z]{5})\):\s*([\s\S]*)$/.exec(text);
  const code = Number(details?.code ?? m?.[1]);
  if (!Number.isInteger(code) || code <= 0) return null;
  return { code, state: m?.[2], message: m ? m[3] : text };
}

const quoted = (message: string, n = 0) => [...message.matchAll(/'([^']*)'|`([^`]*)`/g)].map((x) => x[1] ?? x[2])[n];

export function mapMysqlError({ code, message, state }: ParsedError): MappedError {
  switch (code) {
    case 1062: {
      // "Duplicate entry 'x' for key 'Project.Project_slug_key'"
      const key = /for key '([^']+)'/.exec(message)?.[1];
      const parts = key?.split(".");
      return {
        kind: "UniqueConstraintViolation",
        constraint: parts ? { index: parts[parts.length - 1] } : undefined,
      };
    }
    case 1451:
    case 1452: {
      const field = /FOREIGN KEY \(`([^`]+)`\)/.exec(message)?.[1];
      return { kind: "ForeignKeyConstraintViolation", constraint: field ? { fields: [field] } : undefined };
    }
    case 1048:
    case 1364: {
      const field = quoted(message);
      return { kind: "NullConstraintViolation", constraint: field ? { fields: [field] } : undefined };
    }
    case 1264:
      return { kind: "ValueOutOfRange", cause: message };
    case 1406:
      return { kind: "LengthMismatch", column: /column '([^']+)'/.exec(message)?.[1] };
    case 1049:
      return { kind: "DatabaseDoesNotExist", db: quoted(message) };
    case 1044:
      return { kind: "DatabaseAccessDenied", db: quoted(message, 1) };
    case 1045:
      return { kind: "AuthenticationFailed", user: quoted(message) };
    case 1146:
      return { kind: "TableDoesNotExist", table: quoted(message)?.split(".").pop() };
    case 1054:
      return { kind: "ColumnNotFound", column: quoted(message) };
    case 1213:
    case 9007: // TiDB "Write conflict"
      return { kind: "TransactionWriteConflict" };
    case 1040:
    case 1203:
      return { kind: "TooManyConnections", cause: message };
    default:
      return { kind: "mysql", code, message, state: state ?? "HY000" };
  }
}

function rethrow(error: unknown): never {
  const parsed = parseDatabaseError(error);
  if (parsed) {
    throw new DriverAdapterError({
      originalCode: String(parsed.code),
      originalMessage: parsed.message,
      ...mapMysqlError(parsed),
    });
  }
  if (error instanceof DatabaseError && error.status >= 500) {
    throw new DriverAdapterError({ kind: "DatabaseNotReachable", host: undefined, port: undefined });
  }
  throw error;
}

/* ------------------------------------------------------------------ adapter */

class TiDBQueryable {
  readonly provider = "mysql" as const;
  readonly adapterName = ADAPTER_NAME;

  constructor(protected readonly client: Executor) {}

  async queryRaw(query: SqlQuery): Promise<SqlResultSet> {
    const result = await this.performIO(query);
    const types = result.types ?? {};
    const columnNames = Object.keys(types);
    const rows = (result.rows ?? []) as unknown[][];
    // The driver reports column types by name, so two columns with the same name would shift
    // every value after them. Prisma's own SQL always aliases columns uniquely; fail loudly if not.
    if (rows.length > 0 && rows[0].length !== columnNames.length) {
      throw new DriverAdapterError({
        kind: "InconsistentColumnData",
        cause: "Query returned duplicate column names; alias them in raw SQL",
      });
    }
    return {
      columnNames,
      columnTypes: columnNames.map((name) => fieldToColumnType(types[name])),
      rows,
      lastInsertId: result.lastInsertId ?? undefined,
    };
  }

  async executeRaw(query: SqlQuery): Promise<number> {
    return (await this.performIO(query)).rowsAffected ?? 0;
  }

  protected async performIO(query: SqlQuery): Promise<FullResult> {
    try {
      const args = query.args.map((arg, i) =>
        mapArg(arg, query.argTypes[i] ?? { scalarType: "unknown", arity: "scalar" }),
      );
      return (await this.client.execute(query.sql, args, {
        arrayMode: true,
        fullResult: true,
        decoders,
      })) as FullResult;
    } catch (e) {
      rethrow(e);
    }
  }
}

const SAVEPOINT_NAME = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;

class TiDBTransaction extends TiDBQueryable implements Transaction {
  readonly options: TransactionOptions = { usePhantomQuery: true };
  #done = false;
  #queue: Promise<unknown> = Promise.resolve();

  constructor(private readonly tx: Tx<Config>) {
    super(tx);
  }

  // A TiDB session runs one statement at a time; keep concurrent Prisma calls in order.
  protected override performIO(query: SqlQuery): Promise<FullResult> {
    const run = this.#queue.then(() => super.performIO(query));
    this.#queue = run.catch(() => undefined);
    return run;
  }

  async commit(): Promise<void> {
    if (this.#done) return;
    this.#done = true;
    await this.#queue;
    await this.tx.commit().catch(rethrow);
  }

  async rollback(): Promise<void> {
    if (this.#done) return;
    this.#done = true;
    await this.#queue;
    await this.tx.rollback().catch(rethrow);
  }

  async createSavepoint(name: string) {
    await this.executeRaw({ sql: `SAVEPOINT ${checkName(name)}`, args: [], argTypes: [] });
  }

  async rollbackToSavepoint(name: string) {
    await this.executeRaw({ sql: `ROLLBACK TO SAVEPOINT ${checkName(name)}`, args: [], argTypes: [] });
  }

  async releaseSavepoint(name: string) {
    await this.executeRaw({ sql: `RELEASE SAVEPOINT ${checkName(name)}`, args: [], argTypes: [] });
  }
}

function checkName(name: string): string {
  if (!SAVEPOINT_NAME.test(name)) throw new Error("Invalid savepoint name");
  return name;
}

const TIDB_ISOLATION_LEVELS = new Set<IsolationLevel>(["READ COMMITTED", "REPEATABLE READ"]);

class TiDBAdapter extends TiDBQueryable implements SqlDriverAdapter {
  constructor(private readonly connection: Connection<Config>) {
    super(connection);
  }

  executeScript(): Promise<void> {
    return Promise.reject(new Error("executeScript is not supported over TiDB's HTTPS driver; use `prisma migrate`"));
  }

  getConnectionInfo(): ConnectionInfo {
    return { schemaName: this.connection.getConfig().database || DEFAULT_DATABASE, supportsRelationJoins: true };
  }

  async startTransaction(isolationLevel?: IsolationLevel): Promise<Transaction> {
    if (isolationLevel && !TIDB_ISOLATION_LEVELS.has(isolationLevel)) {
      throw new DriverAdapterError({ kind: "InvalidIsolationLevel", level: isolationLevel });
    }
    const tx = await this.connection
      .begin(isolationLevel ? { isolation: isolationLevel as "READ COMMITTED" | "REPEATABLE READ" } : {})
      .catch(rethrow);
    return new TiDBTransaction(tx);
  }

  async dispose(): Promise<void> {}
}

/** Pass as `new PrismaClient({ adapter: new PrismaTiDBCloud({ url }) })`. */
export class PrismaTiDBCloud implements SqlDriverAdapterFactory {
  readonly provider = "mysql" as const;
  readonly adapterName = ADAPTER_NAME;

  constructor(private readonly config: Config) {}

  async connect(): Promise<SqlDriverAdapter> {
    return new TiDBAdapter(new Connection(this.config));
  }
}
