import { expect, test } from "./fixtures";

test.describe("contact form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/contact");
  });

  test("shows field errors when submitted empty", async ({ page }) => {
    await page.getByRole("button", { name: /send message/i }).click();
    await expect(page.getByText(/please fix the highlighted fields/i)).toBeVisible();
    await expect(page.getByText(/please enter your name/i)).toBeVisible();
  });

  test("rejects an invalid email", async ({ page }) => {
    await page.locator('[name="name"]').fill("Test Visitor");
    await page.locator('[name="email"]').fill("not-an-email");
    await page.locator('[name="message"]').fill("I need a website for my bakery in Texas.");
    await page.getByRole("button", { name: /send message/i }).click();
    await expect(page.getByText(/valid email/i)).toBeVisible();
  });

  test("sends a valid message", async ({ page }, testInfo) => {
    await page.locator('[name="name"]').fill(`E2E Visitor ${testInfo.project.name}`);
    await page.locator('[name="email"]').fill("visitor@example.com");
    await page
      .locator('[name="message"]')
      .fill(`E2E test message from ${testInfo.project.name}. Need a 5 page website.`);
    await page.getByRole("button", { name: /send message/i }).click();
    await expect(page.getByText(/message has been sent/i)).toBeVisible();
  });

  test("blocks a flood of messages from one visitor (rate limit)", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop only, one run is enough");
    let blocked = false;
    for (let i = 0; i < 7 && !blocked; i++) {
      await page.goto("/contact");
      await page.locator('[name="name"]').fill("Flood Tester");
      await page.locator('[name="email"]').fill("flood@example.com");
      await page.locator('[name="message"]').fill(`Rate limit test message number ${i + 1}.`);
      await page.getByRole("button", { name: /send message/i }).click();
      const tooMany = page.getByText(/too many messages/i);
      const sent = page.getByText(/message has been sent/i);
      await expect(tooMany.or(sent)).toBeVisible();
      blocked = await tooMany.isVisible();
    }
    expect(blocked).toBe(true);
  });
});
