# AZMart — Automation Framework

Playwright-based test automation suite for the [A&Z Mart](https://github.com/tajveedaslam-1992/azmart-ecommerce) e-commerce platform.  
Covers ~107 test cases across **9 UI specs** and **7 API specs** using a single TypeScript/Playwright framework.

---

## Stack

| Tool         | Purpose                              |
|--------------|--------------------------------------|
| Playwright   | UI browser automation + API testing  |
| TypeScript   | Type-safe test authoring             |
| dotenv       | Environment-driven configuration     |

---

## Project Structure

```
D:\AZMart-QA\
├── playwright.config.ts     # Single config: ui + api projects
├── config/env.ts            # All URLs and credentials (env-driven)
├── pages/                   # Page Object Models (11 pages)
├── helpers/                 # auth.ts, data-factory.ts
├── fixtures/                # users.ts, products.ts (test data constants)
├── tests/
│   ├── ui/                  # 9 E2E specs (browser)
│   └── api/                 # 7 API specs (no browser)
└── docs/
    ├── test-strategy.md
    ├── test-plan.md
    ├── rtm.md               # Requirements Traceability Matrix
    └── ai-sdlc/             # AI-First SDLC documentation
```

---

## Prerequisites

1. AZMart backend running: `uvicorn app.main:app --reload` at `http://localhost:8000`
2. AZMart frontend running: `npm run dev` at `http://localhost:3000`
3. Database seeded: `python -m app.seed` (from `D:\AZMart\backend`)

---

## Setup

```bash
cd D:\AZMart-QA
npm install
npx playwright install chromium
cp .env.example .env   # Already pre-filled with local defaults
```

---

## Running Tests

```bash
# Full suite (UI + API)
npm test

# API only (fast — no browser)
npm run test:api

# UI only
npm run test:ui

# Headed mode (watch the browser)
npm run test:headed

# Open HTML report
npm run test:report
```

---

## Test Accounts (seeded)

| Role     | Email              | Password   |
|----------|--------------------|------------|
| Admin    | admin@azmart.pk    | Admin@123  |
| Customer | sara@example.com   | Sara@1234  |
| Customer | ali@example.com    | Ali@12345  |

---

## Documentation

| Document                         | Description                         |
|----------------------------------|-------------------------------------|
| [Test Strategy](docs/test-strategy.md) | Testing pyramid, tools, scope, CI  |
| [Test Plan](docs/test-plan.md)   | Objectives, environment, exit criteria |
| [RTM](docs/rtm.md)               | Feature → test case traceability    |
| [AI Approach](docs/ai-sdlc/ai-approach.md) | How AI was used in this project |
