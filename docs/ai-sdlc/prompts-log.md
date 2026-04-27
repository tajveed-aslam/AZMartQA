# AI Prompts Log

**Project:** AZMart Automation Framework  
**Date:** April 2026

This file logs the key prompts and questions used during AI-assisted development of this framework, along with what each prompt produced. Useful for understanding the AI-First SDLC workflow.

---

## Phase 1 — Exploration

**Prompt:**
> "Explore the AZMart project at D:\AZMart. I need a comprehensive picture of existing test files, dependencies, git config, and folder structure."

**Output:** Confirmed zero existing test coverage, identified all 9 API routers, identified SQLite backend and Next.js 14 frontend, confirmed no Playwright config existed.

---

**Prompt:**
> "Read the AZMart routers (auth.py, orders.py, products.py, cart.py) and schemas. I need exact endpoint paths, request body shapes, and auth requirements."

**Output:** Extracted every endpoint path, Pydantic schema field names and types, auth dependency patterns (`get_current_user` vs `get_admin_user`), cart API structure (`/cart/add`, `/cart/{item_id}`, `DELETE /cart`), order creation flow.

---

**Prompt:**
> "Read lib/auth.ts in the frontend — how is the JWT stored?"

**Output:** Token stored under localStorage key `azmart_token`. Auth store uses `getToken()`/`setToken()` directly (no Zustand persist). This informed the `injectAuthToken()` helper design.

---

## Phase 2 — Framework Design

**Prompt:**
> "Should I use pytest for API tests (like the existing AppLauncherAPIMain) or use Playwright's request context to keep everything in one framework?"

**Output:** Decision to use Playwright for both. Rationale: shared fixtures, TypeScript type safety on responses, single reporter, no second Python virtualenv needed. Trade-off: lose pytest's marker system, but `test.describe` groups achieve the same organization.

---

## Phase 3 — Test Writing

**Prompt (for helpers/auth.ts):**
> "Write an auth helper that can log in via API, inject a JWT into localStorage, and clear session state. It must use the correct localStorage key 'azmart_token'."

**Output:** Initial draft used `azmart_auth` key — corrected after reading `lib/auth.ts` source. Final version uses `localStorage.setItem("azmart_token", t)` with `context.addInitScript`.

---

**Prompt (for data-factory.ts):**
> "Write a test data factory that creates ephemeral test users via POST /auth/register, returns the user object including the token, and cleans up via DELETE /admin/users/:id. Handle cleanup failures silently."

**Output:** `createTestUser()` / `deleteTestUser()` pattern with error swallowing in teardown.

---

**Prompt (for checkout test):**
> "TC-UI-083 needs to verify the full checkout flow. The problem is: the frontend cart (Zustand localStorage) and the server-side cart (SQLite) are separate. How should the test ensure both are populated?"

**Output:** Two-step approach — `detail.addToCart()` populates the Zustand localStorage cart (so the UI shows items), then a direct API call `POST /cart/add` populates the server-side cart (so the backend can create the order). Both steps are needed because the checkout button reads from the frontend store, but `POST /orders` reads from the database.

---

## Phase 4 — Documentation

**Prompt:**
> "Write a test strategy document that explains the testing pyramid decision (no unit tests), tools rationale, scope table, and CI integration approach. Base it on the actual test suite we just built."

**Output:** `docs/test-strategy.md` — includes the deliberate decision to skip unit tests with rationale, Playwright-for-API justification, and environment setup section.

---

**Prompt:**
> "Generate an RTM that maps every AZMart feature to its test case IDs. Use the actual TC IDs from the spec files."

**Output:** `docs/rtm.md` — 107 test cases mapped across all features, with a coverage summary table at the bottom.

---

## Key Lessons from AI-First Approach

1. **Read before writing.** The most important prompts were the exploration ones — understanding the actual source code before generating tests prevented incorrect endpoint assumptions.
2. **Correct as you go.** The `azmart_token` localStorage key correction is a good example — AI generates based on what it infers, humans verify against ground truth.
3. **State isolation is the hardest part.** More time was spent on data-factory patterns and the dual-cart problem than on any individual test case.
4. **Documentation is faster when done last.** Generating the RTM after the test IDs were known made it accurate, not speculative.
