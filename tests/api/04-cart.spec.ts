import { test, expect } from "@playwright/test";
import { API_URL } from "../../config/env";
import { createTestUser, deleteTestUser, getFirstProductId } from "../../helpers/data-factory";
import { loginViaApi } from "../../helpers/auth";

test.describe("API-04 — Cart Endpoints", () => {
  test("TC-API-060 | GET /cart without auth returns 401", async ({ request }) => {
    const res = await request.get(`${API_URL}/cart`);
    expect(res.status()).toBe(401);
  });

  test("TC-API-061 | GET /cart for new user returns empty cart", async ({ request }) => {
    const user = await createTestUser(request);
    const res  = await request.get(`${API_URL}/cart`, {
      headers: { Authorization: `Bearer ${user.token}` },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.items).toEqual([]);
    expect(body.total).toBe(0);
    await deleteTestUser(request, user.id);
  });

  test("TC-API-062 | POST /cart/add adds item and returns updated cart", async ({ request }) => {
    const user      = await createTestUser(request);
    const productId = await getFirstProductId(request);

    const res  = await request.post(`${API_URL}/cart/add`, {
      headers: { Authorization: `Bearer ${user.token}` },
      data:    { product_id: productId, quantity: 2 },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.items.length).toBe(1);
    expect(body.items[0].quantity).toBe(2);
    expect(body.item_count).toBe(2);

    await deleteTestUser(request, user.id);
  });

  test("TC-API-063 | POST /cart/add same product increments quantity", async ({ request }) => {
    const user      = await createTestUser(request);
    const productId = await getFirstProductId(request);
    const headers   = { Authorization: `Bearer ${user.token}` };

    await request.post(`${API_URL}/cart/add`, { headers, data: { product_id: productId, quantity: 1 } });
    await request.post(`${API_URL}/cart/add`, { headers, data: { product_id: productId, quantity: 1 } });

    const res  = await request.get(`${API_URL}/cart`, { headers });
    const body = await res.json();
    expect(body.items[0].quantity).toBe(2);

    await deleteTestUser(request, user.id);
  });

  test("TC-API-064 | DELETE /cart clears all items", async ({ request }) => {
    const user      = await createTestUser(request);
    const productId = await getFirstProductId(request);
    const headers   = { Authorization: `Bearer ${user.token}` };

    await request.post(`${API_URL}/cart/add`, { headers, data: { product_id: productId, quantity: 1 } });
    const clearRes = await request.delete(`${API_URL}/cart`, { headers });
    expect(clearRes.status()).toBe(200);

    const cartRes = await request.get(`${API_URL}/cart`, { headers });
    const body    = await cartRes.json();
    expect(body.items).toEqual([]);

    await deleteTestUser(request, user.id);
  });

  test("TC-API-065 | POST /cart/add without auth returns 401", async ({ request }) => {
    const productId = await getFirstProductId(request);
    const res = await request.post(`${API_URL}/cart/add`, {
      data: { product_id: productId, quantity: 1 },
    });
    expect(res.status()).toBe(401);
  });

  test("TC-API-066 | POST /cart/add with non-existent product returns 404", async ({ request }) => {
    const user = await createTestUser(request);
    const res  = await request.post(`${API_URL}/cart/add`, {
      headers: { Authorization: `Bearer ${user.token}` },
      data:    { product_id: 999999, quantity: 1 },
    });
    expect(res.status()).toBe(404);
    await deleteTestUser(request, user.id);
  });
});
