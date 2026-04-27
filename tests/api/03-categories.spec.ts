import { test, expect } from "@playwright/test";
import { API_URL } from "../../config/env";
import { CATEGORIES } from "../../fixtures/products";

test.describe("API-03 — Categories Endpoints", () => {
  test("TC-API-050 | GET /categories returns array of categories", async ({ request }) => {
    const res  = await request.get(`${API_URL}/categories`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBeTruthy();
    expect(body.length).toBeGreaterThanOrEqual(CATEGORIES.length);
  });

  test("TC-API-051 | each category has id, name, slug fields", async ({ request }) => {
    const res  = await request.get(`${API_URL}/categories`);
    const body = await res.json();
    for (const cat of body) {
      expect(cat).toHaveProperty("id");
      expect(cat).toHaveProperty("name");
      expect(cat).toHaveProperty("slug");
    }
  });

  test("TC-API-052 | all 5 seeded category slugs are present", async ({ request }) => {
    const res    = await request.get(`${API_URL}/categories`);
    const body   = await res.json();
    const slugs  = body.map((c: { slug: string }) => c.slug) as string[];
    for (const cat of CATEGORIES) {
      expect(slugs).toContain(cat.slug);
    }
  });

  test("TC-API-053 | categories endpoint is public — no auth required", async ({ request }) => {
    const res = await request.get(`${API_URL}/categories`);
    expect(res.status()).toBe(200);
  });
});
