import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class RegisterPage extends BasePage {
  readonly fullNameInput: Locator;
  readonly emailInput:    Locator;
  readonly passwordInput: Locator;
  readonly submitButton:  Locator;
  readonly errorMessage:  Locator;
  readonly loginLink:     Locator;

  constructor(page: Page) {
    super(page);
    this.fullNameInput = page.getByLabel(/full name/i);
    this.emailInput    = page.getByLabel(/email/i);
    this.passwordInput = page.getByLabel(/password/i);
    this.submitButton  = page.getByRole("button", { name: /create account|register|sign up/i });
    this.errorMessage  = page.locator("[role='alert'], .text-red-500, .text-red-600").first();
    this.loginLink     = page.getByRole("link", { name: /log in|sign in/i });
  }

  async goto() {
    await super.goto("/register");
    await expect(this.emailInput).toBeVisible({ timeout: 10_000 });
  }

  async register(fullName: string, email: string, password: string) {
    await this.fullNameInput.fill(fullName);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
    await this.waitForHydration();
  }

  async assertRegistrationSucceeded() {
    await expect(this.page).not.toHaveURL(/\/register/, { timeout: 10_000 });
  }

  async assertErrorVisible() {
    await expect(this.errorMessage).toBeVisible({ timeout: 5_000 });
  }
}
