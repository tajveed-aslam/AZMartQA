import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class CartPage extends BasePage {
  readonly cartItems:       Locator;
  readonly checkoutBtn:     Locator;
  readonly emptyCartMsg:    Locator;
  readonly subtotalDisplay: Locator;
  readonly removeButtons:   Locator;

  constructor(page: Page) {
    super(page);
    this.cartItems       = page.locator("div").filter({ has: page.locator("img[alt]") }).filter({ hasText: /x\d|qty/i });
    this.checkoutBtn     = page.getByRole("link", { name: /checkout/i });
    this.emptyCartMsg    = page.getByText(/your cart is empty/i);
    this.subtotalDisplay = page.getByText(/subtotal|total/i).locator("..").locator("span").last();
    this.removeButtons   = page.locator("button[aria-label*='remove'], button").filter({ has: page.locator("svg") });
  }

  async goto() {
    await super.goto("/cart");
  }

  async getItemCount() {
    return this.cartItems.count();
  }

  async clickQtyIncrement(itemIndex = 0) {
    await this.page.locator("button").filter({ hasText: "+" }).nth(itemIndex).click();
    await this.page.waitForTimeout(500);
  }

  async clickQtyDecrement(itemIndex = 0) {
    await this.page.locator("button").filter({ hasText: "−" }).nth(itemIndex).click();
    await this.page.waitForTimeout(500);
  }

  async removeFirstItem() {
    await this.removeButtons.first().click();
    await this.waitForHydration();
  }

  async assertEmpty() {
    await expect(this.emptyCartMsg).toBeVisible({ timeout: 5_000 });
  }

  async assertCheckoutVisible() {
    await expect(this.checkoutBtn).toBeVisible();
  }
}
