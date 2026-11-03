# Correctness Checks

Walk the change against these. Report only what applies to code actually in scope, with the failing input or scenario.

## Intent match

- Does the code do what the description, ticket or request says? Anything missing, or added that wasn't asked for?
- Which cases would the author have to be told about? Empty input, one item, many items, duplicates, concurrent users, the second run of a one-time operation.

## Logic

- Boundaries and off-by-one in ranges, pagination, slicing, loop bounds.
- Null, undefined, empty, zero and negative values reaching code that assumes otherwise.
- Time: time zones, DST, month ends, comparing dates as strings, clock reliance in tests.
- Numbers: floating point for money, integer overflow, rounding, unit mix-ups.
- Equality and sorting: reference vs value comparison, locale-dependent or unstable sorts, truthiness bugs (`0`, `""`).
- Mutating inputs or shared objects that the caller still uses.
- Conditions that can never be true, or branches that swallow the real case.

## Async and concurrency

- Missing `await`, unhandled promise rejections, fire-and-forget work that should be awaited.
- Check-then-act races (read a value, decide, write) without a lock, transaction or atomic operation.
- Shared mutable state across requests or threads.
- Side effects in the wrong order (notify before commit, delete before the copy succeeds).
- Operations that aren't safe to retry or run twice: duplicate charges, duplicate emails, duplicate rows. Is there an idempotency key or unique constraint?

## Error handling and failure

- Errors swallowed (`catch {}`), logged and ignored, or turned into `false`/`null` with no reason.
- Multi-step writes that can fail halfway and leave inconsistent state: use a transaction, or compensate.
- No cleanup on failure paths (`finally`, context managers, closing handles).
- Catch blocks that are too broad, hiding programming errors with expected ones.
- Retries with no backoff, no jitter, no maximum, or retrying non-retryable errors.
- Error messages that don't say what failed or with which input.
- Errors leaking internal details to users.

## Data integrity

- Input validated at the boundary before use (`data-validation` for depth).
- Migrations: safe on a populated table, backward compatible with the code still running during deploy, reversible or has a stated rollback.
- Deletes and cascades: what else disappears? Soft vs hard delete consistent?
- Uniqueness and referential rules enforced by the database, not only by application code.

## Contract changes

- Public API, event, schema or file-format changes that break existing consumers. Search for every caller.
- Removed or renamed fields, changed defaults, stricter validation, changed error shapes or status codes (`api-design`).
- Config and environment changes: new required variables documented and defaulted safely.
- Feature flags and rollout: can this be turned off without a deploy?

## Safety smells

Flag, then point to `security-audit` for depth:

- New endpoint or action with no authentication or authorisation, or checking only that the user is logged in and not that they own the resource.
- User input flowing into queries, shell commands, file paths, URLs (server-side requests) or HTML without escaping or parameterisation.
- Secrets, tokens or personal data in code, logs or error messages.
- Disabled security checks (`verify=False`, `eslint-disable` on a security rule) with no reason.
