import { test, expect } from "@playwright/test";
import { ProductsPage }    from "../../pages/ProductsPage";
import { ProductDetailPage } from "../../pages/ProductDetailPage";
import { SEARCH_TERMS, CATEGORIES } from "../../fixtures/products";

test.describe("03 — Product Listing & Detail", () => {
  test.describe("Group 1 — Product Listing", () => {
    test("TC-UI-050 | products page renders at least one product card", async ({ page }) => {
      const products = new ProductsPage(page);
      await products.goto();
      await products.assertProductsVisible();
      const count = await products.getProductCount();
      expect(count).toBeGreaterThan(0);
    });

    test("TC-UI-051 | search by name filters results", async ({ page }) => {
      const products = new ProductsPage(page);
      await products.goto();
      const beforeCount = await products.getProductCount();
      await products.search(SEARCH_TERMS.valid);
      const afterCount = await products.getProductCount();
      expect(afterCount).toBeLessThan(beforeCount);
    });

    test("TC-UI-052 | search with no matches shows empty state", async ({ page }) => {
      const products = new ProductsPage(page);
      await products.goto();
      await products.search(SEARCH_TERMS.noResults);
      await products.assertNoResults();
    });

    test("TC-UI-053 | category filter via URL param shows only that category", async ({ page }) => {
      const products = new ProductsPage(page);
      await products.goto("category=shoes");
      await products.assertProductsVisible();
      // All visible product names/descriptions should be shoe-related
      const count = await products.getProductCount();
      expect(count).toBeGreaterThan(0);
      expect(count).toBeLessThan(25); // fewer than full catalog
    });

    test("TC-UI-054 | all 5 categories have products", async ({ page }) => {
      const products = new ProductsPage(page);
      for (const cat of CATEGORIES) {
        await products.goto(`category=${cat.slug}`);
        await products.assertProductsVisible();
      }
    });
  });

  test.describe("Group 2 — Product Detail", () => {
    test("TC-UI-060 | clicking a product card navigates to detail page", async ({ page }) => {
      const products = new ProductsPage(page);
      await products.goto();
      await products.assertProductsVisible();
      await products.clickProduct(0);
      await expect(page).toHaveURL(/\/products\/\d+/);
    });

    test("TC-UI-061 | product detail page shows name, price and add-to-cart button", async ({ page }) => {
      const products = new ProductsPage(page);
      await products.goto();
      await products.assertProductsVisible();
      await products.clickProduct(0);

      const detail = new ProductDetailPage(page);
      await detail.assertProductLoaded();
    });

    test("TC-UI-062 | product image is displayed", async ({ page }) => {
      const products = new ProductsPage(page);
      await products.goto();
      await products.clickProduct(0);
      await expect(page.locator("img[alt]").first()).toBeVisible({ timeout: 10_000 });
    });
  });
});
