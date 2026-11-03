# Integration Tests

Integration tests check that parts work together: a route calls a service which queries a database and returns the agreed response; a message is consumed and its effect persisted. They catch wiring, query, serialisation, transaction and configuration bugs that unit tests with mocks can't see.

## When integration beats unit

- The behaviour lives in the interaction: a SQL query with joins, a transaction and rollback, a uniqueness constraint, migrations, ORM mapping, middleware order, auth guards.
- Mocks have diverged from reality, or unit tests pass while the feature breaks.
- A thin app (mostly CRUD and glue) where unit tests would mostly assert on mocks.

Keep branches of pure logic in unit tests; keep browser-only behaviour in E2E.

## Real vs fake dependencies

| Dependency | Preferred in integration tests |
|-----------|-------------------------------|
| Your own database | **Real**, same engine as production (a containerised instance, a dedicated test database). In-memory substitutes (SQLite for PostgreSQL) hide dialect, locking and constraint differences |
| Your own cache/queue | Real (containerised) or a faithful in-memory adapter |
| File system | Temporary directory per test |
| Third-party HTTP APIs | **Fake at the boundary**: local stub server, recorded responses, or the provider's test mode. Never the live service |
| Email, SMS, payments | Provider sandbox or capture-only fake |
| Time and randomness | Controlled (`flaky.md`) |

Tests must never point at development, staging or production data or live third-party accounts. Use a separate test database and distinct credentials, and make the setup refuse to run if the connection string isn't a test one.

## Database setup and isolation

- Run **migrations once** before the suite, not per test.
- Each test starts from a known state and doesn't depend on others. Options, fastest first:
  - **Transaction per test, rolled back at the end** (if the code under test shares the connection/transaction). Fast, but code that opens its own connection or commits won't be rolled back, and behaviour around commit and locking is not exercised.
  - **Truncate/delete affected tables** after each test (simple, slower; order and cascades matter).
  - **Fresh schema or database per worker** for parallel runs.
- Parallel test workers need separate databases/schemas or unique data, or they will interfere.
- Avoid seeding shared fixtures once in `beforeAll` and mutating them across tests.

## Test data

Use **factories/builders** with valid defaults, overriding only what the scenario needs:

```
admin  = make_user(role="admin")
locked = make_user(status="locked")
order  = make_order(owner=admin, items=[make_item(price=500)])
```

- Generate unique values (UUIDs, counters) for fields with uniqueness constraints; never hard-code primary keys or assume auto-increment starts at 1.
- Make the relevant data visible in the test, so the reader needn't open a fixture file to understand the scenario.
- Keep production-like data shapes (nullability, long strings, Unicode) in at least some tests.

## HTTP and API tests

Exercise the real routing, middleware, validation, auth and serialisation; call the app in process (supertest, test client, `httptest`) or against a local server.

```
response = POST /orders  as user  body {productId, quantity: 2}
assert response.status == 201
assert response.body matches {id: <string>, total: 4998, status: "pending"}
assert db.orders.count(owner=user) == 1
```

Assert:
- **Status code** exactly (201 vs 200, 400 vs 422, 401 vs 403), not "2xx".
- **Response shape** for the fields clients depend on (partial match); extra fields are fine.
- **Persisted state** by querying the database after a write; a 201 doesn't prove the row exists.
- **Side effects** at the boundary: message published, email captured, cache invalidated.
- **Failure responses:** validation errors, not found, conflict, and the error contract's shape.

### Authentication and authorisation
Use real auth: create a user and session/token through the app's own mechanism or a signing helper using the test secret. Do not disable auth for tests; then protected routes are untested. Cover, for each protected route group: no credentials (401), wrong role or other tenant's resource (403/404), and correct access. These are the highest-value integration tests in most apps.

## Service and job tests

Test business flows below HTTP when HTTP isn't the point (consumers, scheduled jobs, domain services):
- Run the handler with a real message and database; assert the persisted outcome.
- **Idempotency:** run the same message twice and assert the effect happens once.
- **Concurrency:** two simultaneous requests against the same row/slot with a uniqueness or locking rule; assert exactly one succeeds. Concurrent tests are inherently timing-sensitive; assert on the invariant, not the order (`flaky.md`).
- **Failure paths:** the dependency fake returns an error/timeout; assert the retry, fallback or error state (`resilience`).

## Framework-specific notes
- **Next.js/Remix/SvelteKit route handlers:** call the handler with a constructed `Request`, or run the app and use `fetch`; server actions and middleware need the framework's test helpers or an E2E check.
- **ORMs (Prisma, SQLAlchemy, ActiveRecord, others):** use the ORM against the real test database; assert on queries only when query count is the behaviour.
- **Containers:** libraries such as Testcontainers start real dependencies per run; this needs a container runtime and should be started only with the user's approval.

## Anti-patterns

- Mocking your own database or ORM in a test meant to check persistence
- Asserting mock call counts instead of outcomes
- Mocking internal services so the test is neither unit nor integration
- Disabling authentication for the test environment
- One shared seeded dataset mutated by every test
- Hard-coded IDs and emails that collide when tests run in parallel
- No cleanup, so tests pass alone and fail together
- Tests talking to a live third-party service
