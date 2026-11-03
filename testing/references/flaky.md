# Flaky Tests and Determinism

A flaky test passes and fails on the same code. Flakiness trains a team to rerun and ignore red builds, which defeats the suite. Treat each flaky test as a bug: find the cause, fix it, or quarantine it visibly with an owner and a deadline.

## Common causes

| Cause | Typical sign | Fix |
|-------|-------------|-----|
| **Fixed sleeps / timing** | `sleep`, `waitForTimeout`, passes locally, fails in slow CI | Wait for a condition (retrying assertion, event, response), not a duration |
| **Async not awaited** | Occasional pass/fail, unhandled promise warnings | Await everything; return promises; fail on unhandled rejections |
| **Shared state / order** | Fails only in full suite, or in a different order or in parallel | Per-test data, reset globals, unique identifiers; run in random order to expose |
| **Real clock** | Fails near midnight, month end, DST, or at certain times | Inject or freeze time |
| **Randomness** | Fails on some seeds | Seed the generator and log the seed; or make assertions independent of values |
| **Real network** | Third-party outage, rate limit, DNS | Stub the boundary; no live calls in tests |
| **Concurrency / races** | Fails under load or parallel workers | Assert on invariants, not on interleaving; use synchronisation primitives; avoid sleeping to "let it finish" |
| **Resource contention** | Port already in use, shared DB, file collisions | Dynamic ports, per-worker databases, temp directories |
| **Environment drift** | Differs by machine, locale, timezone, OS, browser version | Pin versions; set timezone/locale in test setup; containerise |
| **Order of unordered data** | Sets, maps, DB rows without `ORDER BY`, parallel results | Sort before comparing, or compare as sets |
| **Test pollution** | Leftover files, rows, env vars, timers, mocks not restored | Teardown that restores everything; restore mocks automatically |
| **Animations / rendering (UI)** | Clicks land on moving elements | Wait for actionable state; disable animations in test mode |

## Controlling nondeterminism

- **Time:** use the runner's fake timers or a clock abstraction injected into the code. Freeze "now" to a fixed instant in tests, and test the boundaries (end of month, leap day, DST change, timezone) with explicit dates.
- **Randomness and IDs:** inject a seeded generator or a deterministic ID factory. Print the seed on failure so a failure can be reproduced.
- **Ordering:** sort results in the test or the query. Run the suite in random order periodically (many runners support a seed option) to find hidden coupling.
- **Concurrency:** don't assert a specific interleaving. For "two requests at once" tests, assert the invariant (exactly one succeeds, the balance is never negative), and run the scenario many times in a loop locally to look for rare failures.
- **Environment:** set `TZ`, locale and any config explicitly in test setup instead of inheriting.
- **Ports and files:** ask the OS for a free port; use unique temp directories.

## Detecting flakiness

Needs consent to run (`SKILL.md`).
1. **History first:** CI logs and reruns are the best evidence. Ask for, or look for, tests that failed and then passed with no code change; retry-pass counts in the CI configuration.
2. **Repeat a suspect test** many times in isolation, then in the full suite, then in parallel and in random order. Different results across those modes point to the cause: fails only in-suite means shared state; fails only in parallel means contention; fails only in CI means environment or speed.
3. **Stress:** run under CPU load or with throttled resources to expose timing assumptions.
4. Static search: fixed sleeps, real clock and random use, live URLs, `.only`, shared module-level state, unawaited calls (`smells.md`).

## Handling flakiness

1. Reproduce and find the cause; fix the root cause, not the symptom.
2. Don't paper over it with longer sleeps or blanket retries. A retry that makes a red test green hides a real race, and can mask a product bug. If retries are used in CI, **record and report every retry-pass** as a flaky test.
3. If a fix isn't immediate, **quarantine**: move to a separate non-blocking job or mark it skipped with a ticket, owner and date. Quarantine is temporary; review the list regularly. Delete tests that no one will fix.
4. Keep the signal clean: a green build must mean something. Fail the build for newly added tests that are flaky on repeated runs (some CI systems support repeat-runs for changed tests).

## Product bugs hiding as flakes

Intermittent failures are sometimes genuine: a race in the code, a missing transaction, a cache invalidation bug, an unhandled promise. Before blaming the test, ask whether a user could hit the same sequence. If so, report it as a product defect (`technical-review`, `resilience`).

## Anti-patterns

- `sleep(5)` "to be safe"
- Rerunning until green
- Retry-everything configs with no review of retry-passes
- Tests that depend on today's date or a specific time of day
- Unseeded random test data with no logged seed
- Disabling a flaky test with no owner or date
- Assuming local success means CI success
