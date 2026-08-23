# Integration Testing

Integration tests verify that components work correctly together — a route handler calls the right service, the service persists to the database correctly, the response shape matches the contract. They're slower than unit tests but catch a class of bugs that unit tests structurally cannot.

## When integration beats unit

Use integration tests when:
- The logic only makes sense with a real dependency (a DB query with a JOIN, a transaction with rollback)
- You've been burned by mocks diverging from the real thing
- Testing a multi-step flow (create → update → delete, request → auth → handler → response)
- The unit tests all pass but the feature is broken in production

Don't use integration tests for:
- Business logic that can be tested in isolation (belongs in unit tests)
- UI interaction (belongs in E2E)

## Real dependencies vs mocks

**Use real (or in-memory) for:**
- Your own database — mocking it makes the test useless (the query is the thing being tested)
- In-process state management
- File system reads in a temp directory

**Mock externals:**
- Third-party payment APIs (Stripe, PayPal)
- Email/SMS providers
- External HTTP services
- Queues / pub-sub brokers (use an in-memory adapter)

```ts
// Bad — mocking your own DB gives false confidence
jest.mock('../db', () => ({ user: { findFirst: jest.fn().mockResolvedValue(fakeUser) } }))

// Good — use a real test DB, seed it, query it
beforeAll(async () => {
  await db.user.create({ data: testUser })
})
it('returns the user by email', async () => {
  const user = await userService.findByEmail(testUser.email)
  expect(user?.id).toBe(testUser.id)
})
```

## Database setup

### Isolated test database

Use a separate database for tests — never run integration tests against development or production data.

```
DATABASE_URL=postgresql://localhost:5432/myapp_test
```

Run migrations before the test suite (`prisma migrate deploy` or `alembic upgrade head`). Do not run migrations in `beforeEach` — that's too slow.

### Cleanup between tests

Each test must start from a known state. Two strategies:

**Transaction rollback (fast):**
```ts
let tx: PrismaClient

beforeEach(async () => {
  tx = await db.$transaction(async (prisma) => {
    // run test against prisma
    throw new Error('rollback') // always rollback at the end
  }).catch(() => {})
})
```

**Truncate tables (simple, slower):**
```ts
afterEach(async () => {
  await db.$executeRaw`TRUNCATE TABLE users, orders CASCADE`
})
```

### Test data factories

Factories create valid test records with sensible defaults. Tests override only the fields relevant to the scenario.

```ts
// Factory with defaults
function createUser(overrides: Partial<User> = {}): User {
  return {
    id: crypto.randomUUID(),
    email: `user-${Date.now()}@example.com`,
    role: 'member',
    createdAt: new Date(),
    ...overrides,
  }
}

// Test only sets what it cares about
const admin = createUser({ role: 'admin' })
const unverified = createUser({ emailVerified: false })
```

Avoid hardcoded IDs in test data — they cause conflicts when tests run in parallel.

## API / HTTP testing

Test the full request/response cycle: HTTP method, path, headers, body, response status, response shape.

```ts
// Express / Hono / Fastify — use supertest or the framework's test utilities
const response = await request(app)
  .post('/api/orders')
  .set('Authorization', `Bearer ${authToken}`)
  .send({ productId: product.id, quantity: 2 })

expect(response.status).toBe(201)
expect(response.body).toMatchObject({
  id: expect.any(String),
  total: 49.98,
  status: 'pending',
})
```

```ts
// Next.js App Router
import { GET } from '@/app/api/users/[id]/route'
import { NextRequest } from 'next/server'

const req = new NextRequest('http://localhost/api/users/123')
const res = await GET(req, { params: { id: '123' } })
expect(res.status).toBe(200)
```

### Auth in integration tests

Create a real session or token, don't skip auth entirely:

```ts
// Create a test token signed with the real secret
const token = jwt.sign({ userId: user.id, role: 'admin' }, process.env.JWT_SECRET!)

// Or use the app's auth helper
const { token } = await authService.signIn(user.email, 'test-password')
```

Skipping auth in tests means you're not testing that protected routes actually require auth.

## Service-level integration tests

Test services without going through HTTP — useful when the service has complex business logic that depends on the DB:

```ts
it('prevents double-booking when two requests arrive simultaneously', async () => {
  const slot = await db.slot.create({ data: { capacity: 1 } })

  // Simulate concurrent requests
  const [result1, result2] = await Promise.allSettled([
    bookingService.reserve(slot.id, userId1),
    bookingService.reserve(slot.id, userId2),
  ])

  const successes = [result1, result2].filter(r => r.status === 'fulfilled')
  expect(successes).toHaveLength(1) // only one booking should succeed
})
```

## What to assert

- **Status code** — correct HTTP status, not just 2xx
- **Response shape** — use `toMatchObject` to assert required fields, not the full body (extra fields are fine)
- **Database state** — after a create/update/delete, query the DB and verify the change persisted
- **Side effects** — email sent, event queued, cache invalidated (via spies on the boundary)

## Anti-patterns

- Seeding data in `beforeAll` and sharing it across all tests — tests interfere with each other
- Asserting on mock call counts instead of real outcomes (defeats the point of integration testing)
- Integration tests that mock internal services (now it's neither a unit nor an integration test)
- No cleanup — tests pass individually but fail when run together due to leftover data
- Hardcoded IDs — `user.id = 1` — breaks when IDs are UUIDs or when insertion order changes
