/**
 * Structured JSON logging with Pino for server code (server actions, route handlers).
 *
 * Logs go through console.log instead of Pino's default file-descriptor writer, so the
 * same code runs on Node (next dev / next start) and on Cloudflare Workers, where each
 * line shows up in Workers Logs (observability is enabled in wrangler.jsonc).
 *
 * Locally, pipe through pino-pretty for readable output:  npm run dev | npx pino-pretty
 */
import pino from "pino";

const level = process.env.LOG_LEVEL ?? (process.env.NODE_ENV === "test" ? "silent" : "info");

export const logger = pino(
  {
    level,
    base: { app: "webdoorstep", env: process.env.NODE_ENV },
    timestamp: pino.stdTimeFunctions.isoTime,
    formatters: { level: (label) => ({ level: label }) },
    // Never write secrets or personal data to the logs.
    redact: {
      paths: [
        "password",
        "*.password",
        "token",
        "*.token",
        "authorization",
        "*.authorization",
        "cookie",
        "*.cookie",
        "headers.cookie",
        "headers.authorization",
        "email",
        "*.email",
        "phone",
        "*.phone",
      ],
      censor: "[redacted]",
    },
    serializers: { err: pino.stdSerializers.err },
  },
  { write: (line: string) => console.log(line.trimEnd()) },
);

export type Logger = typeof logger;
