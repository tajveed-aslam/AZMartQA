import { ADMIN_EMAIL, ADMIN_PASSWORD, TEST_USER_EMAIL, TEST_USER_PASSWORD, TEST_USER2_EMAIL, TEST_USER2_PASSWORD } from "../config/env";

export const ADMIN_USER = {
  email:    ADMIN_EMAIL,
  password: ADMIN_PASSWORD,
  role:     "admin",
} as const;

export const TEST_USER = {
  email:    TEST_USER_EMAIL,
  password: TEST_USER_PASSWORD,
  fullName: "Sara Khan",
  role:     "customer",
} as const;

export const TEST_USER2 = {
  email:    TEST_USER2_EMAIL,
  password: TEST_USER2_PASSWORD,
  fullName: "Ali Hassan",
  role:     "customer",
} as const;

export const INVALID_CREDENTIALS = [
  { email: "admin@azmart.pk",     password: "WrongPassword1!",  label: "wrong password for real user" },
  { email: "nobody@azmart.pk",    password: "SomePass@123",     label: "non-existent user" },
  { email: "bad-email",           password: "SomePass@123",     label: "malformed email" },
] as const;

// force:true bypasses HTML5 email validation so these reach the server
export const SQL_INJECTION_PAYLOADS = [
  "admin'--",
  "' OR '1'='1",
  "'; DROP TABLE users; --",
] as const;

export const XSS_PAYLOADS = [
  "<script>alert('xss')</script>@test.com",
  "\" onmouseover=\"alert(1)\"@x.com",
] as const;
