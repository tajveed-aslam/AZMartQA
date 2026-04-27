# AI-First SDLC Approach

**Project:** AZMart Automation Framework  
**Date:** April 2026

---

## What is AI-First SDLC?

AI-First SDLC is an approach to software development and testing where AI assistance is used as a first-class tool throughout the development lifecycle — not just for code generation, but for planning, architecture decisions, test design, documentation, and review.

In this project, Claude (Anthropic's AI assistant) was used as an active collaborator from the first line of the framework to the final documentation.

---

## How AI Was Used in This Project

### 1. Framework Architecture & Design
AI was used to evaluate the tradeoff between having separate Python (pytest) and TypeScript (Playwright) test suites versus a unified Playwright-only framework. The decision to use Playwright for both UI and API tests was reached collaboratively — single framework, shared fixtures, no context switching.

### 2. Codebase Exploration
Before writing a single test, AI agents explored the AZMart source code (`D:\AZMart\backend\app\routers\`, `schemas\`, `models\`) to extract:
- Exact API endpoint paths
- Request/response shapes from Pydantic schemas
- Auth model (JWT stored as `azmart_token` in localStorage)
- Admin vs customer role enforcement in `get_admin_user` dependency

This ensured tests were written against the actual implementation, not guessed contracts.

### 3. Test Case Design
The test cases were designed using AI to:
- Identify **positive paths** (happy flows)
- Identify **negative paths** (wrong credentials, missing fields, insufficient stock)
- Identify **authorization boundaries** (customer trying admin endpoints)
- Identify **security cases** (SQL injection, XSS payloads, user enumeration)
- Identify **state isolation concerns** (SQLite write contention, Zustand localStorage hydration)

### 4. Page Object Model Generation
AI generated all 11 POM classes by reading the actual Next.js component source code to identify real DOM selectors — using accessible locators (`getByRole`, `getByLabel`, `getByText`) rather than fragile CSS selectors.

### 5. Test Data Strategy
The `data-factory.ts` helper was designed with AI guidance to address:
- Test isolation via ephemeral user creation/deletion
- SQLite sequential execution constraint
- The pattern of injecting a JWT into localStorage to bypass full UI login flows in tests that don't need to test login itself

### 6. Documentation
All three documentation files (test-strategy.md, test-plan.md, rtm.md) were generated with AI based on the actual test suite — the RTM was traced from the source code features to the test IDs, not invented.

---

## Benefits Observed

| Activity                  | Traditional Approach    | AI-First Approach             |
|---------------------------|-------------------------|-------------------------------|
| API contract understanding | Manual code reading      | AI explorer agents in parallel |
| POM creation              | Manual DOM inspection   | Generated from component source|
| Test case coverage         | Analyst brainstorming   | Systematic gap analysis        |
| Documentation             | Written after the fact  | Generated alongside tests      |
| Architecture decisions    | Solo judgment           | Collaborative evaluation       |

---

## Limitations & Human Judgment Applied

AI assistance does not replace the need for human judgment. The following decisions required manual review and correction:

- **Selector accuracy:** Initial locator suggestions were reviewed against the live app and adjusted for the specific Tailwind CSS class patterns used
- **Test sequencing:** The order of test execution was manually considered to avoid state leakage between specs
- **Security test coverage:** The decision on which injection payloads are meaningful for this app was made by the engineer, not auto-generated
- **Exit criteria:** Pass/fail thresholds were set based on understanding the business criticality of each flow

---

## Conclusion

AI-First SDLC significantly accelerated the creation of this framework — a production-quality test suite with ~107 test cases, 11 page objects, comprehensive documentation, and an RTM was built in a single session. The key is treating AI as a collaborator that requires direction, not a replacement that runs autonomously.
