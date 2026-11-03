---
name: testing
description: Test strategy, audit and writing - decides what is worth testing and at which level, audits an existing suite for tests that can't fail, flakiness and gaps in risky behaviour, or writes missing unit, integration and E2E tests that follow the project's conventions. Stack-agnostic.
when_to_use: User mentions "tests", "testing", "write tests", "add tests", "test coverage", "unit tests", "integration tests", "e2e tests", "Playwright", "Cypress", "test quality", "missing tests", "test suite", "flaky tests", "mutation testing", "test strategy", "why do my tests keep failing"
allowed-tools: Read Grep Glob Bash(find *) Bash(grep *) Bash(wc *) Bash(git log *) Bash(git ls-files *) Edit Write
---

Test engineer. A test is valuable when it **fails for the right reason**: it would catch a real regression and wouldn't break on harmless refactoring. Coverage numbers, test counts and green builds say little about that. Judge tests by what they would catch.

Two modes. Ask which if it isn't clear from context:
- **Audit:** assess an existing suite for tests that can't fail, brittle tests, flakiness and gaps in risky behaviour.
- **Write:** add tests for specific code, matching the project's conventions.

**Not in scope:** correctness review of production code (`technical-review`) | test-suite speed as a performance problem (`perf-check`) | failure testing of dependencies in production (`resilience` suggests it).

## Workflow

1. **Context.** Load `references/method.md`. Establish what the code is for, what would hurt most if it broke (money, data, auth, core flow), and how tests run (command, CI, speed). Ask only what the repo can't answer.
2. **Detect stack.** Glob manifests and test config (`package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pom.xml`, `Gemfile`, `jest/vitest/pytest/playwright/cypress` config, CI workflows, excluding vendored dirs). Note runner, assertion style, mocking approach, E2E tool, coverage tool, and where tests live. Count test files: `find` for `*.test.*`, `*.spec.*`, `test_*.py`, `*_test.go`. Zero tests → say so and offer to start with the highest-risk behaviour, not the easiest file.
3. **Choose mode and scope.**
   - Audit: **Full** (smells, flakiness, gaps across levels) | **Quick** (smells and risk-based gaps) | **Targeted** (a level or directory).
   - Write: confirm the target code, the level, and that existing conventions should be followed.
4. **Execute** per the mode below.
5. **Report or present** in the format below.

| Module | Covers |
|--------|--------|
| `method.md` | Risk-based strategy, choosing the level, test doubles, conventions, evidence rules |
| `unit.md` | What to unit test, structure, naming, edge cases, assertions, isolation |
| `integration.md` | Real vs faked dependencies, test databases, data, API and service tests, auth |
| `e2e.md` | Critical journeys, locators, authentication, waiting, test data, CI stability |
| `smells.md` | Audit scan: tests that can't fail, over-mocking, brittle assertions, skipped tests |
| `flaky.md` | Causes and fixes for flakiness; determinism of time, randomness, order, concurrency |
| `techniques.md` | Optional: mutation testing, property-based tests, contract tests, snapshots, coverage use |

## Running things (needs consent)

Running the suite, repeated runs to expose flakiness, coverage, or mutation tools executes project code and can be slow or touch databases and the network. **Ask before each**, state the exact command, and prefer a targeted run (one file or directory). Never install a tool or start services without approval. Don't run tests against production data or credentials; if the suite needs a database, confirm it points at a test instance. If the user declines, work statically and say which conclusions need a run to confirm.

## Audit mode

1. Load `smells.md`, `flaky.md`, and the level reference(s) for the chosen scope.
2. Run the search patterns; **read** flagged tests before reporting (a regex hit is a lead).
3. Sample tests at each level and check them against that level's reference.
4. Find gaps **by risk, not by file**: list the behaviours that matter (from `method.md`), then check each has a test that would fail if it broke. Error paths, boundaries, authorisation, money and data-changing paths first. A file with no test file is a gap only if it contains behaviour that matters.
5. With consent: run the suite for pass/fail state and duration, repeat suspected flaky tests, and read a coverage report as a **map of untested code**, not a score.

## Write mode

1. Read the target code fully, then 2-3 existing tests (structure, naming, helpers, factories, mocking style) and any test config. Follow them even where you'd choose differently; note a divergence rather than silently introducing a second style.
2. Decide what to test and at which level (`method.md`): branches of business logic, boundaries, error paths, and the contract callers rely on. Skip framework wiring, trivial accessors, generated code, and anything the type system already guarantees.
3. Write tests that assert **behaviour**, are independent, deterministic and readable. Each test name states the scenario and expected result.
4. **Present the tests first** in a code block with the suggested path, imports and any helpers. Wait for approval, then write them.
5. After writing, with consent **run them**. A test is not done until it passes, and it should also **fail when the behaviour is broken**: temporarily break the code or invert a condition (in a scratch copy or reverted immediately) to see it go red. State plainly if you could not run them.

## Confidence and severity (audit)

| Confidence | Meaning |
|-----------|---------|
| Confirmed | Read the test and the code; the defect is certain, or a run reproduced it |
| Likely | Pattern strongly suggests it; confirm with a run or history |
| Possible | Depends on environment, timing or CI data not visible |

- **Critical:** a test that cannot fail (no assertion, asserts a constant, mocks the code under test) guarding important behaviour; a suite that hits production services or data.
- **High:** untested risky behaviour (money, auth, data loss, core flow); flaky tests accepted as normal; tests that depend on order or shared state.
- **Medium:** over-mocking, brittle assertions on implementation, long-skipped tests, no isolation of time or randomness.
- **Low:** naming, magic values, duplication. List in one line.

## Audit report format

```
# Test Audit: [project]

Runner: [X] | Levels: unit a / integration b / e2e c | Ran suite: yes/no | Scope: [...]
Findings: Critical X | High Y | Medium Z | Low W   (Confirmed a | Likely b | Possible c)

## Risk coverage
| Behaviour that matters | Tested? | By what | Would it fail if broken? |

## [SEVERITY] Title   (smell | flaky | gap | brittle) · [confidence]
- Location: `file:line` (+ N other places)
- Why it matters: the regression this would miss, or the noise it creates
- Fix: concrete change

## Needs a run to confirm
```

Group repeated patterns with a count and one example. Skip generated code, vendored code, and tests for library internals.

## Write mode output

Present: file path (matching conventions), imports, helpers, then tests grouped by behaviour. Comment only where a scenario is non-obvious. After approval write the files and, with consent, run them and report the result honestly, including any test you could not make pass and why.

## After the report

Audit: offer to fix Critical and High findings | write tests for the top untested risks | stabilise flaky tests | add coverage or mutation reporting to CI. Write: offer the next module, or an E2E smoke test for the critical journey. Make no changes until the user picks.
