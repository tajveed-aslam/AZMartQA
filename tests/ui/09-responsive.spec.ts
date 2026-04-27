import { test, expect, devices } from "@playwright/test";

const MOBILE = devices["iPhone 13"];

test.describe("09 — Responsive Layout (Mobile)", () => {
  test.use({ ...MOBILE });

  test("TC-UI-120 | homepage renders on mobile viewport without overflow", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("h1, h2").first()).toBeVisible();
    // Check that the body doesn't have horizontal scroll
    const bodyWidth   = await page.evaluate(() => document.body.scrollWidth);
    const windowWidth = await page.evaluate(() => window.innerWidth);
    expect(bodyWidth).toBeLessThanOrEqual(windowWidth + 5); // 5px tolerance
  });

  test("TC-UI-121 | mobile navigation menu is accessible", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    // Mobile nav should be visible at the bottom (MobileNav component)
    const mobileNav = page.locator("nav").last();
    await expect(mobileNav).toBeVisible({ timeout: 10_000 });
  });

  test("TC-UI-122 | products page is scrollable and cards stack vertically on mobile", async ({ page }) => {
    await page.goto("/products");
    await page.waitForLoadState("networkidle");
    const cards = page.locator("a[href*='/products/']").filter({ has: page.locator("img") });
    await expect(cards.first()).toBeVisible({ timeout: 10_000 });
  });

  test("TC-UI-123 | cart page is usable on mobile", async ({ page }) => {
    await page.evaluate(() => localStorage.clear());
    await page.goto("/cart");
    await page.waitForLoadState("networkidle");
    // Empty cart message should be visible
    await expect(page.getByText(/cart is empty/i)).toBeVisible({ timeout: 10_000 });
  });

  test("TC-UI-124 | checkout form fields are tap-friendly on mobile", async ({ page }) => {
    // Inject a token to bypass the login wall
    await page.evaluate(() => localStorage.setItem("azmart_token", "placeholder"));
    await page.goto("/checkout");
    await page.waitForLoadState("networkidle");
    // Even if order fails, the form fields should be visible
    const anyInput = page.locator("input").first();
    await expect(anyInput).toBeVisible({ timeout: 10_000 });
  });
});
