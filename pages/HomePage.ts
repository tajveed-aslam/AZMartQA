import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class HomePage extends BasePage {
  readonly heroSection:       Locator;
  readonly categoryCards:     Locator;
  readonly featuredSection:   Locator;
  readonly featuredProducts:  Locator;
  readonly shopNowBtn:        Locator;
  readonly navProductsLink:   Locator;
  readonly chatBubble:        Locator;

  constructor(page: Page) {
    super(page);
    this.heroSection      = page.locator("section").first();
    this.categoryCards    = page.locator("a[href*='/products?category=']");
    this.featuredSection  = page.getByText("Featured Products").first();
    this.featuredProducts = page.locator("[data-testid='product-card'], .group.relative").first();
    this.shopNowBtn       = page.getByRole("link", { name: /shop now/i }).first();
    this.navProductsLink  = page.getByRole("link", { name: /products/i }).first();
    this.chatBubble       = page.locator("button").filter({ has: page.locator("svg") }).last();
  }

  async goto() {
    await super.goto("/");
  }

  async assertHeroVisible() {
    await expect(this.page.locator("h1, h2").first()).toBeVisible();
  }

  async assertCategoriesVisible() {
    await expect(this.categoryCards.first()).toBeVisible();
  }

  async getCategoryCount() {
    return this.categoryCards.count();
  }

  async clickCategory(slug: string) {
    await this.page.locator(`a[href*='category=${slug}']`).first().click();
    await this.waitForHydration();
  }
}
