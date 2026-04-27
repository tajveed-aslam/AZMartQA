import { test, expect } from "@playwright/test";
import { HomePage } from "../../pages/HomePage";
import { CATEGORIES } from "../../fixtures/products";

test.describe("01 — Homepage", () => {
  test.beforeEach(async ({ page }) => {
    await page.context().clearCookies();
  });

  test("TC-UI-001 | hero section is visible on load", async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await home.assertHeroVisible();
  });

  test("TC-UI-002 | all 5 category cards are rendered", async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    const count = await home.getCategoryCount();
    expect(count).toBeGreaterThanOrEqual(CATEGORIES.length);
  });

  test("TC-UI-003 | clicking a category navigates to filtered products page", async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await home.clickCategory("shoes");
    await expect(page).toHaveURL(/category=shoes/);
  });

  test("TC-UI-004 | featured products section is present", async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect(page.getByText(/featured products/i).first()).toBeVisible();
  });

  test("TC-UI-005 | page title contains store name", async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    const title = await home.getTitle();
    expect(title).toMatch(/mart|azmart|a&z/i);
  });

  test("TC-UI-006 | chatbot bubble is visible", async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    // Chat bubble is a fixed button at the bottom of the page
    await expect(page.locator("button").filter({ has: page.locator("svg") }).last()).toBeVisible();
  });
});
