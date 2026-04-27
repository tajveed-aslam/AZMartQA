import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class LoginPage extends BasePage {
  readonly emailInput:    Locator;
  readonly passwordInput: Locator;
  readonly submitButton:  Locator;
  readonly errorMessage:  Locator;
  readonly registerLink:  Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput    = page.getByLabel(/email/i);
    this.passwordInput = page.getByLabel(/password/i);
    this.submitButton  = page.getByRole("button", { name: /log in|sign in/i });
    this.errorMessage  = page.locator("[role='alert'], .text-red-500, .text-red-600").first();
    this.registerLink  = page.getByRole("link", { name: /register|sign up|create account/i });
  }

  async goto() {
    await super.goto("/login");
    await expect(this.emailInput).toBeVisible({ timeout: 10_000 });
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
    await this.waitForHydration();
  }

  async assertRedirectedAwayFromLogin() {
    await expect(this.page).not.toHaveURL(/\/login/, { timeout: 10_000 });
  }

  async assertStillOnLoginPage() {
    await expect(this.page).toHaveURL(/\/login/);
  }

  async assertErrorVisible() {
    await expect(this.errorMessage).toBeVisible({ timeout: 5_000 });
  }

  async assertEmailFieldEmpty() {
    await expect(this.emailInput).toHaveValue("");
  }
}
