import type { NextConfig } from "next";
import { createRequire } from "node:module";
import path from "node:path";
import { withSentryConfig } from "@sentry/nextjs/config";

const fromRoot = createRequire(path.join(process.cwd(), "package.json"));

// True when OpenNext builds the Cloudflare Worker (open-next.config.ts runs `npm run build:worker`).
// The Worker gets a slimmer server bundle: see `webpack` below.
const isWorkerBuild = process.env.npm_lifecycle_event === "build:worker";

const isDev = process.env.NODE_ENV !== "production";
// Local production builds served over plain http (E2E tests) must not ask browsers to upgrade to
// https: Safari/WebKit applies that even to localhost and every script would fail to load.
const servedOverHttp = (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("http://");

// Content Security Policy. Next.js adds small inline scripts and styles to every page,
// so 'unsafe-inline' stays on for those; everything else may only load from this site.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' https://cloudflareinsights.com https://*.ingest.sentry.io https://*.ingest.us.sentry.io https://*.ingest.de.sentry.io${isDev ? " ws:" : ""}`,
  "media-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "manifest-src 'self'",
  ...(isDev || servedOverHttp ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  // Browsers always use HTTPS for this site and its subdomains, for two years.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-site" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig: NextConfig = {
  // Don't advertise the framework in an X-Powered-By header.
  poweredByHeader: false,
  // Prisma loads its engine at runtime, so keep it out of the bundle.
  serverExternalPackages: ["@prisma/client", ".prisma/client"],
  // Project images can be up to 4 MB.
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  webpack(config, { isServer, nextRuntime }) {
    if (isWorkerBuild && isServer && nextRuntime === "nodejs") {
      config.resolve.alias = {
        ...config.resolve.alias,
        // Sentry's Node SDK (OpenTelemetry, module hooks) can't run on Workers and was ~1/3 of the
        // server bundle. worker.mjs creates the Cloudflare Sentry client; server code only needs
        // the small fetch-based edge build to report errors through it.
        "@sentry/nextjs$": path.join(
          path.dirname(fromRoot.resolve("@sentry/nextjs/package.json")),
          "build/esm/edge/index.js",
        ),
        // The Node Sentry setup is for `next start`; on Workers it would replace worker.mjs's client.
        [path.join(process.cwd(), "sentry.server.config.ts")]: false,
        // Workers can't open MySQL TCP connections, so the MariaDB driver (~2 MB) is dead weight there.
        "@prisma/adapter-mariadb$": path.join(process.cwd(), "src/lib/no-mariadb.ts"),
      };
    }
    return config;
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Hero pictures rarely change, so let browsers keep them for a week.
      {
        source: "/hero/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
      // Keep the admin area out of search engines and browser caches.
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },
};

// Sentry wraps the build: it uploads source maps (only when SENTRY_AUTH_TOKEN is set) so stack
// traces show the original TypeScript. Browser error reports go straight to Sentry's ingest
// servers, which the CSP connect-src allows.
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  widenClientFileUpload: true,
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
  telemetry: false,
});
