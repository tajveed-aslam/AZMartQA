import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class OrderDetailPage extends BasePage {
  readonly orderHeading:   Locator;
  readonly statusBadge:    Locator;
  readonly timelineSteps:  Locator;
  readonly activeStep:     Locator;
  readonly itemsList:      Locator;
  readonly totalAmount:    Locator;
  readonly deliveryName:   Locator;
  readonly deliveryPhone:  Locator;
  readonly deliveryCity:   Locator;
  readonly backLink:       Locator;

  constructor(page: Page) {
    super(page);
    this.orderHeading  = page.getByRole("heading", { name: /order #\d+/i });
    this.statusBadge   = page.locator("[class*='badge'], span").filter({ hasText: /pending|processing|shipped|delivered|cancelled/i }).first();
    this.timelineSteps = page.locator("div").filter({ has: page.locator("div[class*='rounded-full']") });
    this.activeStep    = page.locator("[class*='ring-'], [class*='ring-indigo']").first();
    this.itemsList     = page.locator("div").filter({ has: page.locator("img[alt]") }).filter({ hasText: /qty/i });
    this.totalAmount   = page.getByText(/total/i).locator("..").locator("span").last();
    this.deliveryName  = page.locator("dd").first();
    this.deliveryPhone = page.locator("dd").nth(1);
    this.deliveryCity  = page.locator("dd").nth(2);
    this.backLink      = page.getByRole("link", { name: /back to orders/i });
  }

  async assertTimelineVisible() {
    await expect(this.page.getByText(/order placed|processing|shipped|delivered/i).first()).toBeVisible({ timeout: 10_000 });
  }

  async assertOrderIdInHeading(orderId: number) {
    await expect(this.orderHeading).toContainText(`#${orderId}`);
  }

  async assertDeliveryDetailsPresent() {
    await expect(this.deliveryName).not.toBeEmpty();
  }
}
