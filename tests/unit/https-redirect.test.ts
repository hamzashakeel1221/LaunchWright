import { describe, expect, it, vi } from "vitest";
import { withHttpsRedirect } from "../../https-redirect.mjs";

const inner = { fetch: vi.fn(async () => new Response("page")) };
const handler = withHttpsRedirect(inner);

describe("withHttpsRedirect", () => {
  it("redirects http to https on the same host, keeping path and query", async () => {
    const res = await handler.fetch(new Request("http://webdoorstep.com/projects?x=1"), {}, {});
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("https://webdoorstep.com/projects?x=1");
  });

  it("passes https requests through", async () => {
    const res = await handler.fetch(new Request("https://webdoorstep.com/"), {}, {});
    expect(await res.text()).toBe("page");
  });

  it("leaves local and test hosts on http", async () => {
    for (const u of ["http://localhost:8787/", "http://127.0.0.1:3000/", "http://site.test/"]) {
      const res = await handler.fetch(new Request(u), {}, {});
      expect(res.status).toBe(200);
    }
  });
});
