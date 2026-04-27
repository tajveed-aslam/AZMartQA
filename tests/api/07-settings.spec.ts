import { test, expect } from "@playwright/test";
import { API_URL } from "../../config/env";
import { ADMIN_USER, TEST_USER } from "../../fixtures/users";
import { loginViaApi } from "../../helpers/auth";

test.describe("API-07 — Store Settings Endpoints", () => {
  test("TC-API-100 | GET /settings is public — no auth required", async ({ request }) => {
    const res  = await request.get(`${API_URL}/settings`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty("store_name");
    expect(body).toHaveProperty("currency");
  });

  test("TC-API-101 | GET /settings returns default values on first run", async ({ request }) => {
    const res  = await request.get(`${API_URL}/settings`);
    const body = await res.json();
    // Default values from settings router
    expect(typeof body.store_name).toBe("string");
    expect(body.store_name.length).toBeGreaterThan(0);
  });

  test("TC-API-102 | PUT /settings requires admin auth", async ({ request }) => {
    const res = await request.put(`${API_URL}/settings`, {
      data: { store_name: "Hacked Store" },
    });
    expect(res.status()).toBe(401);
  });

  test("TC-API-103 | customer cannot update settings — returns 403", async ({ request }) => {
    const { access_token } = await loginViaApi(request, TEST_USER.email, TEST_USER.password);
    const res = await request.put(`${API_URL}/settings`, {
      headers: { Authorization: `Bearer ${access_token}` },
      data:    { store_name: "Customer Hack" },
    });
    expect(res.status()).toBe(403);
  });

  test("TC-API-104 | admin can update store name and GET reflects the change", async ({ request }) => {
    const { access_token } = await loginViaApi(request, ADMIN_USER.email, ADMIN_USER.password);
    const newName = `QA Store ${Date.now()}`;

    const putRes = await request.put(`${API_URL}/settings`, {
      headers: { Authorization: `Bearer ${access_token}` },
      data:    { store_name: newName },
    });
    expect(putRes.status()).toBe(200);

    const getRes  = await request.get(`${API_URL}/settings`);
    const body    = await getRes.json();
    expect(body.store_name).toBe(newName);

    // Restore
    await request.put(`${API_URL}/settings`, {
      headers: { Authorization: `Bearer ${access_token}` },
      data:    { store_name: "A&Z Mart" },
    });
  });

  test("TC-API-105 | PUT /settings ignores unknown fields gracefully", async ({ request }) => {
    const { access_token } = await loginViaApi(request, ADMIN_USER.email, ADMIN_USER.password);
    const res = await request.put(`${API_URL}/settings`, {
      headers: { Authorization: `Bearer ${access_token}` },
      data:    { store_name: "A&Z Mart", unknown_field: "should_be_ignored" },
    });
    expect(res.status()).toBe(200);
  });
});
