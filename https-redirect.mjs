// Sends any plain-http visit to the https address with a permanent redirect.
// HSTS (next.config.ts) only takes effect after a browser's first https visit, and the HSTS
// preload list requires http to redirect to https on the same host first. Local and
// test hosts are left alone so `wrangler dev` and E2E runs over http keep working.

const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\]|.+\.localhost|.+\.test)$/i;

export function withHttpsRedirect(inner) {
  return {
    ...inner,
    async fetch(request, env, ctx) {
      const url = new URL(request.url);
      if (url.protocol === "http:" && !LOCAL.test(url.hostname)) {
        url.protocol = "https:";
        url.port = "";
        return new Response(null, {
          status: 301,
          headers: { location: url.toString(), "cache-control": "public, max-age=86400" },
        });
      }
      return inner.fetch(request, env, ctx);
    },
  };
}
