import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class OrdersPage extends BasePage {
  readonly orderCards:  Locator;
  readonly noOrdersMsg: Locator;
  readonly pageHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.orderCards  = page.locator("a[href*='/account/orders/']");
    this.noOrdersMsg = page.getByText(/no orders yet/i);
    this.pageHeading = page.getByRole("heading", { name: /my orders/i });
  }

  async goto() {
    await super.goto("/account/orders");
  }

  async getOrderCount() {
    return this.orderCards.count();
  }

  async clickFirstOrder() {
    await this.orderCards.first().click();
    await this.waitForHydration();
  }

  async assertOrdersVisible() {
    await expect(this.orderCards.first()).toBeVisible({ timeout: 10_000 });
  }

  async assertNoOrders() {
    await expect(this.noOrdersMsg).toBeVisible({ timeout: 5_000 });
  }
}
