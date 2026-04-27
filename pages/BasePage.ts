import { Page, expect } from "@playwright/test";

export class BasePage {
  constructor(protected readonly page: Page) {}

  async waitForHydration(timeout = 5_000) {
    await this.page.waitForLoadState("domcontentloaded", { timeout });
    await this.page.waitForLoadState("networkidle",      { timeout });
  }

  async goto(path: string) {
    await this.page.goto(path);
    await this.waitForHydration();
  }

  async getTitle() {
    return this.page.title();
  }

  async screenshot(name: string) {
    await this.page.screenshot({ path: `test-results/screenshots/${name}.png` });
  }
}
