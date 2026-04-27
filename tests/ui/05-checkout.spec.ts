import { test, expect } from "@playwright/test";
import { CheckoutPage }    from "../../pages/CheckoutPage";
import { ProductsPage }    from "../../pages/ProductsPage";
import { ProductDetailPage } from "../../pages/ProductDetailPage";
import { CartPage }        from "../../pages/CartPage";
import { injectAuthToken, loginViaApi } from "../../helpers/auth";
import { createTestUser, deleteTestUser } from "../../helpers/data-factory";
import { DELIVERY_DATA } from "../../fixtures/products";
import { API_URL } from "../../config/env";

test.describe("05 — Checkout", () => {
  test("TC-UI-080 | empty cart redirects to empty cart message on /checkout", async ({ page }) => {
    await page.context().clearCookies();
    await page.evaluate(() => localStorage.clear());
    const checkout = new CheckoutPage(page);
    await checkout.goto();
    await checkout.assertEmpty();
  });

  test("TC-UI-081 | unauthenticated user sees login prompt on /checkout", async ({ page }) => {
    // Put something in the cart first (guest)
    await page.context().clearCookies();
    await page.evaluate(() => localStorage.clear());

    const products = new ProductsPage(page);
    await products.goto();
    await products.clickProduct(0);
    const detail = new ProductDetailPage(page);
    await detail.assertProductLoaded();
    await detail.addToCart();

    const checkout = new CheckoutPage(page);
    await checkout.goto();
    await checkout.assertLoginRequired();
  });

  test("TC-UI-082 | form validation — missing required fields shows errors", async ({ page, request }) => {
    const user = await createTestUser(request);
    await injectAuthToken(page.context(), user.token);

    const products = new ProductsPage(page);
    await products.goto();
    await products.clickProduct(0);
    const detail = new ProductDetailPage(page);
    await detail.assertProductLoaded();
    await detail.addToCart();

    const checkout = new CheckoutPage(page);
    await checkout.goto();
    await checkout.placeOrder(); // submit empty form

    // Validation errors should appear
    const errorVisible = await page.locator(".text-red-500, [class*='text-red']").first().isVisible();
    expect(errorVisible).toBeTruthy();

    await deleteTestUser(request, user.id);
  });

  test("TC-UI-083 | successful checkout clears cart and shows order confirmation", async ({ page, request }) => {
    const user = await createTestUser(request);
    await injectAuthToken(page.context(), user.token);

    // Navigate and add product
    const products = new ProductsPage(page);
    await products.goto();
    await products.clickProduct(0);
    const detail = new ProductDetailPage(page);
    await detail.assertProductLoaded();
    await detail.addToCart();

    // Also add to server-side cart via API so the backend order creation works
    const { access_token } = await loginViaApi(request, user.email, user.password);
    const firstProduct = await request.get(`${API_URL}/products`);
    const body = await firstProduct.json();
    const productId: number = body.items[0].id;
    await request.post(`${API_URL}/cart/add`, {
      headers: { Authorization: `Bearer ${access_token}` },
      data:    { product_id: productId, quantity: 1 },
    });

    const checkout = new CheckoutPage(page);
    await checkout.goto();
    await checkout.fillDeliveryForm(DELIVERY_DATA);
    await checkout.placeOrder();
    await checkout.assertOrderSuccess();

    // Cart should be empty after success
    const cart = new CartPage(page);
    await cart.goto();
    await cart.assertEmpty();

    await deleteTestUser(request, user.id);
  });

  test("TC-UI-084 | COD notice is visible on checkout page", async ({ page, request }) => {
    const user = await createTestUser(request);
    await injectAuthToken(page.context(), user.token);

    const products = new ProductsPage(page);
    await products.goto();
    await products.clickProduct(0);
    const detail = new ProductDetailPage(page);
    await detail.assertProductLoaded();
    await detail.addToCart();

    const checkout = new CheckoutPage(page);
    await checkout.goto();
    await expect(checkout.codNotice).toBeVisible();

    await deleteTestUser(request, user.id);
  });
});
