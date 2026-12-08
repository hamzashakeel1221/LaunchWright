import { ADMIN_EMAIL, ADMIN_PASSWORD, expect, test } from "./fixtures";

test.describe("admin area", () => {
  test("redirects visitors to the login page", async ({ page }) => {
    await page.goto("/admin/messages");
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test("rejects a wrong password", async ({ page }) => {
    await page.goto("/admin/login");
    await page.locator('[name="email"]').fill(ADMIN_EMAIL);
    await page.locator('[name="password"]').fill("definitely-wrong-password");
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page.getByText(/wrong email or password/i)).toBeVisible();
  });

  test("logs in and sees contact messages", async ({ page }) => {
    await page.goto("/admin/login");
    await page.locator('[name="email"]').fill(ADMIN_EMAIL);
    await page.locator('[name="password"]').fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/admin$/);

    const cookies = await page.context().cookies();
    const session = cookies.find((c) => c.name === "webdoorstep_admin");
    expect(session?.httpOnly).toBe(true);
    expect(session?.sameSite).toBe("Lax");

    const res = await page.goto("/admin/messages");
    expect(res?.status()).toBe(200);
    expect(res?.headers()["cache-control"]).toContain("no-store");
  });
});
