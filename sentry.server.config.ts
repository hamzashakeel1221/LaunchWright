// Sentry for `next dev` / `next start` (Node). On Cloudflare the client is created in worker.mjs instead.
import * as Sentry from "@sentry/nextjs";

const dsn = process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn,
  enabled: Boolean(dsn),
  environment: process.env.SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  // Leave visitor IPs, cookies and form bodies out of error reports.
  dataCollection: { userInfo: false, cookies: false, httpBodies: [] },
});
