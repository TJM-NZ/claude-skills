# End-to-End Tests

E2E tests drive the real application through a real browser (or client) the way a user does. They are the only tests that prove the whole system works together, and the slowest and most fragile. Spend them where nothing cheaper can see the failure.

## What belongs in E2E

- The few journeys the product exists for (sign up and first action, log in, checkout or core transaction, key creation flow)
- Smoke checks after deploy: the app loads, a user can log in, the main page renders data
- Flows crossing systems that integration tests can't join (auth provider redirect, payment redirect, email link)
- Browser-only behaviour: routing, client-side state, focus, file upload/download, real rendering

**Not E2E:** edge cases and validation permutations (unit/integration), API contracts, pure logic, visual regression of every page (a dedicated visual tool), accessibility audits (`accessibility`, though an automated axe check inside a key journey is cheap).

A suite of 500 E2E tests is usually a pyramid inverted. Tens of well-chosen journeys beat hundreds of fragile ones.

## Detect the tool

```bash
grep -rniE "playwright|cypress|selenium|webdriver|puppeteer|testcafe|detox|maestro|appium" package.json pyproject.toml requirements*.txt pom.xml 2>/dev/null | head
find . -maxdepth 3 \( -name "playwright.config.*" -o -name "cypress.config.*" \) -not -path "*/node_modules/*" | head
```

Follow the project's tool. If choosing one, Playwright is a common default for web (multi-browser, auto-waiting, traces); Cypress is also widely used. Mobile and desktop apps use their own tools (Detox, Maestro, Appium).

## Locators: find elements as users do

Most flakiness and breakage comes from locators. In order of preference:

1. **Role + accessible name:** `getByRole('button', { name: 'Add to cart' })`
2. **Label / placeholder / alt text:** `getByLabel('Email')`
3. **Visible text** for stable, non-translated content
4. **Test ID** (`data-testid`) when there's no stable accessible name, added deliberately
5. CSS or XPath only as a last resort

Avoid class names tied to styling, positional selectors (`nth(3)`), long DOM paths, and auto-generated IDs. Role-based locators double as an accessibility check: if no role/name finds the control, a screen-reader user may not find it either.

## Waiting and assertions

Never use fixed sleeps (`waitForTimeout(2000)`, `cy.wait(500)`). They are slow when the app is quick and flaky when it is slow.
- Use **auto-waiting actions** and **web-first assertions** that retry until a condition holds or a timeout: `await expect(locator).toBeVisible()`, `toHaveText`, `toHaveURL`.
- Wait for the specific thing that signals readiness: a URL change, a response (`waitForResponse`), an element state. Not "a bit".
- Don't assert on a value you read once (`expect(await locator.textContent())...`); use the retrying form.
- Network-dependent steps: wait on the response or UI result, not the clock.

## Isolation and state

- Each test gets its own browser context (clean cookies and storage) and **creates the data it needs**.
- **Arrange through APIs or database seeding, not the UI.** Setting up preconditions by clicking through ten screens is slow and makes tests depend on features they aren't about. Use the UI only for the journey under test.
- No test depends on another test's data or order. Tests must pass in parallel and in any order.
- Clean up or use unique data (unique emails, IDs) so reruns don't collide.
- A test-only seeding endpoint, if used, must be impossible to enable in production (build-time exclusion and a secret), not just hidden behind an environment variable that could be set.

## Authentication

Don't log in through the UI for every test.
- Log in once in a setup step (UI or API) and reuse saved browser state (Playwright `storageState`, Cypress `cy.session`).
- Keep one test that exercises the real login flow end to end.
- Use dedicated test accounts and secrets from CI configuration, never real user accounts, and keep credentials out of the repo. Test accounts need limited permissions; roles that matter get their own saved state.
- For third-party sign-in (SSO, OAuth), avoid automating the provider's UI against a live account; use a test tenant, a mocked provider, or a token injected through a test hook.

## Third parties and the network

E2E against live payment, email or analytics providers is fragile and can cost money or send real messages. Use provider test modes, local stubs, or request interception for third-party calls, and keep one clearly labelled, rarely run test for the real integration if needed.

## Stability practices

- Run against an environment you control (local, preview or dedicated test), never against production with real data.
- Configure **retries only in CI** (one or two) and treat a retry-pass as a flaky-test report, not success (`flaky.md`). Retries hide problems if nobody reads them.
- Capture a **trace/video/screenshot on failure** (for example Playwright `trace: 'on-first-retry'`), not on every run.
- Run in parallel with isolated data; keep each test short and focused on one journey.
- Base URL and credentials from configuration, not hard-coded.
- Pin the browser versions used in CI (a browser update can change behaviour).
- Keep the suite fast: set a time budget, and move checks down the pyramid when it grows.

## Example (Playwright shape)

```ts
test('signed-in user completes checkout', async ({ page, request }) => {
  const { sku } = await seedProduct(request)            // arrange via API
  await page.goto(`/products/${sku}`)
  await page.getByRole('button', { name: 'Add to cart' }).click()
  await page.getByRole('link', { name: 'Checkout' }).click()
  await page.getByLabel('Card number').fill('4242 4242 4242 4242')   // provider test card
  await page.getByRole('button', { name: 'Pay now' }).click()
  await expect(page.getByRole('heading', { name: 'Order confirmed' })).toBeVisible()
})
```

Cypress equivalents use `cy.session`, `@testing-library/cypress` for role/label queries, and `cy.intercept` to stub or await network calls.

## Anti-patterns

- Fixed waits and "just to be safe" sleeps
- CSS-class, XPath and index locators
- UI-driven setup in every test
- Logging in through the form in every test
- Tests that share accounts or data and fail in parallel
- Calling real third-party services
- One enormous test covering the whole product
- Unconditional screenshots and video for every run
- Retries enabled locally and never reviewed in CI
