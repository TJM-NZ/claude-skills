---
name: testing
description: Test quality audit and test writing — finds test anti-patterns and coverage gaps (audit mode), or generates missing tests following project conventions (write mode). Covers unit, integration, and E2E patterns.
when_to_use: User mentions "tests", "testing", "write tests", "test coverage", "unit tests", "integration tests", "e2e tests", "test quality", "missing tests", "test suite", "flaky tests"
allowed-tools: Read Grep Glob Bash(find *) Bash(grep *) Bash(wc *) Bash(git log *) Edit Write
---

Two modes: **audit** existing tests for quality and coverage gaps, or **write** missing tests for specific code. Ask which if not clear from context.

**Related:** `technical-review` flags test problems in a broader code review | `perf-check` for test suite performance (slow test suites).

## Step 1: Detect stack and framework

Glob `package.json`, `requirements.txt`, `pyproject.toml` (exclude `node_modules`). Read what's found.

Identify:
- **Test runner**: Jest, Vitest, pytest, Go test, Mocha, Jasmine
- **E2E tool**: Playwright, Cypress, none
- **Component testing**: Testing Library, Enzyme
- **Coverage tool**: Istanbul/c8, pytest-cov

Also run:
```bash
find . -name "*.test.*" -o -name "*.spec.*" -o -name "*_test.*" | grep -v node_modules | grep -v .git | wc -l
```

Zero test files → report immediately and ask whether to write foundational tests or audit coverage gaps.

## Step 2: Discover sub-references

Glob `test-*.md` in `${CLAUDE_SKILL_DIR}/references/`. Available references:

1. **Unit** — what to unit test, AAA structure, isolation, assertion quality, edge cases
2. **Integration** — DB/API/service tests, real vs mocked dependencies, test data, cleanup
3. **E2E** — critical path testing, selector strategy, auth patterns, stability
4. **Smells** — audit reference: grep-based anti-pattern scan of existing test suite

## Step 3: Determine mode and scope

### Audit mode

User wants to assess existing tests. Offer:
1. **Full audit** — smells scan + coverage gap analysis across all test types
2. **Quick scan** — smells + unit quality (highest signal, fastest)
3. **By type** — unit / integration / E2E only
4. **Custom** — user picks

Load `test-smells.md` for all audit scopes. Load the relevant type reference(s) to cross-check patterns.

### Write mode

User wants tests written for specific code. Ask if not specified:
- Which file(s) or function(s) to test?
- Unit, integration, or E2E?
- Follow existing test file conventions, or establish new ones?

Load the relevant type reference. Read the code to be tested before generating any tests.

## Step 4: Execute

### Audit mode

1. Run the grep patterns from `test-smells.md`
2. Read the flagged test files — confirm real issues, not false positives
3. For each type reference loaded: read a sample of existing tests in that category, check against the patterns
4. Identify coverage gaps:
   - Files with no corresponding test file
   - Error paths with no test (`catch` blocks, throw statements)
   - Boundary conditions not tested

### Write mode

1. Read the target file(s) completely — understand what the code does
2. Read 2–3 existing test files to understand the project's test structure, naming conventions, and tooling setup
3. Identify what to test: entry points, business logic branches, edge cases, error paths
4. Generate tests following the patterns in the loaded reference and the project's existing style
5. Do not test framework wiring, trivial getters, or things the type system guarantees

## Step 5: Report (audit) or present tests (write)

### Audit report format

```
Test Suite Audit | Runner: [detected] | Test files: X
Scope: [references run]
Findings: Critical X | High Y | Medium Z | Low W

Coverage gaps:
- No tests: [list of untested files with business logic]
- No error paths tested: [list]
```

Each finding:

```
**[SEVERITY] Title**
- Type: [smell/coverage-gap/anti-pattern]
- Location: `file:line`
- Issue: [what's wrong and why it matters]
- Fix: [concrete change]
```

### Write mode output

Present tests in a code block, ready to copy into a new or existing test file. Include:
- File path suggestion (matching project conventions)
- Import block
- All tests grouped by the function/behaviour being tested
- Comments only where a test scenario is non-obvious

After presenting, ask: "Want me to write these to disk?" Do not write files until the user confirms.

## Severity (audit mode)

- **Critical** — test that always passes regardless of the code (no assertions, mocking the thing under test)
- **High** — significant coverage gap (no tests for a core feature, no error path tests), flaky tests
- **Medium** — test smells that reduce trust (mock-only assertions, shared mutable state, skipped tests)
- **Low** — naming, magic numbers, minor cleanup

## Step 6: Offer next steps

**Audit:** Fix Critical/High issues? | Set up coverage reporting? | Add CI coverage threshold?
**Write:** Write files to disk? | Generate tests for another module? | Set up E2E framework?

## Skip

- Testing framework internals or library code
- Tests for generated code (Prisma client, protobuf, OpenAPI)
- Configuration files with no logic
- Write mode: never write tests to disk until the user confirms the output looks right
