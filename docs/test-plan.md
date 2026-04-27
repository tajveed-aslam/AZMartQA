# A&Z Mart — Test Plan

**Version:** 1.0  
**Date:** April 2026  
**Author:** Tajveed Aslam  
**Status:** Active

---

## 1. Introduction

### 1.1 Purpose
This test plan defines the testing activities for the A&Z Mart e-commerce platform. It covers the scope, objectives, test approach, and exit criteria for the Playwright automation suite.

### 1.2 Project Summary
A&Z Mart is a full-stack e-commerce application:
- **Frontend:** Next.js 14 (App Router), Tailwind CSS, Zustand, TanStack Query
- **Backend:** FastAPI, SQLAlchemy, SQLite, JWT authentication
- **Features:** Product catalogue, cart, checkout (COD), order tracking, admin CRUD, currency conversion, AI chatbot

---

## 2. Test Objectives

1. Validate all critical customer journeys end-to-end (register → browse → cart → checkout → order tracking)
2. Verify all API endpoints return correct status codes, response shapes, and enforce authentication/authorization
3. Confirm admin-only operations are inaccessible to customer accounts
4. Validate input validation and error handling (missing fields, invalid data, duplicate accounts)
5. Verify security — SQL injection and XSS payloads are rejected

---

## 3. Features to be Tested

### 3.1 UI / End-to-End
| # | Feature                  | Spec File             | TC Count |
|---|--------------------------|----------------------|----------|
| 1 | Homepage                 | 01-homepage.spec.ts  | 6        |
| 2 | Authentication           | 02-auth.spec.ts      | 9        |
| 3 | Product Listing & Detail | 03-products.spec.ts  | 7        |
| 4 | Shopping Cart            | 04-cart.spec.ts      | 5        |
| 5 | Checkout                 | 05-checkout.spec.ts  | 4        |
| 6 | Order History & Detail   | 06-orders.spec.ts    | 5        |
| 7 | Currency Selector        | 07-currency.spec.ts  | 4        |
| 8 | Admin Panel              | 08-admin.spec.ts     | 5        |
| 9 | Responsive Layout        | 09-responsive.spec.ts| 5        |
| **Total** |                 |                      | **50**   |

### 3.2 API Integration
| # | Endpoint Group  | Spec File            | TC Count |
|---|-----------------|---------------------|----------|
| 1 | Authentication  | 01-auth.spec.ts     | 13       |
| 2 | Products        | 02-products.spec.ts | 12       |
| 3 | Categories      | 03-categories.spec.ts| 4       |
| 4 | Cart            | 04-cart.spec.ts     | 7        |
| 5 | Orders          | 05-orders.spec.ts   | 7        |
| 6 | Admin           | 06-admin.spec.ts    | 8        |
| 7 | Settings        | 07-settings.spec.ts | 6        |
| **Total** |          |                     | **57**   |

**Grand Total: ~107 test cases**

---

## 4. Features NOT to be Tested

| Feature                  | Reason Excluded                                     |
|--------------------------|-----------------------------------------------------|
| Email notifications      | SMTP credentials not configured in test environment |
| AI chatbot responses     | Non-deterministic; response quality is subjective   |
| File upload (images)     | Requires multipart/form-data; separate manual check |
| Payment processing       | COD only — no payment gateway to test               |
| Unit tests               | Out of scope for this portfolio phase               |
| Load / performance       | SQLite not suited for load testing                  |

---

## 5. Test Environment Setup

### Prerequisites
```bash
# Terminal 1 — Start backend
cd D:\AZMart\backend
pip install -r requirements.txt
python -m app.seed          # Seed test users and products
uvicorn app.main:app --reload --port 8000

# Terminal 2 — Start frontend
cd D:\AZMart\frontend
npm install
npm run dev                 # Runs on http://localhost:3000

# Terminal 3 — Run tests
cd D:\AZMart-QA
npm install
npx playwright install chromium
npx playwright test
```

### Test Accounts (seeded)
| Account         | Email                | Password    | Role     |
|-----------------|----------------------|-------------|----------|
| Admin           | admin@azmart.pk      | Admin@123   | admin    |
| Customer 1      | sara@example.com     | Sara@1234   | customer |
| Customer 2      | ali@example.com      | Ali@12345   | customer |

---

## 6. Entry Criteria

Tests should only run when:
- Backend API is responding at `http://localhost:8000` (check: `GET /` returns `{"status": "ok"}`)
- Frontend is running at `http://localhost:3000`
- Database is seeded (admin + 2 customer accounts exist)
- `npm install` and `npx playwright install` completed in `D:\AZMart-QA`

---

## 7. Exit Criteria

| Condition                     | Requirement                      |
|-------------------------------|----------------------------------|
| API test suite                | 100% pass rate                   |
| UI critical paths (auth, cart, checkout, orders) | 100% pass rate |
| UI non-critical (homepage, responsive) | ≥ 90% pass rate          |
| No blocking issues open       | All P1 defects resolved          |

---

## 8. Test Execution

```bash
# Full suite
npx playwright test

# API only (fast — no browser launch)
npx playwright test tests/api --project=api

# UI only
npx playwright test tests/ui --project=ui

# Single spec
npx playwright test tests/ui/02-auth.spec.ts

# Open HTML report
npx playwright show-report
```

---

## 9. Defect Management

Defects found during test execution are logged as GitHub Issues in the `azmart-automation` repository with the following labels:
- `P1-blocker` — prevents core functionality (auth, checkout)
- `P2-major` — significant functionality broken
- `P3-minor` — cosmetic or edge-case issue

---

## 10. Risks & Mitigations

| Risk                                    | Mitigation                                              |
|-----------------------------------------|---------------------------------------------------------|
| SQLite write contention with parallel tests | `workers: 1` in playwright.config.ts              |
| Flaky UI tests due to hydration timing  | `waitForLoadState("networkidle")` + `injectAuthToken` bypasses full login |
| Seeded data modified by tests           | Test-specific users created/deleted per test via `data-factory.ts` |
| Next.js cold start delays               | First test navigates to `/` with long timeout; subsequent tests are warm |
