import * as dotenv from "dotenv";
dotenv.config();

export const FRONTEND_URL = process.env["FRONTEND_URL"] ?? "http://localhost:3000";
export const API_URL       = process.env["API_URL"]      ?? "http://localhost:8000";

export const ADMIN_EMAIL    = process.env["ADMIN_EMAIL"]    ?? "admin@azmart.pk";
export const ADMIN_PASSWORD = process.env["ADMIN_PASSWORD"] ?? "Admin@123";

export const TEST_USER_EMAIL    = process.env["TEST_USER_EMAIL"]    ?? "sara@example.com";
export const TEST_USER_PASSWORD = process.env["TEST_USER_PASSWORD"] ?? "Sara@1234";

export const TEST_USER2_EMAIL    = process.env["TEST_USER2_EMAIL"]    ?? "ali@example.com";
export const TEST_USER2_PASSWORD = process.env["TEST_USER2_PASSWORD"] ?? "Ali@12345";

export const ROUTES = {
  home:        "/",
  login:       "/login",
  register:    "/register",
  products:    "/products",
  cart:        "/cart",
  checkout:    "/checkout",
  orders:      "/account/orders",
  admin:       "/admin",
  adminOrders: "/admin/orders",
};

export const TIMEOUTS = {
  navigation:  15_000,
  assertion:   10_000,
  hydration:   5_000,
  api:         10_000,
};
