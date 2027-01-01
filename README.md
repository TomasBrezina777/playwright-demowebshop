# Demo Web Shop: test automation with Playwright

[![Playwright Tests](https://github.com/TomasBrezina777/playwright-demowebshop/actions/workflows/playwright.yml/badge.svg)](https://github.com/TomasBrezina777/playwright-demowebshop/actions/workflows/playwright.yml)

**[Latest test report](https://tomasbrezina777.github.io/playwright-demowebshop/)**, published from `master` after every run.

Automated tests for the [Tricentis Demo Web Shop](https://demowebshop.tricentis.com/), a public nopCommerce store. Written in TypeScript with [Playwright](https://playwright.dev/), covering the shop through its UI and its HTTP endpoints.

## Quick start

Requires Node.js 22 or newer.

```bash
npm ci
npx playwright install
npm test
```

| Command               | Runs                               |
| --------------------- | ---------------------------------- |
| `npm test`            | everything except visual tests     |
| `npm run test:smoke`  | critical journeys in all browsers  |
| `npm run test:api`    | HTTP tests only, no browser needed |
| `npm run test:e2e`    | full regression in Chromium        |
| `npm run test:visual` | screenshot comparison              |
| `npm run test:ui`     | Playwright UI mode                 |
| `npm run report`      | opens the last HTML report         |
| `npm run check`       | type check, lint and format check  |

Set `BASE_URL` to test another installation of the shop.

## What is covered

| Area                        | Scenarios                                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------------ |
| **Checkout**                | purchase from search to order history, payment fees, address validation, login required    |
| **Cart**                    | add, update, remove, totals, coupon, shipping estimate, terms of service, mini cart        |
| **Account**                 | registration, login, logout, password recovery, profile, addresses, re-order               |
| **Catalog**                 | categories, sorting, price filter, paging, list view, search, suggestions, advanced search |
| **Products**                | configurable product pricing, mandatory options, gift cards, products not for sale         |
| **Wishlist and comparison** | add, move to cart, remove, compare, clear                                                  |
| **HTTP endpoints**          | cart rules and quantity limits, suggestions, states, access control                        |
| **Resilience**              | server error, lost connection, repeated clicks, missing images                             |
| **Accessibility**           | WCAG A/AA scan of 8 pages with axe, fails on any defect not in the known baseline          |
| **Mobile**                  | collapsed menu, add to cart, no horizontal overflow                                        |
| **Visual**                  | product detail and login page, desktop and mobile width                                    |

Chromium runs the full regression. Firefox and WebKit run the `@smoke` journeys, which is where a browser difference would hurt most.

## Design decisions

- **Every test is independent.** The shop stores carts per customer on the server, so sharing one account would make parallel tests interfere. The `customer` fixture registers a fresh account for each test that needs one.
- **Arrange over HTTP, act in the UI.** Accounts and cart contents are prepared through `ShopApi`, which shares cookies with the browser. Only the behaviour under test goes through the UI.
- **Page objects expose locators and actions.** Assertions stay in the tests, apart from waiting for a step to finish.
- **Prices are compared in integer cents**, never as floating point numbers.
- **Known defects are explicit.** They are marked with `test.fail()`, so the test turns red as soon as the shop is fixed.
- **A polite guest.** Workers are limited, forms that would message the operators are only tested for validation, and no card data is entered.

```text
src/
  api/        HTTP client for the shop's endpoints
  data/       product catalog, customer and address builders
  fixtures/   Playwright fixtures wiring everything together
  pages/      page objects and shared components
tests/
  api/  e2e/  a11y/  resilience/  mobile/  visual/
```

## Findings

Defects in the shop discovered while building this suite:

| Finding                                                                                               | Handling                                                                                                                     |
| ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Searching for text with HTML tags, such as `<b>laptop</b>`, ends on an "internal error occurred" page | `test.fail()` in `search.spec.ts`                                                                                            |
| Deleting a saved address never completes: the request was still unanswered after 55 seconds           | Not automated, to avoid tying up a shared server                                                                             |
| Missing page language, form labels, select names, image alt text and link names (WCAG A)              | Known elements listed in `accessibility.spec.ts`; any other element or rule fails. The animated home page slider is excluded |

## Pipeline

[GitHub Actions](.github/workflows/playwright.yml) runs on every push and pull request to `master`, and nightly:

```mermaid
flowchart LR
  Q[Types, lint, format] --> A[API]
  Q --> C[Chromium, 2 shards]
  Q --> F[Firefox]
  Q --> W[WebKit]
  Q --> M[Mobile]
  Q --> V[Visual]
  A & C & F & W & M & V --> R[Merged report]
  R -.-> P[GitHub Pages]
```

The jobs are merged into one HTML report with traces of failed tests, plus a results table in the job summary.

- **The report** of every `master` run is published to [GitHub Pages](https://tomasbrezina777.github.io/playwright-demowebshop/). To enable this in a fork, set Pages to deploy from GitHub Actions and add the variable `PUBLISH_REPORT` with the value `true`.
- **Visual tests** compare against baselines for the operating system they run on. The pipeline uses the Linux ones, created by the _Update visual baselines_ workflow on the same runner image. The macOS ones are for local runs. After an intended change, run the workflow and `npm run test:visual:update`, and review the images before merging.
- **Dependabot** groups minor and patch updates into one pull request. Major updates come separately, so each can be judged on its own.
