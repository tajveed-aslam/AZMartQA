import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class CheckoutPage extends BasePage {
  readonly fullNameInput: Locator;
  readonly phoneInput:    Locator;
  readonly addressInput:  Locator;
  readonly cityInput:     Locator;
  readonly notesInput:    Locator;
  readonly placeOrderBtn: Locator;
  readonly successHeading:Locator;
  readonly orderIdText:   Locator;
  readonly codNotice:     Locator;
  readonly loginPrompt:   Locator;
  readonly emptyCartMsg:  Locator;

  constructor(page: Page) {
    super(page);
    this.fullNameInput  = page.getByLabel(/full name/i);
    this.phoneInput     = page.getByLabel(/phone/i);
    this.addressInput   = page.getByLabel(/address/i);
    this.cityInput      = page.getByLabel(/city/i);
    this.notesInput     = page.getByLabel(/notes/i);
    this.placeOrderBtn  = page.getByRole("button", { name: /place order/i });
    this.successHeading = page.getByText(/order placed/i);
    this.orderIdText    = page.getByText(/#\d+/);
    this.codNotice      = page.getByText(/cash on delivery/i).first();
    this.loginPrompt    = page.getByText(/login to checkout/i);
    this.emptyCartMsg   = page.getByText(/your cart is empty/i);
  }

  async goto() {
    await super.goto("/checkout");
  }

  async fillDeliveryForm(opts: {
    full_name: string;
    phone:     string;
    address:   string;
    city:      string;
    notes?:    string;
  }) {
    await this.fullNameInput.fill(opts.full_name);
    await this.phoneInput.fill(opts.phone);
    await this.addressInput.fill(opts.address);
    await this.cityInput.fill(opts.city);
    if (opts.notes) await this.notesInput.fill(opts.notes);
  }

  async assertEmpty() {
    await expect(this.emptyCartMsg).toBeVisible({ timeout: 5_000 });
  }

  async placeOrder() {
    await this.placeOrderBtn.click();
    await this.waitForHydration();
  }

  async assertOrderSuccess() {
    await expect(this.successHeading).toBeVisible({ timeout: 15_000 });
    await expect(this.orderIdText).toBeVisible();
  }

  async assertLoginRequired() {
    await expect(this.loginPrompt).toBeVisible({ timeout: 5_000 });
  }
}
