import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class ProductDetailPage extends BasePage {
  readonly productName:    Locator;
  readonly productPrice:   Locator;
  readonly addToCartBtn:   Locator;
  readonly qtyDecrement:   Locator;
  readonly qtyIncrement:   Locator;
  readonly qtyDisplay:     Locator;
  readonly productImage:   Locator;
  readonly stockBadge:     Locator;
  readonly toastMessage:   Locator;

  constructor(page: Page) {
    super(page);
    this.productName   = page.getByRole("heading", { level: 1 }).first();
    this.productPrice  = page.locator("[class*='text-primary'], [class*='text-indigo']").first();
    this.addToCartBtn  = page.getByRole("button", { name: /add to cart/i });
    this.qtyDecrement  = page.getByRole("button", { name: "−" });
    this.qtyIncrement  = page.getByRole("button", { name: "+" });
    this.qtyDisplay    = page.locator("input[type='number'], span").filter({ hasText: /^\d+$/ }).first();
    this.productImage  = page.locator("img[alt]").first();
    this.stockBadge    = page.getByText(/in stock|only \d+ left/i);
    this.toastMessage  = page.locator("[role='alert']").last();
  }

  async gotoProduct(productId: number) {
    await super.goto(`/products/${productId}`);
  }

  async addToCart(quantity = 1) {
    for (let i = 1; i < quantity; i++) {
      await this.qtyIncrement.click();
    }
    await this.addToCartBtn.click();
    await this.waitForHydration();
  }

  async assertProductLoaded() {
    await expect(this.productName).toBeVisible({ timeout: 10_000 });
    await expect(this.addToCartBtn).toBeVisible();
  }

  async assertAddedToCartToast() {
    await expect(this.toastMessage).toBeVisible({ timeout: 5_000 });
  }
}
