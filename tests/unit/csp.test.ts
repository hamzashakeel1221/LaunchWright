import { describe, expect, it } from "vitest";
import { buildCsp, createNonce } from "@/lib/csp";
import { withEdgeCache, withFreshNonce } from "../../edge-cache.mjs";

describe("buildCsp", () => {
  it("allows scripts only by nonce or from listed origins, never inline", () => {
    const csp = buildCsp("abc123");
    const scriptSrc = csp.split("; ").find((d) => d.startsWith("script-src "))!;
    expect(scriptSrc).toContain("'nonce-abc123'");
    expect(scriptSrc).not.toContain("'unsafe-inline'");
    expect(csp).toContain("script-src-attr 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
  });

  it("creates a different 128-bit nonce each time", () => {
    const a = createNonce();
    const b = createNonce();
    expect(a).not.toBe(b);
    expect(atob(a)).toHaveLength(16);
  });
});

function page(nonce: string, body = `<script nonce="${nonce}">ok()</script><script>evil()</script>`) {
  return new Response(body, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "content-security-policy": `default-src 'self'; script-src 'self' 'nonce-${nonce}'`,
    },
  });
}

describe("withFreshNonce", () => {
  it("swaps the cached nonce in the header and the HTML for a fresh one", async () => {
    const out = await withFreshNonce(page("OLDnonce=="), "NEWnonce==");
    expect(out.headers.get("content-security-policy")).toBe("default-src 'self'; script-src 'self' 'nonce-NEWnonce=='");
    expect(await out.text()).toBe(`<script nonce="NEWnonce==">ok()</script><script>evil()</script>`);
  });

  it("leaves responses without a nonce alone", async () => {
    const res = new Response("{}", { headers: { "content-type": "application/json" } });
    expect(await withFreshNonce(res)).toBe(res);
  });
});

describe("edge cache", () => {
  it("serves each cached visit with its own nonce", async () => {
    const store = new Map<string, Response>();
    const cache = {
      match: async (req: Request) => store.get(req.url)?.clone(),
      put: async (req: Request, res: Response) => void store.set(req.url, res),
    };
    let renders = 0;
    const inner = { fetch: async () => (renders++, page("RENDERnonce")) };
    const waits: Promise<unknown>[] = [];
    const ctx = { waitUntil: (p: Promise<unknown>) => waits.push(p) };
    const worker = withEdgeCache(inner, () => cache);
    const visit = async () => {
      const res = await worker.fetch(new Request("https://example.com/services"), {}, ctx);
      await Promise.all(waits);
      return res;
    };

    const first = await visit();
    expect(first.headers.get("x-edge-cache")).toBe("MISS");
    const second = await visit();
    const third = await visit();
    expect(second.headers.get("x-edge-cache")).toBe("HIT");
    expect(renders).toBe(1);

    const nonceOf = (r: Response) => r.headers.get("content-security-policy")!.match(/'nonce-([^']+)'/)![1];
    const n2 = nonceOf(second);
    const n3 = nonceOf(third);
    expect(n2).not.toBe("RENDERnonce");
    expect(n2).not.toBe(n3);
    expect(await second.text()).toContain(`nonce="${n2}"`);
  });
});
