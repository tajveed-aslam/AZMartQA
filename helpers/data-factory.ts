import { APIRequestContext } from "@playwright/test";
import { API_URL } from "../config/env";
import { getAdminToken, loginViaApi } from "./auth";

export interface CreatedUser {
  id:       number;
  email:    string;
  password: string;
  fullName: string;
  token:    string;
}

let _counter = Date.now();
function uniqueEmail() {
  return `test_${++_counter}@azmart-qa.test`;
}

/** Create a fresh customer account and return its details + JWT */
export async function createTestUser(
  request: APIRequestContext,
  opts?: { email?: string; fullName?: string; password?: string }
): Promise<CreatedUser> {
  const email    = opts?.email    ?? uniqueEmail();
  const fullName = opts?.fullName ?? "Test User";
  const password = opts?.password ?? "TestPass@123";

  const res = await request.post(`${API_URL}/auth/register`, {
    data: { email, full_name: fullName, password },
  });
  if (!res.ok()) {
    throw new Error(`createTestUser failed: ${res.status()} ${await res.text()}`);
  }
  const body = await res.json();
  return { id: body.user.id, email, password, fullName, token: body.access_token };
}

/** Delete a user via the admin endpoint (swallows errors for cleanup robustness) */
export async function deleteTestUser(
  request:    APIRequestContext,
  userId:     number,
): Promise<void> {
  try {
    const adminToken = await getAdminToken(request);
    await request.delete(`${API_URL}/admin/users/${userId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
  } catch {
    // cleanup — swallow errors so test teardown never blocks
  }
}

/** Add a product to the server-side cart for a user (by token) */
export async function addProductToServerCart(
  request:   APIRequestContext,
  token:     string,
  productId: number,
  quantity = 1
): Promise<void> {
  const res = await request.post(`${API_URL}/cart/add`, {
    headers: { Authorization: `Bearer ${token}` },
    data:    { product_id: productId, quantity },
  });
  if (!res.ok()) {
    throw new Error(`addProductToServerCart failed: ${await res.text()}`);
  }
}

/** Clear the server-side cart for a user */
export async function clearServerCart(
  request: APIRequestContext,
  token:   string
): Promise<void> {
  await request.delete(`${API_URL}/cart`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

/** Get the first active product id from the API */
export async function getFirstProductId(request: APIRequestContext): Promise<number> {
  const res  = await request.get(`${API_URL}/products`);
  const body = await res.json();
  const items = body.items ?? body;
  if (!items?.length) throw new Error("No products found in the database");
  return items[0].id as number;
}
