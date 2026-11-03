# Unit Tests

A unit test checks one piece of logic in isolation, quickly and without infrastructure. The unit may be a function or a small cluster of collaborating classes; what matters is that the test describes *behaviour* callers rely on.

## What to unit test

**Good candidates:** pure functions; business rules with branches (pricing, eligibility, state transitions); parsing, formatting and mapping; validation; algorithms; small utilities with edge cases; the logic inside a component or handler once separated from I/O.

**Not worth it:** framework wiring, trivial accessors, constants, code that only calls a database (integration), layout and styling, generated code, anything the compiler or type system already guarantees.

If code is hard to unit test because logic is tangled with I/O, that is a design signal. Extract the logic into a function that takes values and returns values (`refactor` can plan it), rather than building elaborate mocks.

## Structure: arrange, act, assert

```
test "applies the discount to the subtotal, not the shipping":
    # Arrange: the minimum state the scenario needs
    cart = cart_with(items=[item(price=100)], shipping=10, code="SAVE10")
    # Act: one call to the thing under test
    total = calculate_total(cart)
    # Assert: the specific outcome
    assert total == 100
```

- One behaviour per test; several assertions are fine when they describe one outcome.
- If Arrange is long, use a factory/builder with defaults and override only the fields the scenario cares about.
- No logic in tests (loops, conditionals computing the expected value). Expected values are literals you can verify by eye; a test that recomputes the answer with the production algorithm tests nothing.

## Naming

State scenario and outcome: `returns zero when the cart is empty`, `rejects a negative quantity`, `keeps the original order when priorities tie`. Avoid `test1`, `works`, or naming only the function. Group by the unit, name by the behaviour.

## Cases to consider

Test the happy path, then deliberately the places where bugs live:

| Input kind | Cases |
|-----------|-------|
| Numbers | 0, 1, negative, boundary (just below, at, just above), max, floating-point rounding, currency in minor units |
| Strings | Empty, whitespace-only, very long, Unicode (accents, emoji, right-to-left), leading/trailing space, case |
| Collections | Empty, one item, duplicates, already sorted/unsorted, very large |
| Optional values | Missing, null, undefined, present-but-empty |
| Dates and time | Timezone, DST changes, month and year ends, leap day, "now" injected not read |
| Errors | The invalid input, the dependency that throws, partial failure |
| Order and repetition | Calling twice (idempotency), calling in a different order |

Every branch should be reachable by at least one test, and error paths count as behaviour.

## Assertions

- Assert the **specific** result (`== 81.00`, equal to the expected object), not "truthy", "defined" or "didn't throw".
- When an error is expected, assert its **type/code and message content**, not only that something threw.
- Compare the part callers depend on, not the whole internal structure (no asserting on ORM metadata, timestamps, generated IDs). Use partial matching for objects.
- Floating-point: compare with tolerance or use decimal/integer minor units.
- Avoid asserting on log output unless logging is the behaviour.

## Isolation

Boundaries to replace in a unit test: network and HTTP, database and file system, time (`now`), randomness, environment variables, other processes. Replace them at the **edge** of the unit (injected dependency, parameter, fake clock), not by patching the unit's own internals.

- Inject dependencies (parameters, constructor arguments, small interfaces) so tests pass fakes without monkey-patching modules.
- Use a fake or controllable clock and seeded random source (`flaky.md`).
- Reset any global/module state between tests.
- If the test needs more than a couple of mocks, the unit does too much, or it should be an integration test.

## Framework snippets

Adapt to the project; these show shapes, not required tools.

```ts
// Jest / Vitest
it('throws when quantity is negative', () => {
  expect(() => lineTotal({ price: 10, quantity: -1 })).toThrow('Quantity must be positive')
})
it.each([[1, 10], [0, 0], [10, 100]])('qty %i totals %i', (qty, expected) => {
  expect(lineTotal({ price: 10, quantity: qty })).toBe(expected)
})
```

```python
# pytest
@pytest.mark.parametrize("qty,expected", [(1, 10), (0, 0), (10, 100)])
def test_line_total(qty, expected):
    assert line_total(price=10, quantity=qty) == expected

def test_rejects_negative_quantity():
    with pytest.raises(ValueError, match="positive"):
        line_total(price=10, quantity=-1)
```

```go
// Go: table-driven
func TestLineTotal(t *testing.T) {
    cases := []struct{ name string; qty, want int }{{"one", 1, 10}, {"zero", 0, 0}}
    for _, c := range cases {
        t.Run(c.name, func(t *testing.T) {
            if got := LineTotal(10, c.qty); got != c.want { t.Fatalf("got %d want %d", got, c.want) }
        })
    }
}
```

Parametrised tests are good for many inputs of one behaviour; don't use them to hide unrelated scenarios in one body.

## UI components

Test components through what a user sees and does (Testing Library style): render, find by role/label/text, interact, assert visible output. Avoid asserting on component state, internal method calls or class names. Snapshots of large trees are low-value (`techniques.md`).

## Anti-patterns

- Asserting that a function called another function when the return value or state is what matters
- Re-implementing the production logic to compute the expected value
- `expect(true).toBe(true)`, or a test with no assertion
- One giant test covering five behaviours
- Testing private methods directly, forcing implementation to stay fixed
- Mocking the module under test
- Tests that need execution in a particular order
