# Playwright – Demo Web Shop (work sample)

Page Object Model + components, custom **fixtures**, and scenario coverage for [Tricentis Demo Web Shop](https://demowebshop.tricentis.com/).

## Setup

```bash
npm install
npx playwright install
```

## Run tests

```bash
npm test
# or
npx playwright test --project=chromium
```

## Global setup (E2E login)

`playwright.global-setup.ts` registers a **new customer** and saves `playwright/.auth/customer.json` so E2E tests can use `test.use({ storageState })` without filling the login form.

- Folder `playwright/.auth/` is gitignored (see `.gitignore`).
- On CI, global setup runs once before tests (see `playwright.config.ts` → `globalSetup`).

## Visual regression

First time (or after UI changes):

```bash
npm run test:update-snapshots
```

Snapshots are stored under `tests/**` next to specs (per Playwright defaults).

## Scenarios (by file)

| Area | File | Notes |
|------|------|--------|
| E2E checkout | `tests/e2e-checkout-happy-path.spec.ts` | Logged-in flow through OPC to **Confirm order** + header cart still shows items (final **Place order** on live demo is brittle — see `CheckoutPage.placeOrder()` / `expectOrderCompleted()`). |
| Hybrid API + UI | `tests/hybrid-cart-api.spec.ts` | `page.request` + cart UI assertions. |
| Data-driven registration | `tests/registration-data-driven.spec.ts` | `@faker-js/faker` + serial `beforeAll` for duplicate-email case. |
| Visual | `tests/visual-product-detail.spec.ts` | Chromium-only; desktop + mobile viewports. |
| Network mock | `tests/mock-network-edge.spec.ts` | `page.route` for 500 / image abort. |
| Smoke POM | `tests/sampleTests.spec.ts` | Search + cart + guest checkout redirect. |

## Manual follow-ups

1. **Full order completion**: If you need `expectOrderCompleted()` green on the live site, tune `CheckoutPage` (payment method, OPC button IDs) when the demo changes.
2. **GitHub Actions**: Ensure the workflow runs `npx playwright install --with-deps` and that global setup can reach the public demo URL.
