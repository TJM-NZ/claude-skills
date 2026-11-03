# Method: Risk, Level and Conventions

## Start from risk

Decide what to test by what would hurt if it broke, weighted by how likely it is to break.

| Higher risk (test thoroughly) | Lower risk (test lightly or not at all) |
|-------------------------------|-----------------------------------------|
| Money, billing, quotas, pricing logic | Static content, simple presentational markup |
| Authentication, authorisation, tenant isolation | Trivial getters, thin pass-through code |
| Data creation, deletion, migration, imports | Framework wiring that the framework tests |
| Business rules with branches and edge cases | Generated code |
| Parsing and serialisation of external input | Configuration that has no logic |
| Code that changes often or has had bugs | Code that never changes and is easy to read |
| The 3-5 journeys the product exists for | Every permutation of every form |

A past bug is a free test case: every fixed defect gets a test that fails without the fix.

## Choose the cheapest level that would catch the failure

| Level | Catches | Cost | Use for |
|-------|---------|------|---------|
| Static (types, lint) | Type misuse, dead code, simple mistakes | Lowest | Always on; don't duplicate with tests |
| **Unit** | Logic errors in a function or class | Low | Business rules, calculations, parsers, state machines, validation |
| **Integration** | Wiring, queries, serialisation, transactions, contracts between parts | Medium | Anything that depends on a real database, HTTP layer or framework behaviour |
| **E2E** | Whole-system and browser-only failures | High | A few critical journeys and smoke checks |
| Contract | Drift between services | Medium | Separately deployed services sharing an API |

The ideal shape depends on the system. A logic-heavy library wants mostly unit tests; a CRUD web app with little logic gets more value from integration tests against a real database than from mocked unit tests ("testing trophy" thinking); a UI-heavy product needs component tests plus a few E2E journeys. Don't impose a shape. Ask what the code does and where its bugs come from.

Push each check **down** to the lowest level that can see the failure: edge cases of a form at unit/integration level, one happy-path journey at E2E.

## Test doubles: use the least that works

| Double | Is | Use when |
|--------|----|----------|
| **Real** | The actual dependency (or an in-memory/containerised equivalent) | Your own database, pure helpers, anything cheap and deterministic |
| **Fake** | A working lightweight implementation (in-memory repository, fake clock, local object store) | The real thing is slow or external but behaviour matters |
| **Stub** | Returns canned answers | Controlling inputs from a boundary (third-party API response, error, timeout) |
| **Mock / spy** | Records calls so you can assert them | When the *call itself* is the observable outcome (an email was sent, an event published) |

Mock at **boundaries you don't own** (payment API, email, clock, network), not inside your own code. Prefer asserting on outcomes over interactions. A test that only checks "the mock was called" proves that the code calls the mock. Mocking your own database in tests of queries removes the thing under test. When a double is a stand-in for a service, check it against the real contract now and then (contract tests, `techniques.md`) because doubles drift from reality.

## Properties of a good test

- **Fails for the right reason:** breaks when behaviour breaks, not when the implementation is reorganised.
- **Independent:** runs alone, in any order, in parallel.
- **Deterministic:** same result every run (`flaky.md`).
- **Readable as a specification:** the name and body state the scenario, the action and the expectation. A failing test should say what broke without opening the code.
- **Fast enough to run constantly:** slow tests get skipped.
- **Minimal setup:** if arranging the scenario takes 30 lines, the design is telling you something.
- **Verified:** you have seen it fail at least once.

## Conventions and evidence

- Discover conventions before judging or writing: file location (colocated vs `tests/`), naming, `describe/it` vs flat functions, fixtures and factories, custom matchers, mocking library, how the DB is reset. Match them.
- Coverage is a map of what **no test executes**, not proof that tested code is checked. High line coverage with weak assertions is common. Use the report to find untested branches and error paths; don't set a target number as the goal.
- Confirm a suspected defect by reading both the test and the code under test. A grep hit on `toHaveBeenCalled` is a lead, not a finding.
- When history helps (`git log` on a test file, long-skipped tests, tests added with bug fixes), use it.

## Reporting rules

- Say which regression a gap would let through, not just "no test for X".
- Rank by risk (this module handles refunds) rather than by file count.
- One finding per pattern with a count, not one per instance.
- Distinguish "I read it" from "I ran it".
