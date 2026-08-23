# End-to-End Testing

E2E tests drive a real browser through real user journeys. They're the most expensive tests to write, run, and maintain — but they're the only tests that verify the whole system works together from the user's perspective.

## What belongs in E2E (and what doesn't)

**Good E2E candidates:**
- The 3–5 most critical user journeys (sign up → onboarding → first action, checkout flow, core feature use)
- Flows that cross multiple systems (auth + payment + email confirmation)
- Smoke tests — "does the app load and can a user log in?"

**Not for E2E:**
- Edge cases and error states (too slow and fragile — test at unit/integration level)
- Every permutation of a form (integration tests handle this better)
- Visual regression (use dedicated visual testing tools — Chromatic, Percy)
- API contract testing (integration tests are faster and more reliable)

A test suite with 500 E2E tests is doing it wrong. 20–50 well-chosen E2E tests covering critical paths is correct.

## Framework detection

```bash
# Playwright
grep -rn "playwright\|@playwright/test" package.json | head -5

# Cypress
grep -rn "cypress" package.json | head -5

# Testing Library (for component tests, not full E2E)
grep -rn "@testing-library" package.json | head -5
```

## Selector strategy

The most important E2E decision: how you find elements. Bad selectors make tests fragile.

**Priority order (most to least stable):**

1. **Role + accessible name** — mirrors how users and assistive tech interact
   ```ts
   page.getByRole('button', { name: 'Add to cart' })
   page.getByRole('textbox', { name: 'Email' })
   page.getByRole('link', { name: 'Sign in' })
   ```

2. **Label text** — for form inputs
   ```ts
   page.getByLabel('Email address')
   ```

3. **`data-testid`** — explicit test hooks, no semantics risk
   ```ts
   page.getByTestId('checkout-total')
   ```

4. **Text content** — for static text that won't change often
   ```ts
   page.getByText('Your order has been confirmed')
   ```

**Avoid:**
- CSS class names (`page.locator('.btn-primary')`) — change with every design update
- XPath (`page.$x('//div[@id="app"]//button[2]')`) — fragile, unreadable
- Index-based (`page.locator('button').nth(3)`) — breaks with any layout change
- `data-cy`, `data-test` — fine but `data-testid` is more standard

The benefit of accessibility-first selectors: if a test breaks because `getByRole('button', { name: 'Submit' })` can't find the element, it's likely an accessibility bug too.

## Playwright patterns

```ts
import { test, expect } from '@playwright/test'

test('user can complete checkout', async ({ page }) => {
  // Arrange — create test data via API (not through UI)
  await page.request.post('/api/test/seed', { data: { userId: 'test-user-1' } })

  // Act
  await page.goto('/products/widget')
  await page.getByRole('button', { name: 'Add to cart' }).click()
  await page.getByRole('link', { name: 'Checkout' }).click()
  await page.getByLabel('Card number').fill('4242 4242 4242 4242')
  await page.getByRole('button', { name: 'Pay now' }).click()

  // Assert
  await expect(page.getByRole('heading', { name: 'Order confirmed' })).toBeVisible()
})
```

### Authentication

Don't log in through the UI in every test — it's slow and tests the login flow unnecessarily.

```ts
// playwright.config.ts — save auth state once
setup('authenticate', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill('test@example.com')
  await page.getByLabel('Password').fill('test-password')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForURL('/dashboard')
  await page.context().storageState({ path: 'playwright/.auth/user.json' })
})

// Use it in tests
test.use({ storageState: 'playwright/.auth/user.json' })
```

### Waiting correctly

Never use `page.waitForTimeout(2000)` — it's an arbitrary sleep that makes tests slow and still flaky.

```ts
// Bad — arbitrary sleep
await page.waitForTimeout(2000)
await page.click('#submit')

// Good — wait for network, navigation, or element state
await page.waitForURL('/success')
await expect(page.getByRole('status')).toHaveText('Saved')
await page.waitForResponse('**/api/orders')
```

Playwright's auto-waiting handles most cases — it waits for elements to be visible and stable before interacting. Trust it.

## Cypress patterns

```ts
describe('checkout flow', () => {
  beforeEach(() => {
    cy.session('user', () => {
      cy.request('POST', '/api/auth/login', {
        email: 'test@example.com',
        password: 'test-password',
      }).then(({ body }) => {
        window.localStorage.setItem('auth-token', body.token)
      })
    })
  })

  it('completes a purchase', () => {
    cy.visit('/products/widget')
    cy.findByRole('button', { name: 'Add to cart' }).click()
    cy.findByRole('link', { name: 'Checkout' }).click()
    cy.findByLabelText('Card number').type('4242424242424242')
    cy.findByRole('button', { name: 'Pay now' }).click()
    cy.findByRole('heading', { name: 'Order confirmed' }).should('be.visible')
  })
})
```

Use `@testing-library/cypress` for `findByRole`, `findByLabel` etc. — same accessibility-first selectors as Playwright.

## Test data

**Create via API, not through UI.** Setting up preconditions by clicking through the UI is slow and makes tests depend on each other.

```ts
// Bad — creates a product through 8 UI clicks before testing checkout
await page.goto('/admin/products/new')
await page.fill('[name="title"]', 'Test Widget')
// ... 7 more steps

// Good — seed directly via API endpoint (or test-only DB route)
await page.request.post('/api/test/seed', {
  data: { products: [{ title: 'Test Widget', price: 9.99 }] }
})
```

Expose a test-only seeding endpoint gated behind `NODE_ENV === 'test'`. Delete it from production builds.

## Stability checklist

- No `cy.wait(2000)` or `page.waitForTimeout()` — use explicit conditions
- No shared state between tests — each test creates its own data
- No hardcoded port numbers — use base URL from config
- Run tests in parallel — ensure no test depends on another test's data
- Retry on flake — configure 1–2 retries in CI, not locally (flaky ≠ intermittent in CI)
- Test IDs (`data-testid`) are added when an element has no stable accessible name

## Anti-patterns

- Testing every page (smoke test the critical path; detailed tests belong lower in the pyramid)
- CSS selector `cy.get('.button.primary.checkout')` — breaks with every style refactor
- Clicking through the login form in every test — use session/auth state
- `cy.wait(500)` "just to be safe" — adds 500ms to every run for no benefit
- Tests that only work in a specific browser (run headless Chrome for CI; add Firefox/WebKit for critical paths)
- Screenshots in `afterEach` unconditionally — only capture on failure
