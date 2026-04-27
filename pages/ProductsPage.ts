import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class ProductsPage extends BasePage {
  readonly searchInput:     Locator;
  readonly productCards:    Locator;
  readonly categoryFilters: Locator;
  readonly sortSelect:      Locator;
  readonly noResultsMsg:    Locator;
  readonly pageHeading:     Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput     = page.getByPlaceholder(/search/i);
    this.productCards    = page.locator("a[href*='/products/']").filter({ has: page.locator("img") });
    this.categoryFilters = page.locator("button").filter({ hasText: /perfumes|shoes|electronics|jewellery|toys/i });
    this.sortSelect      = page.getByRole("combobox");
    this.noResultsMsg    = page.getByText(/no products found|no results/i);
    this.pageHeading     = page.getByRole("heading", { name: /products|all products/i }).first();
  }

  async goto(params?: string) {
    await super.goto(`/products${params ? `?${params}` : ""}`);
  }

  async search(query: string) {
    await this.searchInput.fill(query);
    await this.page.keyboard.press("Enter");
    await this.waitForHydration();
  }

  async filterByCategory(slug: string) {
    await this.page.locator(`button, a`).filter({ hasText: new RegExp(slug, "i") }).first().click();
    await this.waitForHydration();
  }

  async getProductCount() {
    return this.productCards.count();
  }

  async clickProduct(index = 0) {
    await this.productCards.nth(index).click();
    await this.waitForHydration();
  }

  async assertProductsVisible() {
    await expect(this.productCards.first()).toBeVisible({ timeout: 10_000 });
  }

  async assertNoResults() {
    await expect(this.noResultsMsg).toBeVisible({ timeout: 5_000 });
  }
}
