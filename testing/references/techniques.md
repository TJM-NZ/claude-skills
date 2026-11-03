# Techniques: Where They Pay Off

Optional tools for specific problems. Recommend one only when it addresses a finding; don't add tooling for its own sake. Verify tool names and options against current documentation, since ecosystems change.

## Mutation testing: "would my tests notice a bug?"
A mutation tool makes small changes to production code (flip `>` to `>=`, remove a call, negate a condition) and reruns the tests. A mutant that **survives** (all tests still pass) marks behaviour no test checks. It finds weak assertions that line coverage cannot.

- Use it on **critical, logic-dense modules** (pricing, permissions, parsing), not the whole codebase: runs are slow.
- Run on a changed-files or per-module basis, ideally in CI for pull requests.
- Triage survivors: some are equivalent mutants (no behavioural change) and can be ignored; the rest become new test cases.
- Tools by ecosystem include Stryker (JavaScript/TypeScript, .NET), mutmut and cosmic-ray (Python), PIT (Java), cargo-mutants (Rust), go-mutesting (Go). Running one executes the suite many times and needs consent.
- Don't chase a score; a survived mutant in a critical rule matters more than a percentage. Published "target" scores are rules of thumb from individual teams, not standards.

## Property-based testing: generate the inputs
Instead of hand-picking examples, state a **property** that must hold for all inputs, and let the library generate many cases and shrink failures to a minimal example.

Good fits: parsers and serialisers (decode(encode(x)) == x), sorting and merging, normalisation (idempotent: f(f(x)) == f(x)), invariants (balance never negative, total equals sum of parts), comparing a fast implementation to a simple reference, anything with large input spaces.

Poor fits: UI, and logic whose correct answer you can only restate by reimplementing it.

Tools: Hypothesis (Python), fast-check (JS/TS), jqwik (Java), QuickCheck-family libraries, Go's native fuzzing, `proptest` (Rust). Keep generated cases deterministic by logging the seed. Property tests complement example tests; they don't replace readable ones.

## Contract tests: stop services drifting apart
When two separately deployed services (or a frontend and API) share an interface, mocks in each codebase can agree with themselves yet disagree with each other.
- **Consumer-driven contracts** (for example Pact): the consumer records the requests it makes and responses it needs; the provider verifies it satisfies them in its own pipeline.
- **Schema-based checks:** validate responses against an OpenAPI/JSON Schema/GraphQL schema in provider tests, and generate client types from the same schema.
- Use where teams or deploy cycles are separate. In a single deployable app, ordinary integration tests are enough.

## Snapshot tests: sparingly
Good for small, stable, human-reviewed output: a serialised format, a generated config, an error message. Poor for large component trees, which get updated blindly. Prefer explicit assertions on the fields that matter. Review snapshot diffs like code; never run an update command to make a failure go away without reading the change.

## Visual regression
Screenshot comparison catches layout and styling regressions that behavioural tests can't. Use a dedicated tool (Playwright screenshots with baselines, Chromatic, Percy, or similar) on key pages and components, pin fonts and browser versions, mask dynamic regions, and limit to what design cares about.

## Coverage as a map
- Generate the report (line and branch) with consent, open the **uncovered branches** in high-risk modules, and write tests for those behaviours.
- Don't set a high global target as the goal; it rewards no-assertion tests and tests of trivial code. A modest threshold that must not drop on changed code (diff coverage) is more useful in CI.
- Coverage can't tell you the tests assert anything. Pair with mutation testing on critical modules for that.

## Test data builders and fixtures
Factories with valid defaults and per-test overrides keep tests focused and resilient to schema change. Avoid giant shared JSON fixtures; when fixtures are needed (recorded API responses), keep them small, named for the scenario, and refreshed deliberately.

## Accessibility and security checks inside tests
Cheap additions with large payoff where relevant: an automated accessibility scan (axe) inside a key E2E journey, and tests asserting that protected routes reject unauthenticated and cross-tenant access (`integration.md`). They supplement, not replace, `accessibility` and `security-audit`.

## Test-driven development
Writing the failing test first is an effective way to specify behaviour and guarantees you have seen the test fail. Use it for bug fixes (reproduce, then fix) and logic-heavy additions. Don't impose it as dogma on exploratory or UI work.
