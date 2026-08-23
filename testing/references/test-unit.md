# Unit Testing

Unit tests verify a single unit of logic in isolation. They run fast, require no infrastructure, and are the cheapest tests to write and maintain. They should make up the majority of the test suite.

## What to unit test

**Good candidates:**
- Pure functions (input → output, no side effects)
- Business logic (calculations, transformations, validations, state machines)
- Utility functions with multiple edge cases
- Data mapping / serialization / parsing

**Not worth unit testing:**
- Framework wiring (that a route is registered, that a React component renders without crashing)
- Configuration (that an env var is read)
- Simple getters/setters with no logic
- Code that only makes sense as an integration test (a function that just calls the DB)

## Test structure: AAA

Every test should have exactly three sections:

```ts
it('returns zero when the cart is empty', () => {
  // Arrange — set up inputs
  const cart = { items: [] }

  // Act — call the thing being tested
  const total = calculateTotal(cart)

  // Assert — verify the outcome
  expect(total).toBe(0)
})
```

If the Arrange section is more than 5–6 lines, the function under test is probably doing too much, or a factory/builder is needed.

## Naming

A test name should read as a sentence describing behaviour:

```ts
// Bad — describes what it calls, not what it does
it('calculateTotal', () => { … })
it('test 1', () => { … })
it('works correctly', () => { … })

// Good — describes the behaviour and the scenario
it('returns zero when the cart is empty', () => { … })
it('applies the discount code to the subtotal, not the total', () => { … })
it('throws when the quantity is negative', () => { … })
```

Format: `[unit] [does X] when [condition]` or `[unit] throws/returns/calls [X] when [Y]`.

## One concept per test

A test that asserts five things is hiding four other tests. When it fails, you don't know which of the five things broke.

```ts
// Bad — multiple concepts in one test
it('processes the order', () => {
  const result = processOrder(order)
  expect(result.status).toBe('confirmed')
  expect(result.total).toBe(99.00)
  expect(result.emailSent).toBe(true)
  expect(result.inventoryReduced).toBe(true)
  expect(result.id).toBeDefined()
})

// Good — one concept each
it('sets status to confirmed', () => { … })
it('calculates the correct total', () => { … })
it('sends a confirmation email', () => { … })
```

## Isolation strategy

Unit tests should not cross boundaries. What counts as a boundary:
- Database / external storage
- HTTP calls / APIs
- File system
- Time (`Date.now()`, `new Date()`)
- Randomness (`Math.random()`)
- Environment variables

Mock at the boundary, not inside the unit. If you find yourself mocking the module under test, something is wrong.

```ts
// Bad — mocking internals of the unit being tested
jest.mock('./calculateDiscount') // this IS the thing we're testing

// Good — mocking the boundary the unit depends on
jest.mock('./database')
jest.mock('./emailService')
```

Inject dependencies rather than importing them directly — makes mocking straightforward:

```ts
// Hard to mock
function processOrder(order: Order) {
  const discount = db.getDiscount(order.userId) // direct import
  …
}

// Easy to test
function processOrder(order: Order, deps = { getDiscount: db.getDiscount }) {
  const discount = deps.getDiscount(order.userId)
  …
}
```

## Edge cases to always consider

For every function, test these before considering it done:

| Input type | Edge case |
|-----------|-----------|
| String | Empty string `""`, whitespace-only `"   "`, very long string |
| Number | `0`, negative, `Infinity`, `NaN`, floating point |
| Array | Empty `[]`, single item, very large |
| Object | Missing optional fields, null values where not expected |
| Async | Rejection, timeout, concurrent calls |
| Date | Epoch, leap year, DST boundary, past, far future |

## Assertion quality

```ts
// Bad — too loose, test would pass if function returns anything truthy
expect(result).toBeTruthy()

// Bad — tests the wrong thing (the mock was called, not what the function returned)
expect(mockSendEmail).toHaveBeenCalled()

// Good — asserts the specific value
expect(result.discountedTotal).toBe(81.00)

// Good — when testing errors, test the message too
await expect(fn()).rejects.toThrow('Quantity must be positive')
```

Use the most specific matcher available. `toBe` for primitives, `toEqual` for objects, `toStrictEqual` when undefined fields matter, `toMatchObject` when checking a subset.

## Framework-specific patterns

### Jest / Vitest
```ts
// Spy on a method without replacing it
const spy = jest.spyOn(emailService, 'send')
// later
expect(spy).toHaveBeenCalledWith(expect.objectContaining({ to: 'user@example.com' }))
spy.mockRestore()

// Mock a module
jest.mock('../lib/stripe', () => ({
  createPaymentIntent: jest.fn().mockResolvedValue({ id: 'pi_test' }),
}))
```

### pytest
```python
# Parametrize edge cases cleanly
@pytest.mark.parametrize("qty,expected", [
    (1, 10.00),
    (0, 0.00),
    (10, 100.00),
])
def test_line_total(qty, expected):
    assert calculate_line_total(price=10.00, quantity=qty) == expected
```

## Anti-patterns

- Testing that a function calls another function (test the outcome, not the mechanism)
- Assertions on mock call counts when the return value is what matters
- Shared mutable state between tests (always reset in `afterEach` or use `beforeEach` setup)
- `expect(true).toBe(true)` — the test always passes; it tests nothing
- Tests that only pass because the tested function returns `undefined` by default
