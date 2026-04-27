# A&Z Mart — Test Strategy

**Version:** 1.0  
**Date:** April 2026  
**Author:** Tajveed Aslam  
**Project:** AZMart E-Commerce Platform (`D:\AZMart`)

---

## 1. Overview

This document defines the testing strategy for the A&Z Mart e-commerce application — a full-stack portfolio project built with Next.js 14 (frontend) and FastAPI + SQLite (backend).

The goal of this strategy is to validate all critical user journeys and API contracts using an automated Playwright framework, structured to demonstrate professional QA engineering practices.

---

## 2. Testing Pyramid

```
        ┌─────────────────────┐
        │   E2E UI Tests      │  ← Playwright (tests/ui/)
        │   9 spec files      │     Full browser, real frontend + backend
        ├─────────────────────┤
        │   API Tests         │  ← Playwright request context (tests/api/)
        │   7 spec files      │     HTTP layer, no browser, fast execution
        └─────────────────────┘
        (Unit tests out of scope — portfolio project)
```

**Rationale:** Unit tests are deliberately excluded from scope. The project goal is to demonstrate end-to-end and API integration testing skills. The pyramid is intentionally shallow — integration and E2E coverage gives the highest confidence return for a portfolio project.

---

## 3. Tools & Technology

| Layer       | Tool                     | Version  | Purpose                                  |
|-------------|--------------------------|----------|------------------------------------------|
| Test runner | Playwright               | ^1.44.0  | Both UI browser automation and API tests |
| Language    | TypeScript               | ^5.4.0   | Type-safe test authoring                 |
| Config      | dotenv                   | ^16.4.5  | Environment-driven configuration         |
| Reporting   | Playwright HTML reporter | built-in | Human-readable test reports              |
| CI output   | JUnit XML + JSON         | built-in | Machine-parseable for CI/CD pipelines    |

**Why Playwright for API tests?** Using a single framework for both UI and API tests reduces toolchain complexity, enables shared helpers/fixtures, and avoids maintaining two separate test projects.

---

## 4. Test Scope

### In Scope
| Feature                  | UI Tests | API Tests |
|--------------------------|----------|-----------|
| Homepage & Navigation    | ✅       | —         |
| User Registration        | ✅       | ✅        |
| User Login / Logout      | ✅       | ✅        |
| Product Listing & Search | ✅       | ✅        |
| Product Detail           | ✅       | ✅        |
| Shopping Cart            | ✅       | ✅        |
| Checkout & Order Placing | ✅       | ✅        |
| Order History & Detail   | ✅       | ✅        |
| Currency Selector        | ✅       | —         |
| Admin Dashboard          | ✅       | ✅        |
| Store Settings           | —        | ✅        |
| Responsive Layout        | ✅       | —         |
| Security (injection)     | ✅       | ✅        |

### Out of Scope
- Email notification delivery (SMTP is unconfigured in test environment)
- AI chatbot response quality (non-deterministic, keyword-based)
- Payment gateway (COD only, no payment processor)
- Performance / load testing
- Unit tests for React components or FastAPI services

---

## 5. Test Environment

| Component      | URL                       | Notes                             |
|----------------|---------------------------|-----------------------------------|
| Frontend       | http://localhost:3000     | `next dev` from `D:\AZMart\frontend` |
| Backend API    | http://localhost:8000     | `uvicorn app.main:app` from `D:\AZMart\backend` |
| Database       | SQLite (`azmart.db`)      | Seeded via `python -m app.seed`   |

**Setup prerequisites:**
1. Backend running: `cd D:\AZMart\backend && uvicorn app.main:app --reload`
2. Frontend running: `cd D:\AZMart\frontend && npm run dev`
3. Database seeded with test users: `admin@azmart.pk` / `Admin@123`, `sara@example.com` / `Sara@1234`

---

## 6. Test Data Strategy

- **Seeded data:** Admin user and two customer accounts are seeded via `seed.py`. Tests should not depend on their state being pristine.
- **Ephemeral data:** Each test that needs a clean user calls `createTestUser()` and `deleteTestUser()` in teardown.
- **Isolation:** Tests are sequential (`workers: 1`) to avoid SQLite write contention.
- **Cart state:** UI tests that need a logged-in cart use `injectAuthToken()` + direct API cart setup rather than driving the full login/add flow every time.

---

## 7. Test Naming Convention

```
TC-{LAYER}-{NUMBER} | brief description of what is being tested
```

- `TC-UI-xxx` — UI/E2E tests
- `TC-API-xxx` — API integration tests

Numbers are grouped by spec file (UI: 001–029 auth, 050–069 products, etc.)

---

## 8. CI/CD Integration

The framework is designed to run inside a Docker container or CI pipeline:

```bash
# Run all tests
npx playwright test

# API suite only (faster — no browser needed)
npx playwright test tests/api

# UI suite only
npx playwright test tests/ui

# With environment override
FRONTEND_URL=http://staging.azmart.pk API_URL=http://api.azmart.pk npx playwright test
```

All URLs and credentials are externalized to environment variables — no hardcoded values in test code.

---

## 9. Pass / Fail Criteria

- **Pass:** All tests in `tests/api/` pass. All `tests/ui/` critical path tests pass (auth, cart, checkout, orders).
- **Acceptable failures:** Responsive layout edge cases on test environments without exact viewport matching.
- **Blocking failures:** Any auth test, cart test, or checkout test failure — these represent core revenue paths.
