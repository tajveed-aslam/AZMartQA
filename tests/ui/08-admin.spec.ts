import { test, expect } from "@playwright/test";
import { AdminPage }    from "../../pages/AdminPage";
import { LoginPage }    from "../../pages/LoginPage";
import { injectAuthToken, loginViaApi } from "../../helpers/auth";
import { ADMIN_USER } from "../../fixtures/users";

test.describe("08 — Admin Panel", () => {
  test.beforeEach(async ({ page, request }) => {
    const { access_token } = await loginViaApi(request, ADMIN_USER.email, ADMIN_USER.password);
    await injectAuthToken(page.context(), access_token);
  });

  test("TC-UI-110 | admin dashboard loads with stats cards", async ({ page }) => {
    const admin = new AdminPage(page);
    await admin.gotoAdmin();
    await admin.assertDashboardLoaded();
    await admin.assertStatsVisible();
  });

  test("TC-UI-111 | admin products page shows product table", async ({ page }) => {
    const admin = new AdminPage(page);
    await admin.gotoAdminProducts();
    await expect(page).toHaveURL(/\/admin\/products/);
    const rows = await admin.getTableRowCount();
    expect(rows).toBeGreaterThan(0);
  });

  test("TC-UI-112 | admin orders page shows order table", async ({ page }) => {
    const admin = new AdminPage(page);
    await admin.gotoAdminOrders();
    await expect(page).toHaveURL(/\/admin\/orders/);
    // Orders page should load without error
    await expect(page.getByRole("heading").first()).toBeVisible({ timeout: 10_000 });
  });

  test("TC-UI-113 | non-admin user is redirected away from /admin", async ({ page }) => {
    // Clear admin token and set no token
    await page.evaluate(() => localStorage.removeItem("azmart_token"));
    await page.goto("/admin");
    await page.waitForLoadState("networkidle");
    // Should be redirected to login or home — not allowed to stay on /admin
    await expect(page).not.toHaveURL(/\/admin$/, { timeout: 10_000 });
  });

  test("TC-UI-114 | admin settings page is accessible", async ({ page }) => {
    await page.goto("/admin/settings");
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveURL(/\/admin\/settings/);
    await expect(page.getByRole("heading").first()).toBeVisible();
  });
});
