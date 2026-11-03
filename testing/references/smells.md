# Audit: Test Smells

Patterns that make a suite untrustworthy or costly. Grep hits are leads; read the test, and the code it exercises, before reporting. Adapt globs to the project's naming (`*.test.*`, `*.spec.*`, `test_*.py`, `*_test.go`, `*Test.java`, `spec/`).

## Search patterns

```bash
TESTS='--include=*.test.* --include=*.spec.* --include=test_*.py --include=*_test.py --include=*_test.go --include=*Test.java --include=*_spec.rb'

# Skipped / focused tests
grep -rnE "\.skip\(|\bxit\(|\bxdescribe\(|\bxtest\(|\.only\(|fit\(|fdescribe\(|pytest\.mark\.(skip|xfail)|@unittest\.skip|t\.Skip\(|@Disabled|@Ignore|pending\b" $TESTS . | head -30
# Weak or constant assertions
grep -rnE "expect\(true\)|toBeTruthy\(\)|toBeDefined\(\)|assert True\b|assertTrue\(true\)|\.not\.toThrow\(\)" $TESTS . | head -30
# Mock-call-only assertions
grep -rnE "toHaveBeenCalled(Times)?\(|assert_called|called_once|verify\(|\.calledOnce|should\.have\.been\.called" $TESTS . | head -30
# Fixed sleeps and waits
grep -rnE "setTimeout|sleep\(|time\.Sleep|waitForTimeout|cy\.wait\(\s*[0-9]|Thread\.sleep" $TESTS . | head -30
# Real time / randomness / network in tests
grep -rnE "new Date\(\)|Date\.now\(\)|datetime\.(now|utcnow)|time\.Now\(\)|Math\.random|random\.(random|randint)|uuid4\(\)|https?://[a-z0-9.-]+\.(com|io|net|org)" $TESTS . | head -30
# Debug leftovers and type escape hatches
grep -rnE "console\.(log|debug)|\bprint\(|debugger|@ts-ignore|@ts-expect-error|as any|as unknown as" $TESTS . | head -20
# Snapshots
grep -rnE "toMatchSnapshot|toMatchInlineSnapshot|snapshot\(|assert_match_snapshot" $TESTS . | head -20
find . -name "*.snap" -not -path "*/node_modules/*" -size +20k 2>/dev/null | head
# Test files and source files without tests
find . \( -name "*.test.*" -o -name "*.spec.*" -o -name "test_*.py" -o -name "*_test.go" \) -not -path "*/node_modules/*" | wc -l
```

Tests with no assertions, long tests, and shared state are easiest to find by reading: list the test files with the most lines and open them.

## Catalogue

### Tests that cannot fail (Critical when guarding important behaviour)
- **No assertion:** runs code, checks nothing. Passes if the code is broken, as long as it doesn't throw.
- **Constant or tautological assertion:** `expect(true).toBe(true)`, asserting a value the test itself just set.
- **Mocking the code under test:** the test mocks the function it claims to test, then asserts the mock's return value.
- **Assertion in an unreached place:** inside a callback, `.then` or loop that never runs, or an async assertion that isn't awaited, so it can't fail the test.
- **Swallowed failure:** a `try/catch` around the assertion, or `expect(...).resolves` without `await`.

Verify: temporarily break the production behaviour and see whether the test goes red.

### Interaction-only assertions
Asserting a mock was called, without checking what was returned or persisted, tests the mechanism. It passes if the mock returns garbage and the result is wrong. Fine when the call is the outcome (an email was sent) *and* its arguments are asserted; weak otherwise.

### Brittle assertions
Break on harmless change: asserting entire internal objects (including generated IDs, timestamps, framework metadata), exact log messages, call order of internals, CSS classes, whole-DOM snapshots, private methods. Fix: assert the part callers depend on, with partial matching.

### Shared state and order dependence
Module-level variables mutated across tests, a `beforeAll` fixture that tests alter, one test using another's output, database rows left behind. Symptoms: pass alone, fail in the suite; pass in one order, fail in another; fail under parallel runs. Fix: build data inside each test or in per-test setup, reset in teardown, avoid globals.

### Oversized setup
A `beforeEach` that builds many objects used by few tests hides each test's real inputs. If a test needs scrolling to understand its starting state, move the relevant setup into the test or a named factory.

### Over-mocking
Count mocks per test. Many mocks means the test describes the implementation; refactoring breaks it though behaviour is unchanged, and behavioural bugs slip through. Prefer fakes or real collaborators (`method.md`).

### Skipped and focused tests
A skipped test is a missing test. For each, check `git log` for when it was skipped and why. Fix it or delete it. `.only` / `fit` / `fdescribe` committed to the repo silently disables the rest of the suite; report it as High, and check CI forbids it (`--forbid-only`, lint rule).

### Real time, randomness and network
`now()`, unseeded random values, and live HTTP calls make results depend on when and where the test ran. See `flaky.md`.

### Snapshot overuse
Snapshots of large objects or component trees are updated blindly (`-u`) and stop meaning anything. Acceptable for small, stable, reviewed output (a serialised format, a short error message). Report large or frequently-churning snapshots; recommend explicit assertions.

### Poor naming and low signal
Names like `test1`, `works`, `handles it`; names that don't state the scenario; huge tests covering several behaviours so a failure doesn't say what broke; magic numbers with no explanation; commented-out tests; leftover `console.log`.

### Tests that test the framework
`it('renders without crashing')` with no assertion about content, tests that confirm a library's own behaviour, tests of generated code. Delete or replace with a behavioural check.

### Environment problems
Tests that read real environment variables or credentials, write to the real home directory or working tree, hit the real database or a live third-party service, or need a specific machine setup. Critical if they can reach production resources.

## Gap analysis (by risk, not by file)

1. List the behaviours that matter (`method.md`: money, auth, data, core journeys, past bugs).
2. For each, find the test that covers it and ask: *if I broke this behaviour, would that test fail?* Read the assertions, don't trust the name.
3. Check the usual blind spots:
   - error paths (`catch`, thrown errors, failed dependencies, timeouts)
   - boundaries (0, 1, max, empty, exact threshold)
   - authorisation: wrong user, wrong tenant, missing role
   - idempotency and double submission
   - concurrency on contended resources
   - invalid, hostile or malformed input
   - migrations and data changes
4. With a coverage report (and consent to run it), look at **uncovered branches in high-risk modules** rather than the headline percentage.
5. Source files with logic but no test file are leads, ranked by risk and churn (`git log --format= --name-only | sort | uniq -c | sort -rn | head` for frequently changed files).

## Summary format

```
Smells: no-assertion X | mock-only Y | shared state Z | skipped N (oldest: date) | focused M | fixed sleeps K
Risk gaps: [behaviour] - untested | weakly tested | tested
Needs a run: [flaky candidates, coverage, mutation]
```
