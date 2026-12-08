import { prisma } from "@/lib/db";
import { logger } from "@/lib/logger";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/**
 * Health check for uptime monitors (UptimeRobot / Better Stack).
 * 200 = site and database are up, 503 = the database is not answering.
 * Point the monitor at https://<your-domain>/api/health with a keyword check for "ok".
 */
export async function GET(req: Request) {
  const { success } = await rateLimit("api", `health:${clientIp(req.headers)}`);
  if (!success) return Response.json({ status: "rate_limited" }, { status: 429, headers: { "Retry-After": "60" } });

  const started = Date.now();
  let db: "ok" | "down" = "ok";
  try {
    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      new Promise((_, reject) => setTimeout(() => reject(new Error("database timeout")), 5000)),
    ]);
  } catch (err) {
    db = "down";
    logger.error({ err }, "health check: database unreachable");
  }
  const body = {
    status: db === "ok" ? "ok" : "degraded",
    db,
    latencyMs: Date.now() - started,
    time: new Date().toISOString(),
  };
  return Response.json(body, { status: db === "ok" ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
