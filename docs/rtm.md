# A&Z Mart — Requirements Traceability Matrix (RTM)

**Version:** 1.0 | **Date:** April 2026

Maps each product feature to its corresponding UI and API test cases.

---

## Customer-Facing Features

| Feature | Requirement | UI Test Cases | API Test Cases |
|---------|-------------|--------------|----------------|
| **Homepage** | Hero banner visible | TC-UI-001 | — |
| | All 5 categories displayed | TC-UI-002 | TC-API-050, TC-API-051, TC-API-052 |
| | Category click filters products | TC-UI-003 | TC-API-033 |
| | Featured products section | TC-UI-004 | — |
| | Store name in page title | TC-UI-005 | — |
| | Chatbot widget visible | TC-UI-006 | — |
| **User Registration** | Register with valid data | TC-UI-010 | TC-API-010 |
| | Duplicate email rejected | TC-UI-011 | TC-API-011 |
| | Short full_name rejected | — | TC-API-012 |
| | Weak password rejected | TC-UI-012 | TC-API-013 |
| **User Login** | Valid credentials → redirect | TC-UI-020 | TC-API-001 |
| | Wrong password → error | TC-UI-021 | TC-API-002 |
| | Non-existent user → error | TC-UI-022 | TC-API-003 |
| | Empty form stays on page | TC-UI-023 | TC-API-004, TC-API-005 |
| | User enumeration prevention | — | TC-API-006 |
| **User Session** | GET /auth/me returns profile | — | TC-API-020 |
| | No token → 401 | — | TC-API-021 |
| | Invalid token → 401 | — | TC-API-022 |
| | Logout clears session | TC-UI-040 | — |
| **Security** | SQL injection rejected | TC-UI-030 (×3) | — |
| **Product Listing** | Products page loads | TC-UI-050 | TC-API-030, TC-API-031 |
| | Search filters results | TC-UI-051 | TC-API-032 |
| | Empty search shows no-results | TC-UI-052 | TC-API-036 |
| | Category filter works | TC-UI-053, TC-UI-054 | TC-API-033 |
| | Pagination works | — | TC-API-034 |
| | Invalid page_size rejected | — | TC-API-035 |
| **Product Detail** | Clicking card navigates | TC-UI-060 | — |
| | Name, price, add-to-cart shown | TC-UI-061 | TC-API-040 |
| | Product image displayed | TC-UI-062 | — |
| | Non-existent ID → 404 | — | TC-API-041 |
| **Shopping Cart** | Empty cart message | TC-UI-070 | TC-API-061 |
| | Add item to cart | TC-UI-071 | TC-API-062 |
| | Cart persists in localStorage | TC-UI-072 | — |
| | Qty increment updates subtotal | TC-UI-073 | TC-API-063 |
| | Remove item → empty state | TC-UI-074 | TC-API-064 |
| | Unauthenticated cart → 401 | — | TC-API-060 |
| | Non-existent product → 404 | — | TC-API-066 |
| | No auth for cart/add | — | TC-API-065 |
| **Checkout** | Empty cart redirects | TC-UI-080 | — |
| | Unauthenticated → login prompt | TC-UI-081 | TC-API-070 |
| | Form validation errors | TC-UI-082 | TC-API-076 |
| | Successful order creation | TC-UI-083 | TC-API-072 |
| | COD notice displayed | TC-UI-084 | — |
| | Empty cart → 400 on API | — | TC-API-071 |
| **Order History** | No orders → empty state | TC-UI-090 | — |
| | Orders list shows placed order | TC-UI-091 | TC-API-073 |
| | Order detail shows timeline | TC-UI-092 | TC-API-074 |
| | New order has pending status | TC-UI-093 | — |
| | Back link returns to list | TC-UI-094 | — |
| | Other user's order → 404 | — | TC-API-075 |
| **Currency Selector** | PKR shown by default | TC-UI-100 | — |
| | Switch to USD updates prices | TC-UI-101 | — |
| | Selection persists on reload | TC-UI-102 | — |
| | Dropdown has ≥ 5 options | TC-UI-103 | — |
| **Responsive Layout** | Homepage no overflow on mobile | TC-UI-120 | — |
| | Mobile nav accessible | TC-UI-121 | — |
| | Products scrollable on mobile | TC-UI-122 | — |
| | Cart usable on mobile | TC-UI-123 | — |
| | Checkout fields tap-friendly | TC-UI-124 | — |

---

## Admin Features

| Feature | Requirement | UI Test Cases | API Test Cases |
|---------|-------------|--------------|----------------|
| **Admin Dashboard** | Stats cards visible | TC-UI-110 | TC-API-080 |
| | Non-admin blocked (403) | — | TC-API-081 |
| | Unauthenticated blocked (401) | — | TC-API-082 |
| | Non-admin UI redirect | TC-UI-113 | — |
| **Product CRUD** | Admin can create product | — | TC-API-090 |
| | Admin can update product | — | TC-API-091 |
| | Customer blocked from create | — | TC-API-092 |
| | Products table loads | TC-UI-111 | — |
| **Order Management** | Admin orders list | TC-UI-112 | TC-API-095 |
| **Store Settings** | Public GET /settings | — | TC-API-100, TC-API-101 |
| | PUT requires admin | — | TC-API-102, TC-API-103 |
| | Admin can update & verify | — | TC-API-104 |
| | Unknown fields ignored | — | TC-API-105 |
| | Admin settings page loads | TC-UI-114 | — |

---

## Coverage Summary

| Area | Total TCs | UI | API |
|------|-----------|-----|-----|
| Auth & Security | 22 | 10 | 12 |
| Products & Categories | 16 | 7 | 9 |
| Cart | 8 | 4 | 4 (partial — see spec) |
| Checkout & Orders | 13 | 7 | 6 |
| Admin | 10 | 4 | 6 |
| Currency & Responsive | 9 | 9 | 0 |
| Homepage | 6 | 6 | 0 |
| Settings | 6 | 1 | 5 |
| **Total** | **~107** | **~50** | **~57** |
