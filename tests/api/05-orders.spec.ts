import { test, expect } from "@playwright/test";
import { API_URL } from "../../config/env";
import { createTestUser, deleteTestUser, getFirstProductId } from "../../helpers/data-factory";
import { loginViaApi } from "../../helpers/auth";
import { DELIVERY_DATA } from "../../fixtures/products";

async function setupCartAndOrder(
  request: import("@playwright/test").APIRequestContext,
  token:   string
): Promise<number> {
  const productId = await getFirstProductId(request);
  await request.post(`${API_URL}/cart/add`, {
    headers: { Authorization: `Bearer ${token}` },
    data:    { product_id: productId, quantity: 1 },
  });
  const res   = await request.post(`${API_URL}/orders`, {
    headers: { Authorization: `Bearer ${token}` },
    data:    DELIVERY_DATA,
  });
  const order = await res.json();
  return order.id as number;
}

test.describe("API-05 — Orders Endpoints", () => {
  test("TC-API-070 | POST /orders without auth returns 401", async ({ request }) => {
    const res = await request.post(`${API_URL}/orders`, { data: DELIVERY_DATA });
    expect(res.status()).toBe(401);
  });

  test("TC-API-071 | POST /orders with empty cart returns 400", async ({ request }) => {
    const user = await createTestUser(request);
    const res  = await request.post(`${API_URL}/orders`, {
      headers: { Authorization: `Bearer ${user.token}` },
      data:    DELIVERY_DATA,
    });
    expect(res.status()).toBe(400);
    await deleteTestUser(request, user.id);
  });

  test("TC-API-072 | POST /orders with items creates order and returns 200", async ({ request }) => {
    const user  = await createTestUser(request);
    const { access_token } = await loginViaApi(request, user.email, user.password);
    const productId = await getFirstProductId(request);

    await request.post(`${API_URL}/cart/add`, {
      headers: { Authorization: `Bearer ${access_token}` },
      data:    { product_id: productId, quantity: 1 },
    });

    const res   = await request.post(`${API_URL}/orders`, {
      headers: { Authorization: `Bearer ${access_token}` },
      data:    DELIVERY_DATA,
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty("id");
    expect(body).toHaveProperty("status");
    expect(body.status).toBe("pending");
    expect(body).toHaveProperty("total_amount");
    expect(body.total_amount).toBeGreaterThan(0);
    expect(Array.isArray(body.items)).toBeTruthy();
    expect(body.items.length).toBeGreaterThan(0);

    await deleteTestUser(request, user.id);
  });

  test("TC-API-073 | GET /orders returns list for authenticated user", async ({ request }) => {
    const user    = await createTestUser(request);
    const { access_token } = await loginViaApi(request, user.email, user.password);
    await setupCartAndOrder(request, access_token);

    const res  = await request.get(`${API_URL}/orders`, {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBeTruthy();
    expect(body.length).toBeGreaterThan(0);

    await deleteTestUser(request, user.id);
  });

  test("TC-API-074 | GET /orders/:id returns specific order details", async ({ request }) => {
    const user    = await createTestUser(request);
    const { access_token } = await loginViaApi(request, user.email, user.password);
    const orderId = await setupCartAndOrder(request, access_token);

    const res  = await request.get(`${API_URL}/orders/${orderId}`, {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.id).toBe(orderId);
    expect(body).toHaveProperty("full_name");
    expect(body).toHaveProperty("phone");
    expect(body).toHaveProperty("city");
    expect(body.city).toBe(DELIVERY_DATA.city);

    await deleteTestUser(request, user.id);
  });

  test("TC-API-075 | GET /orders/:id for another user's order returns 404", async ({ request }) => {
    const user1 = await createTestUser(request);
    const user2 = await createTestUser(request);
    const { access_token: token1 } = await loginViaApi(request, user1.email, user1.password);
    const { access_token: token2 } = await loginViaApi(request, user2.email, user2.password);

    const orderId = await setupCartAndOrder(request, token1);

    const res = await request.get(`${API_URL}/orders/${orderId}`, {
      headers: { Authorization: `Bearer ${token2}` },
    });
    expect(res.status()).toBe(404);

    await deleteTestUser(request, user1.id);
    await deleteTestUser(request, user2.id);
  });

  test("TC-API-076 | POST /orders missing required field returns 422", async ({ request }) => {
    const user = await createTestUser(request);
    const productId = await getFirstProductId(request);
    const headers = { Authorization: `Bearer ${user.token}` };

    await request.post(`${API_URL}/cart/add`, { headers, data: { product_id: productId, quantity: 1 } });

    const res = await request.post(`${API_URL}/orders`, {
      headers,
      data: { full_name: "Test", phone: "0300000000" }, // missing address and city
    });
    expect(res.status()).toBe(422);

    await deleteTestUser(request, user.id);
  });
});
