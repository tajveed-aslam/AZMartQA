import { test, expect } from "@playwright/test";
import { OrdersPage }      from "../../pages/OrdersPage";
import { OrderDetailPage } from "../../pages/OrderDetailPage";
import { injectAuthToken, loginViaApi } from "../../helpers/auth";
import { createTestUser, deleteTestUser, getFirstProductId } from "../../helpers/data-factory";
import { DELIVERY_DATA } from "../../fixtures/products";
import { API_URL } from "../../config/env";

async function placeOrderViaApi(
  request: import("@playwright/test").APIRequestContext,
  token:   string
): Promise<number> {
  // Add item to server cart
  const productId = await getFirstProductId(request);
  await request.post(`${API_URL}/cart/add`, {
    headers: { Authorization: `Bearer ${token}` },
    data:    { product_id: productId, quantity: 1 },
  });
  // Place order
  const res = await request.post(`${API_URL}/orders`, {
    headers: { Authorization: `Bearer ${token}` },
    data:    DELIVERY_DATA,
  });
  const order = await res.json();
  return order.id as number;
}

test.describe("06 — Order History & Detail", () => {
  test("TC-UI-090 | logged-in user with no orders sees empty state", async ({ page, request }) => {
    const user = await createTestUser(request);
    await injectAuthToken(page.context(), user.token);

    const orders = new OrdersPage(page);
    await orders.goto();
    await orders.assertNoOrders();

    await deleteTestUser(request, user.id);
  });

  test("TC-UI-091 | placed order appears in My Orders list", async ({ page, request }) => {
    const user = await createTestUser(request);
    const { access_token } = await loginViaApi(request, user.email, user.password);
    await placeOrderViaApi(request, access_token);
    await injectAuthToken(page.context(), user.token);

    const orders = new OrdersPage(page);
    await orders.goto();
    await orders.assertOrdersVisible();
    expect(await orders.getOrderCount()).toBeGreaterThan(0);

    await deleteTestUser(request, user.id);
  });

  test("TC-UI-092 | order detail page shows timeline and delivery details", async ({ page, request }) => {
    const user = await createTestUser(request);
    const { access_token } = await loginViaApi(request, user.email, user.password);
    const orderId = await placeOrderViaApi(request, access_token);
    await injectAuthToken(page.context(), user.token);

    const detail = new OrderDetailPage(page);
    await page.goto(`/account/orders/${orderId}`);
    await page.waitForLoadState("networkidle");

    await detail.assertOrderIdInHeading(orderId);
    await detail.assertTimelineVisible();
    await detail.assertDeliveryDetailsPresent();

    await deleteTestUser(request, user.id);
  });

  test("TC-UI-093 | new order has pending status in timeline", async ({ page, request }) => {
    const user = await createTestUser(request);
    const { access_token } = await loginViaApi(request, user.email, user.password);
    const orderId = await placeOrderViaApi(request, access_token);
    await injectAuthToken(page.context(), user.token);

    await page.goto(`/account/orders/${orderId}`);
    await page.waitForLoadState("networkidle");

    // "Order Placed" step should be the active/highlighted one
    await expect(page.getByText(/order placed/i).first()).toBeVisible({ timeout: 10_000 });

    await deleteTestUser(request, user.id);
  });

  test("TC-UI-094 | back link on order detail returns to orders list", async ({ page, request }) => {
    const user = await createTestUser(request);
    const { access_token } = await loginViaApi(request, user.email, user.password);
    const orderId = await placeOrderViaApi(request, access_token);
    await injectAuthToken(page.context(), user.token);

    await page.goto(`/account/orders/${orderId}`);
    await page.waitForLoadState("networkidle");

    await page.getByRole("link", { name: /back to orders/i }).click();
    await expect(page).toHaveURL(/\/account\/orders$/, { timeout: 10_000 });

    await deleteTestUser(request, user.id);
  });
});
