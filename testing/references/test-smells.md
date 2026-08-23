# Test Smells Audit

Test smells are patterns in test code that reduce trust, increase maintenance cost, and hide real problems. This reference audits an existing test suite for structural anti-patterns.

## Grep Patterns

```bash
# Tests with no assertions (will always pass)
grep -rn "it(\|test(" --include="*.test.*" --include="*.spec.*" -A10 | grep -B5 "^--$\|^$" | grep -v "expect\|assert\|should" | head -20

# Only mock assertions — no real outcome checked
grep -rn "toHaveBeenCalled\|to\.have\.been\.called\|assert_called" --include="*.test.*" --include="*.spec.*" -l | head -20

# Arbitrary sleeps / waits
grep -rn "setTimeout\|sleep\|waitForTimeout\|cy\.wait([0-9]" --include="*.test.*" --include="*.spec.*" | head -20

# Tests named poorly
grep -rn "it('test\|it('should work\|it('works\|it('does" --include="*.test.*" --include="*.spec.*" | head -20

# console.log in tests (debugging left in)
grep -rn "console\.log\|console\.error\|print(" --include="*.test.*" --include="*.spec.*" | head -20

# ts-ignore or type assertions suggesting confusion
grep -rn "@ts-ignore\|as any\|as unknown" --include="*.test.*" --include="*.spec.*" | head -20

# Skip/pending tests
grep -rn "\.skip\|\.only\|xit(\|xdescribe\|pytest\.mark\.skip\|@unittest\.skip" --include="*.test.*" --include="*.spec.*" | head -20

# Very long test functions (smell: too many concepts)
awk '/it\(|test\(/{start=NR} start && NR-start>30{print FILENAME ":" start; start=0}' $(find . -name "*.test.*" -o -name "*.spec.*" 2>/dev/null | head -50)
```

## Smell Catalogue

### No assertions

A test that runs code without asserting anything will pass even if the code is completely broken. This is worse than no test — it creates false confidence.

```ts
// Bad — no assertion
it('processes the order', async () => {
  const result = await processOrder(order)
  // nothing asserted
})

// Bad — asserts a constant
it('adds numbers', () => {
  add(1, 2)
  expect(true).toBe(true)
})
```

**Detection:** grep for `it(` blocks with no `expect`/`assert`/`should` on any line.

### Testing only that mocks were called

Asserting that a mock was called is testing *mechanism*, not *behaviour*. The test will pass even if the mock returns garbage and the function produces a wrong result.

```ts
// Bad — only checks that the mock was called
it('sends a welcome email', async () => {
  await registerUser(userData)
  expect(mockEmail.send).toHaveBeenCalled() // passes even if email content is wrong
})

// Good — checks the actual outcome + what was sent
it('sends a welcome email with the user's name', async () => {
  await registerUser({ ...userData, name: 'Alice' })
  expect(mockEmail.send).toHaveBeenCalledWith(
    expect.objectContaining({ to: userData.email, subject: expect.stringContaining('Alice') })
  )
})
```

### Mocking the thing being tested

If the test mocks a function that is part of the module being tested, the test no longer tests anything real.

```ts
// Bad — mocking internals of the service under test
jest.mock('../services/orderService', () => ({
  calculateTotal: jest.fn().mockReturnValue(100),
}))

it('processes the order', async () => {
  const result = await orderService.processOrder(cart)
  expect(result.total).toBe(100) // of course it is — we just mocked it
})
```

### Shared mutable state between tests

Tests that share state can pass individually but fail when run together because one test pollutes the next.

```ts
// Bad — `user` is shared and mutated
let user: User

it('creates a user', async () => {
  user = await createUser({ email: 'a@b.com' })
  expect(user.id).toBeDefined()
})

it('updates the user', async () => {
  // depends on `user` from the previous test
  const updated = await updateUser(user.id, { name: 'New Name' })
  expect(updated.name).toBe('New Name')
})
```

**Fix:** Create test data inside each test, or use `beforeEach` to reset state.

### Setup that tests nothing but the setup

When `beforeEach` sets up state that only 2 out of 10 tests use, the other 8 tests pay a setup cost for nothing. More importantly, tests become harder to understand — you have to read `beforeEach` to understand what each test is starting from.

**Detection:** If a `beforeEach` sets up more than 3–4 objects, check how many tests actually use all of them.

### Overly specific assertions (testing implementation)

Tests that assert on internal data structures or exact call signatures break whenever implementation changes, even when behaviour is unchanged.

```ts
// Bad — asserts exact internal structure
expect(result).toEqual({
  _id: '123',
  __v: 0,
  createdAt: expect.any(Date),
  updatedAt: expect.any(Date),
  user: { _id: '456', __v: 0 },
  items: [],
})

// Good — assert what the caller cares about
expect(result.items).toHaveLength(0)
expect(result.user.id).toBe('456')
```

### Skipped tests

`.skip`, `xit`, `@unittest.skip` are fine temporarily. A test that has been skipped for months is a test that doesn't exist — except it suggests the code was tested at some point.

**Action for each skipped test:** does it still make sense? If yes, fix it. If no, delete it. Never leave it indefinitely skipped.

### Flaky tests

A test that sometimes passes and sometimes fails without any code change is worse than no test. It trains developers to ignore test failures.

Common causes:
- Timing (`setTimeout`, animations, async without proper await)
- Shared global state (parallel tests interfering)
- Random data without seeded random
- Date-dependent (`new Date()` without mocking)
- Network calls that aren't mocked

**Detection:** check CI history for tests with intermittent failures, or run the suite 5 times and look for inconsistencies.

### Magic numbers and strings

```ts
// Bad — why 3? what's 'PENDING'?
expect(result.retryCount).toBe(3)
expect(result.status).toBe('PENDING')

// Good — named constants reveal intent
expect(result.retryCount).toBe(MAX_RETRIES)
expect(result.status).toBe(OrderStatus.Pending)
```

### Tests that test the testing library

```ts
// Completely useless
it('renders without crashing', () => {
  render(<MyComponent />)
  expect(true).toBe(true)
})
```

The render call itself will throw if the component crashes. The assertion adds nothing. Delete it or replace with something real.

## Coverage gap analysis

High line coverage ≠ good tests. Check:

```bash
# Lines covered but scenarios not tested
# Look for: no test for the else branch, no error path tests
grep -rn "} catch\|} else\|default:" --include="*.ts" --include="*.py" -l | while read f; do
  test_file="${f%.ts}.test.ts"
  [ ! -f "$test_file" ] && echo "No test file for: $f"
done
```

Scenarios that low coverage usually misses:
- **Error paths** — every `catch` block, every function that can throw
- **Boundary values** — the `if (count > 0)` branch when count is exactly 0
- **Null/undefined inputs** — especially when TypeScript marks a field as optional
- **The rejection case** — `Promise.reject`, HTTP 4xx/5xx responses
- **Concurrent access** — two users doing the same thing simultaneously

## Summary format

After running the grep patterns and reading flagged files, report:

```
Test Suite Audit
Tests found: X unit / Y integration / Z e2e
Files with no tests: [list]

Smells found:
- No-assertion tests: X instances in [files]
- Mock-only assertions: X instances
- Skipped tests: X (oldest skipped: [date from git blame])
- Shared state between tests: [files]
- Arbitrary sleeps: X instances

Coverage gaps:
- No error path tests in: [files]
- No tests at all for: [files]
```
