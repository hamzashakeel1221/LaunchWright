// Sentry in the browser. Only active when NEXT_PUBLIC_SENTRY_DSN is set at build time.
import * as Sentry from "@sentry/nextjs";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn,
  enabled: Boolean(dsn),
  environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
  // 10% of page loads get performance traces; all errors are always sent.
  tracesSampleRate: 0.1,
  // Leave visitor IPs, cookies and form bodies out of error reports.
  dataCollection: { userInfo: false, cookies: false, httpBodies: [] },
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
