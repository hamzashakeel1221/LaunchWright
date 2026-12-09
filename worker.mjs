// Cloudflare entry point: the generated OpenNext worker, wrapped with the http→https redirect,
// the edge cache and Sentry.
import * as Sentry from "@sentry/nextjs/cloudflare";
import openNext from "./.open-next/worker.js";
import { withEdgeCache } from "./edge-cache.mjs";
import { withHttpsRedirect } from "./https-redirect.mjs";

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

// Server errors go to Sentry when the SENTRY_DSN secret is set on the Worker; without it this does nothing.
export default Sentry.withSentry(
  (env) => ({
    dsn: env.SENTRY_DSN,
    enabled: Boolean(env.SENTRY_DSN),
    environment: env.SENTRY_ENVIRONMENT ?? "production",
    tracesSampleRate: 0.1,
    // Leave visitor IPs, cookies and form bodies out of error reports.
    dataCollection: { userInfo: false, cookies: false, httpBodies: [] },
  }),
  withHttpsRedirect(withEdgeCache(openNext)),
);
