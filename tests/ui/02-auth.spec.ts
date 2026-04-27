import { test, expect } from "@playwright/test";
import { LoginPage }    from "../../pages/LoginPage";
import { RegisterPage } from "../../pages/RegisterPage";
import { createTestUser, deleteTestUser } from "../../helpers/data-factory";
import { clearSession } from "../../helpers/auth";
import { INVALID_CREDENTIALS, SQL_INJECTION_PAYLOADS, TEST_USER } from "../../fixtures/users";

test.describe("02 — Authentication", () => {
  test.beforeEach(async ({ page }) => {
    await clearSession(page);
  });

  // ── Registration ─────────────────────────────────────────────────────────

  test.describe("Group 1 — Registration", () => {
    test("TC-UI-010 | new user can register and is redirected away from /register", async ({ page, request }) => {
      const email = `qa_reg_${Date.now()}@azmart-qa.test`;
      const reg   = new RegisterPage(page);
      await reg.goto();
      await reg.register("QA Register", email, "RegPass@123");
      await reg.assertRegistrationSucceeded();
    });

    test("TC-UI-011 | duplicate email shows error", async ({ page, request }) => {
      const reg = new RegisterPage(page);
      await reg.goto();
      // TEST_USER is a seeded account — registering again should fail
      await reg.register(TEST_USER.fullName, TEST_USER.email, TEST_USER.password);
      await reg.assertErrorVisible();
    });

    test("TC-UI-012 | short password shows validation error", async ({ page }) => {
      const reg = new RegisterPage(page);
      await reg.goto();
      await reg.register("Short Pass", `short_${Date.now()}@qa.test`, "123");
      // Either client-side validation or server 422
      const errorVisible = await page
        .locator(".text-red-500, [role='alert']")
        .first()
        .isVisible()
        .catch(() => false);
      expect(errorVisible).toBeTruthy();
    });
  });

  // ── Login ─────────────────────────────────────────────────────────────────

  test.describe("Group 2 — Login", () => {
    test("TC-UI-020 | valid credentials redirect to home or dashboard", async ({ page }) => {
      const login = new LoginPage(page);
      await login.goto();
      await login.login(TEST_USER.email, TEST_USER.password);
      await login.assertRedirectedAwayFromLogin();
    });

    test("TC-UI-021 | wrong password shows error and stays on /login", async ({ page }) => {
      const login = new LoginPage(page);
      await login.goto();
      await login.login(TEST_USER.email, "Wrong@Pass999");
      await login.assertStillOnLoginPage();
      await login.assertErrorVisible();
    });

    test("TC-UI-022 | non-existent user shows error", async ({ page }) => {
      const login = new LoginPage(page);
      await login.goto();
      await login.login("ghost@nobody.com", "SomePass@1");
      await login.assertErrorVisible();
    });

    test("TC-UI-023 | empty form submission does not navigate", async ({ page }) => {
      const login = new LoginPage(page);
      await login.goto();
      await login.submitButton.click({ force: true });
      await login.assertStillOnLoginPage();
    });
  });

  // ── Security ──────────────────────────────────────────────────────────────

  test.describe("Group 3 — Security", () => {
    for (const payload of SQL_INJECTION_PAYLOADS) {
      test(`TC-UI-030 | SQL injection in email field is rejected: "${payload.slice(0, 30)}"`, async ({ page }) => {
        const login = new LoginPage(page);
        await login.goto();
        // force:true bypasses the browser's email-format validation
        await login.emailInput.fill(payload, { force: true });
        await login.passwordInput.fill("IrrelevantPass@1");
        await login.submitButton.click({ force: true });
        // Must not land on an authenticated page
        await expect(page).not.toHaveURL(/\/account|\/admin/);
      });
    }
  });

  // ── Logout ────────────────────────────────────────────────────────────────

  test.describe("Group 4 — Logout", () => {
    test("TC-UI-040 | logged-in user can log out and session is cleared", async ({ page }) => {
      const login = new LoginPage(page);
      await login.goto();
      await login.login(TEST_USER.email, TEST_USER.password);
      await login.assertRedirectedAwayFromLogin();

      // Click the profile button then logout
      await page.getByRole("button", { name: /sara|account|profile/i }).first().click();
      await page.getByRole("menuitem", { name: /log out|logout|sign out/i }).click();
      await page.waitForLoadState("networkidle");

      // Token should be gone — navigating to /account/orders should redirect to login
      await page.goto("/account/orders");
      await expect(page).toHaveURL(/\/login/, { timeout: 10_000 });
    });
  });
});
