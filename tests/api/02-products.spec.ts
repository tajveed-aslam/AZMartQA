import { test, expect } from "@playwright/test";
import { API_URL } from "../../config/env";
import { SEARCH_TERMS } from "../../fixtures/products";

test.describe("API-02 — Products Endpoints", () => {
  test.describe("GET /products", () => {
    test("TC-API-030 | returns paginated list with items and total", async ({ request }) => {
      const res  = await request.get(`${API_URL}/products`);
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body).toHaveProperty("items");
      expect(body).toHaveProperty("total");
      expect(body).toHaveProperty("page");
      expect(body).toHaveProperty("pages");
      expect(Array.isArray(body.items)).toBeTruthy();
      expect(body.items.length).toBeGreaterThan(0);
    });

    test("TC-API-031 | each product has required fields", async ({ request }) => {
      const res  = await request.get(`${API_URL}/products`);
      const body = await res.json();
      const product = body.items[0];
      expect(product).toHaveProperty("id");
      expect(product).toHaveProperty("name");
      expect(product).toHaveProperty("price");
      expect(product).toHaveProperty("stock");
      expect(product).toHaveProperty("images");
      expect(product).toHaveProperty("category");
    });

    test("TC-API-032 | search param filters results", async ({ request }) => {
      const res  = await request.get(`${API_URL}/products?search=${SEARCH_TERMS.valid}`);
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.items.length).toBeGreaterThan(0);
      // At least one result should contain the search term (case-insensitive)
      const match = body.items.some((p: { name: string }) =>
        p.name.toLowerCase().includes(SEARCH_TERMS.valid.toLowerCase())
      );
      expect(match).toBeTruthy();
    });

    test("TC-API-033 | category filter returns only products from that category", async ({ request }) => {
      const res  = await request.get(`${API_URL}/products?category=shoes`);
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.items.length).toBeGreaterThan(0);
      body.items.forEach((p: { category: { slug: string } }) => {
        expect(p.category.slug).toBe("shoes");
      });
    });

    test("TC-API-034 | pagination — page 2 returns different items than page 1", async ({ request }) => {
      const res1 = await request.get(`${API_URL}/products?page=1&page_size=5`);
      const res2 = await request.get(`${API_URL}/products?page=2&page_size=5`);
      const body1 = await res1.json();
      const body2 = await res2.json();
      const ids1 = body1.items.map((p: { id: number }) => p.id);
      const ids2 = body2.items.map((p: { id: number }) => p.id);
      const overlap = ids1.filter((id: number) => ids2.includes(id));
      expect(overlap.length).toBe(0);
    });

    test("TC-API-035 | invalid page_size over max returns 422", async ({ request }) => {
      const res = await request.get(`${API_URL}/products?page_size=999`);
      expect(res.status()).toBe(422);
    });

    test("TC-API-036 | search with no matches returns empty items array", async ({ request }) => {
      const res  = await request.get(`${API_URL}/products?search=${SEARCH_TERMS.noResults}`);
      const body = await res.json();
      expect(body.items.length).toBe(0);
      expect(body.total).toBe(0);
    });
  });

  test.describe("GET /products/:id", () => {
    test("TC-API-040 | existing product returns full product object", async ({ request }) => {
      const list = await request.get(`${API_URL}/products`);
      const { items } = await list.json();
      const id  = items[0].id;

      const res  = await request.get(`${API_URL}/products/${id}`);
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.id).toBe(id);
      expect(body).toHaveProperty("description");
    });

    test("TC-API-041 | non-existent product ID returns 404", async ({ request }) => {
      const res = await request.get(`${API_URL}/products/999999`);
      expect(res.status()).toBe(404);
    });
  });
});
