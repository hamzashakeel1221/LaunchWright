import { test as base, expect } from "@playwright/test";

/**
 * Each test gets its own fake visitor IP so the per-IP rate limits on the forms
 * don't leak between tests running in parallel.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    const ip = `10.${rand()}.${rand()}.${rand()}`;
    await page.setExtraHTTPHeaders({ "x-real-ip": ip });
    await use(page);
  },
});

function rand() {
  return Math.floor(Math.random() * 250) + 1;
}

export { expect };

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@example.com";
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "ci-admin-password-123";
