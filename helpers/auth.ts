import { APIRequestContext, BrowserContext, Page } from "@playwright/test";
import { API_URL, ADMIN_EMAIL, ADMIN_PASSWORD } from "../config/env";

export interface LoginResponse {
  access_token: string;
  token_type:   string;
  user: {
    id:         number;
    email:      string;
    full_name:  string;
    role:       string;
    is_active:  boolean;
  };
}

export async function loginViaApi(
  request: APIRequestContext,
  email:   string,
  password: string
): Promise<LoginResponse> {
  const res = await request.post(`${API_URL}/auth/login`, {
    data: { email, password },
  });
  if (!res.ok()) {
    throw new Error(`Login failed for ${email}: ${res.status()} ${await res.text()}`);
  }
  return res.json() as Promise<LoginResponse>;
}

export async function getAdminToken(request: APIRequestContext): Promise<string> {
  const { access_token } = await loginViaApi(request, ADMIN_EMAIL, ADMIN_PASSWORD);
  return access_token;
}

export async function getAuthHeaders(
  request: APIRequestContext,
  email:   string,
  password: string
): Promise<Record<string, string>> {
  const { access_token } = await loginViaApi(request, email, password);
  return {
    Authorization:  `Bearer ${access_token}`,
    "Content-Type": "application/json",
  };
}

export async function clearSession(page: Page) {
  await page.context().clearCookies();
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
}

/** Inject a JWT into localStorage so the UI treats the user as logged in.
 *  AZMart stores the raw token under "azmart_token"; fetchMe() on mount
 *  picks it up and hydrates the auth store. */
export async function injectAuthToken(context: BrowserContext, token: string) {
  await context.addInitScript(
    (t: string) => { localStorage.setItem("azmart_token", t); },
    token
  );
}
