import { test, expect } from "@playwright/test";
import { ADMIN_USER, TEST_USER, INVALID_CREDENTIALS } from "../../fixtures/users";
import { API_URL } from "../../config/env";

test.describe("API-01 — Authentication Endpoints", () => {
  test.describe("POST /auth/login", () => {
    test("TC-API-001 | valid credentials return 200 with access_token and user", async ({ request }) => {
      const res  = await request.post(`${API_URL}/auth/login`, {
        data: { email: ADMIN_USER.email, password: ADMIN_USER.password },
      });
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body).toHaveProperty("access_token");
      expect(body).toHaveProperty("user");
      expect(body.user.email).toBe(ADMIN_USER.email);
      expect(body.user.role).toBe("admin");
    });

    test("TC-API-002 | wrong password returns 401", async ({ request }) => {
      const res = await request.post(`${API_URL}/auth/login`, {
        data: { email: ADMIN_USER.email, password: "wrong_pass_999" },
      });
      expect(res.status()).toBe(401);
    });

    test("TC-API-003 | non-existent email returns 401", async ({ request }) => {
      const res = await request.post(`${API_URL}/auth/login`, {
        data: { email: "ghost@nobody.com", password: "SomePass@1" },
      });
      expect(res.status()).toBe(401);
    });

    test("TC-API-004 | missing email field returns 422", async ({ request }) => {
      const res = await request.post(`${API_URL}/auth/login`, {
        data: { password: "SomePass@1" },
      });
      expect(res.status()).toBe(422);
    });

    test("TC-API-005 | missing password field returns 422", async ({ request }) => {
      const res = await request.post(`${API_URL}/auth/login`, {
        data: { email: ADMIN_USER.email },
      });
      expect(res.status()).toBe(422);
    });

    test("TC-API-006 | user enumeration — same error for real vs fake user", async ({ request }) => {
      const realRes = await request.post(`${API_URL}/auth/login`, {
        data: { email: ADMIN_USER.email, password: "wrong" },
      });
      const fakeRes = await request.post(`${API_URL}/auth/login`, {
        data: { email: "definitely_not_real@qa.test", password: "wrong" },
      });
      // Both must be 401 — server must not distinguish real from fake users
      expect(realRes.status()).toBe(401);
      expect(fakeRes.status()).toBe(401);
    });
  });

  test.describe("POST /auth/register", () => {
    test("TC-API-010 | new user registration returns 200 with token", async ({ request }) => {
      const email = `api_reg_${Date.now()}@azmart-qa.test`;
      const res   = await request.post(`${API_URL}/auth/register`, {
        data: { email, full_name: "API Test User", password: "ApiPass@123" },
      });
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body).toHaveProperty("access_token");
      expect(body.user.email).toBe(email);
      expect(body.user.role).toBe("customer");
    });

    test("TC-API-011 | duplicate email returns 400", async ({ request }) => {
      const res = await request.post(`${API_URL}/auth/register`, {
        data: { email: ADMIN_USER.email, full_name: "Dup", password: "DupPass@123" },
      });
      expect(res.status()).toBe(400);
    });

    test("TC-API-012 | short full_name (< 2 chars) returns 422", async ({ request }) => {
      const res = await request.post(`${API_URL}/auth/register`, {
        data: { email: `short_${Date.now()}@qa.test`, full_name: "A", password: "ValidPass@1" },
      });
      expect(res.status()).toBe(422);
    });

    test("TC-API-013 | password shorter than 6 chars returns 422", async ({ request }) => {
      const res = await request.post(`${API_URL}/auth/register`, {
        data: { email: `short_${Date.now()}@qa.test`, full_name: "Valid Name", password: "abc" },
      });
      expect(res.status()).toBe(422);
    });
  });

  test.describe("GET /auth/me", () => {
    test("TC-API-020 | valid token returns current user profile", async ({ request }) => {
      const login = await request.post(`${API_URL}/auth/login`, {
        data: { email: ADMIN_USER.email, password: ADMIN_USER.password },
      });
      const { access_token } = await login.json();

      const res  = await request.get(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${access_token}` },
      });
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.email).toBe(ADMIN_USER.email);
    });

    test("TC-API-021 | no token returns 401", async ({ request }) => {
      const res = await request.get(`${API_URL}/auth/me`);
      expect(res.status()).toBe(401);
    });

    test("TC-API-022 | malformed token returns 401", async ({ request }) => {
      const res = await request.get(`${API_URL}/auth/me`, {
        headers: { Authorization: "Bearer this.is.not.a.real.token" },
      });
      expect(res.status()).toBe(401);
    });
  });
});
