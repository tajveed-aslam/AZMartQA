import { test, expect } from "@playwright/test";
import { ProductsPage }    from "../../pages/ProductsPage";
import { ProductDetailPage } from "../../pages/ProductDetailPage";
import { CartPage }        from "../../pages/CartPage";
import { LoginPage }       from "../../pages/LoginPage";
import { injectAuthToken } from "../../helpers/auth";
import { createTestUser, deleteTestUser, getFirstProductId } from "../../helpers/data-factory";
import { TEST_USER } from "../../fixtures/users";

test.describe("04 — Shopping Cart", () => {
  test("TC-UI-070 | empty cart page shows empty state message", async ({ page }) => {
    await page.context().clearCookies();
    await page.evaluate(() => localStorage.clear());
    const cart = new CartPage(page);
    await cart.goto();
    await cart.assertEmpty();
  });

  test("TC-UI-071 | logged-in user can add a product to cart", async ({ page, request }) => {
    const user = await createTestUser(request);
    await injectAuthToken(page.context(), user.token);

    const products = new ProductsPage(page);
    await products.goto();
    await products.assertProductsVisible();
    await products.clickProduct(0);

    const detail = new ProductDetailPage(page);
    await detail.assertProductLoaded();
    await detail.addToCart();

    const cart = new CartPage(page);
    await cart.goto();
    const count = await cart.getItemCount();
    expect(count).toBeGreaterThan(0);

    await deleteTestUser(request, user.id);
  });

  test("TC-UI-072 | guest user cart persists in localStorage across refresh", async ({ page }) => {
    await page.context().clearCookies();
    await page.evaluate(() => localStorage.clear());

    const products = new ProductsPage(page);
    await products.goto();
    await products.assertProductsVisible();
    await products.clickProduct(0);

    const detail = new ProductDetailPage(page);
    await detail.assertProductLoaded();
    await detail.addToCart();

    // Reload and verify cart still has items
    await page.reload();
    await page.waitForLoadState("networkidle");
    const cart = new CartPage(page);
    await cart.goto();
    const count = await cart.getItemCount();
    expect(count).toBeGreaterThan(0);
  });

  test("TC-UI-073 | quantity increment updates the subtotal", async ({ page }) => {
    // Add one item first (guest)
    await page.context().clearCookies();
    await page.evaluate(() => localStorage.clear());

    const products = new ProductsPage(page);
    await products.goto();
    await products.clickProduct(0);

    const detail = new ProductDetailPage(page);
    await detail.assertProductLoaded();
    await detail.addToCart();

    const cart = new CartPage(page);
    await cart.goto();

    // Read subtotal before increment
    const subtotalBefore = await page.getByText(/total/i).locator("..").locator("span").last().textContent();

    await cart.clickQtyIncrement(0);

    // Give the UI a moment to recalculate
    await page.waitForTimeout(500);
    const subtotalAfter = await page.getByText(/total/i).locator("..").locator("span").last().textContent();
    expect(subtotalAfter).not.toEqual(subtotalBefore);
  });

  test("TC-UI-074 | removing the only item shows empty cart state", async ({ page }) => {
    await page.context().clearCookies();
    await page.evaluate(() => localStorage.clear());

    const products = new ProductsPage(page);
    await products.goto();
    await products.clickProduct(0);

    const detail = new ProductDetailPage(page);
    await detail.assertProductLoaded();
    await detail.addToCart();

    const cart = new CartPage(page);
    await cart.goto();
    await cart.removeFirstItem();
    await cart.assertEmpty();
  });
});
