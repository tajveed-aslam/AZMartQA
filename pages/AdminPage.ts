import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class AdminPage extends BasePage {
  readonly pageHeading:    Locator;
  readonly statsCards:     Locator;
  readonly navProducts:    Locator;
  readonly navOrders:      Locator;
  readonly navCategories:  Locator;
  readonly navUsers:       Locator;
  readonly navSettings:    Locator;
  readonly tableRows:      Locator;
  readonly addProductBtn:  Locator;

  constructor(page: Page) {
    super(page);
    this.pageHeading   = page.getByRole("heading").first();
    this.statsCards    = page.locator("div").filter({ hasText: /total revenue|total orders|total users|total products/i });
    this.navProducts   = page.getByRole("link", { name: /^products$/i });
    this.navOrders     = page.getByRole("link", { name: /^orders$/i });
    this.navCategories = page.getByRole("link", { name: /^categories$/i });
    this.navUsers      = page.getByRole("link", { name: /^users$/i });
    this.navSettings   = page.getByRole("link", { name: /settings/i });
    this.tableRows     = page.locator("table tbody tr");
    this.addProductBtn = page.getByRole("button", { name: /add product/i });
  }

  async gotoAdmin() {
    await super.goto("/admin");
  }

  async gotoAdminProducts() {
    await super.goto("/admin/products");
  }

  async gotoAdminOrders() {
    await super.goto("/admin/orders");
  }

  async assertDashboardLoaded() {
    await expect(this.page).toHaveURL(/\/admin/, { timeout: 10_000 });
  }

  async assertStatsVisible() {
    await expect(this.statsCards.first()).toBeVisible({ timeout: 10_000 });
  }

  async getTableRowCount() {
    return this.tableRows.count();
  }
}
