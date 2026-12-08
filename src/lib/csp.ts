// Content Security Policy, built fresh for every page request with its own nonce.
//
// Scripts: only scripts that carry this request's nonce, or that load from this site or
// Cloudflare Web Analytics, may run. There is no 'unsafe-inline', so a script tag slipped into
// a page (an XSS bug) is blocked. Next.js reads the nonce from the request's CSP header and puts
// it on its own scripts automatically.
//
// Styles keep 'unsafe-inline': React and Next.js write style="" attributes, which nonces can't
// cover. Injected styles can't run code, so this is the usual trade-off.
//
// 'strict-dynamic' is left out on purpose: it makes browsers ignore the host list, which would
// block the Web Analytics script that Cloudflare injects without a nonce.

const isDev = process.env.NODE_ENV !== "production";
// Local production builds served over plain http (E2E tests) must not ask browsers to upgrade to
// https: Safari/WebKit applies that even to localhost and every script would fail to load.
const servedOverHttp = (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("http://");

/** A random, unguessable nonce: 128 bits, base64. */
export function createNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes));
}

export function buildCsp(nonce: string): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' https://static.cloudflareinsights.com${isDev ? " 'unsafe-eval'" : ""}`,
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src 'self' https://cloudflareinsights.com https://*.ingest.sentry.io https://*.ingest.us.sentry.io https://*.ingest.de.sentry.io${isDev ? " ws:" : ""}`,
    "media-src 'self'",
    "worker-src 'self' blob:",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "manifest-src 'self'",
    ...(isDev || servedOverHttp ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

/** Policy for responses that are not pages (API routes, files): nothing may load or run. */
export const nonPageCsp = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
