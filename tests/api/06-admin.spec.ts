import { test, expect } from "@playwright/test";
import { API_URL } from "../../config/env";
import { ADMIN_USER, TEST_USER } from "../../fixtures/users";
import { loginViaApi } from "../../helpers/auth";
import { createTestUser, deleteTestUser, getFirstProductId } from "../../helpers/data-factory";

test.describe("API-06 — Admin Endpoints", () => {
  let adminToken: string;

  test.beforeAll(async ({ request }) => {
    const { access_token } = await loginViaApi(request, ADMIN_USER.email, ADMIN_USER.password);
    adminToken = access_token;
  });

  test.describe("GET /admin/stats", () => {
    test("TC-API-080 | admin can access stats endpoint", async ({ request }) => {
      const res  = await request.get(`${API_URL}/admin/stats`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body).toHaveProperty("total_revenue");
      expect(body).toHaveProperty("total_orders");
      expect(body).toHaveProperty("total_users");
      expect(body).toHaveProperty("total_products");
    });

    test("TC-API-081 | customer cannot access admin stats — returns 403", async ({ request }) => {
      const { access_token } = await loginViaApi(request, TEST_USER.email, TEST_USER.password);
      const res = await request.get(`${API_URL}/admin/stats`, {
        headers: { Authorization: `Bearer ${access_token}` },
      });
      expect(res.status()).toBe(403);
    });

    test("TC-API-082 | unauthenticated request returns 401", async ({ request }) => {
      const res = await request.get(`${API_URL}/admin/stats`);
      expect(res.status()).toBe(401);
    });
  });

  test.describe("Product CRUD via admin token", () => {
    test("TC-API-090 | admin can create a product", async ({ request }) => {
      const catRes  = await request.get(`${API_URL}/categories`);
      const cats    = await catRes.json();
      const catId   = cats[0].id as number;

      const res = await request.post(`${API_URL}/products`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        data: {
          name:        `QA Product ${Date.now()}`,
          description: "Created by automation suite",
          price:       999,
          stock:       5,
          category_id: catId,
          images:      [],
        },
      });
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body).toHaveProperty("id");
      expect(body.price).toBe(999);
    });

    test("TC-API-091 | admin can update a product", async ({ request }) => {
      const productId = await getFirstProductId(request);
      const res = await request.put(`${API_URL}/products/${productId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        data:    { price: 12345 },
      });
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.price).toBe(12345);

      // Restore original price
      await request.put(`${API_URL}/products/${productId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        data:    { price: body.original_price ?? 9999 },
      });
    });

    test("TC-API-092 | customer cannot create a product — returns 403", async ({ request }) => {
      const { access_token } = await loginViaApi(request, TEST_USER.email, TEST_USER.password);
      const catRes  = await request.get(`${API_URL}/categories`);
      const cats    = await catRes.json();
      const res = await request.post(`${API_URL}/products`, {
        headers: { Authorization: `Bearer ${access_token}` },
        data: {
          name: "Unauthorized Product", description: "X", price: 1,
          stock: 1, category_id: cats[0].id, images: [],
        },
      });
      expect(res.status()).toBe(403);
    });
  });

  test.describe("GET /admin/orders", () => {
    test("TC-API-095 | admin orders list returns paginated response", async ({ request }) => {
      const res  = await request.get(`${API_URL}/admin/orders`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body).toHaveProperty("items");
      expect(body).toHaveProperty("total");
    });
  });
});
