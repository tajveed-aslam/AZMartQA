import { test, expect } from "@playwright/test";
import { ProductsPage } from "../../pages/ProductsPage";

test.describe("07 — Currency Selector", () => {
  test.beforeEach(async ({ page }) => {
    // Clear persisted currency so each test starts from PKR default
    await page.evaluate(() => localStorage.removeItem("azmart_currency"));
  });

  test("TC-UI-100 | currency selector is visible in the top bar", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    // TopBar has a button/div that shows the flag + currency code
    await expect(page.getByText(/PKR/i).first()).toBeVisible({ timeout: 10_000 });
  });

  test("TC-UI-101 | switching to USD updates price display on products page", async ({ page }) => {
    const products = new ProductsPage(page);
    await products.goto();
    await products.assertProductsVisible();

    // Read a price before switching
    const pricesBefore = await page.locator("[class*='font-bold']").allTextContents();
    const pkrPrices    = pricesBefore.filter((t) => t.includes("Rs"));

    // Open currency selector and pick USD
    await page.getByText(/PKR/i).first().click();
    await page.waitForTimeout(300);
    await page.getByText(/USD/i).click();
    await page.waitForTimeout(500);

    // Prices should now show $ symbol
    const pricesAfter = await page.locator("[class*='font-bold']").allTextContents();
    const usdPrices   = pricesAfter.filter((t) => t.includes("$"));
    expect(usdPrices.length).toBeGreaterThan(0);
  });

  test("TC-UI-102 | selected currency persists after page reload", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // Switch to AED
    await page.getByText(/PKR/i).first().click();
    await page.waitForTimeout(300);
    await page.getByText(/AED/i).click();
    await page.waitForTimeout(500);

    await page.reload();
    await page.waitForLoadState("networkidle");

    // AED should still be shown after reload
    await expect(page.getByText(/AED/i).first()).toBeVisible({ timeout: 10_000 });
  });

  test("TC-UI-103 | currency dropdown shows at least 5 options", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.getByText(/PKR/i).first().click();
    await page.waitForTimeout(300);

    const options = await page.locator("[role='option'], [class*='cursor-pointer']").count();
    expect(options).toBeGreaterThanOrEqual(5);
  });
});
