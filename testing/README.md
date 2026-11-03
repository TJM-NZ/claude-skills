# Testing

Test strategy, audit and writing. Decides what is worth testing and at which level, audits a suite for tests that can't fail, flakiness and gaps in risky behaviour, or writes missing tests that match the project's conventions and are verified to fail when the behaviour breaks.

## Modules

| Module | Covers |
|--------|--------|
| `method.md` | Risk-based strategy, choosing the cheapest level, test doubles, properties of a good test |
| `unit.md` | What to unit test, structure, naming, edge cases, assertions, isolation |
| `integration.md` | Real vs fake dependencies, test databases, factories, API/service tests, auth, idempotency, concurrency |
| `e2e.md` | Critical journeys, locators, waiting, test data via API, authentication reuse, CI stability |
| `smells.md` | Audit scan: tests that can't fail, mock-only, brittle, shared state, skipped/focused, plus risk-based gap analysis |
| `flaky.md` | Causes, controlling time/randomness/order, detection, quarantine |
| `techniques.md` | Optional: mutation testing, property-based tests, contract tests, snapshots, visual regression, coverage |

## How it works

**Audit:** reads the suite, scans for smells, samples each level, then maps risky behaviours to the tests that would catch them. Reports by risk with a confidence label (Confirmed, Likely, Possible).

**Write:** reads the target code and existing tests, picks the right level, presents the tests for approval, writes them, then (with consent) runs them and checks they fail when the behaviour is broken.

## Principles

- **A test is valuable when it fails for the right reason.** Coverage and test counts are not the measure.
- **Test by risk:** money, auth, data and core journeys first; every fixed bug gets a test.
- **Cheapest level that can see the failure.** No imposed pyramid shape.
- **Mock only boundaries you don't own.** Never mock the code under test or your own database in a persistence test.
- **Running tests needs consent.** The suite, repeated runs, coverage and mutation tools execute project code; they are never run, or installed, without approval.
- **Show first, then write.** Tests are presented before they touch disk. Anything not run is reported as not run.

## Related

`technical-review` | `resilience` (failure-mode tests) | `accessibility` | `security-audit` | `refactor` (making code testable) | `perf-check`
