---
name: api-design
description: Design or review a REST API — resource naming, HTTP method semantics, response shapes, error contracts, pagination, versioning, and auth integration. Outputs a spec for approval before any code is written.
when_to_use: User mentions "API design", "design an API", "REST API", "API contract", "endpoint design", "API review", "API conventions", "naming endpoints", "response format", "API versioning"
allowed-tools: Read Grep Glob
---

Output a design spec only — no code. Produces an endpoint table, request/response shapes, error contract, and versioning decision for the user to approve.

**Related:** `auth-design` for authentication and protected route design | `data-validation` for request schema validation patterns | `security-audit` for API security review.

---

## Phase 1: Discovery

Ask these in one message:

1. **API type**
   - A) Internal only — consumed by your own frontend/apps
   - B) External / partner-facing — third-party developers consume it
   - C) Public — open to anyone

2. **Auth model** (or defer to `/auth-design`)
   - None (public read-only)
   - API keys
   - Bearer token (JWT)
   - OAuth 2.0 / session-based

3. **Resources**: list the main entities this API exposes (e.g., users, orders, products, comments)

4. **Constraints**: existing API to maintain backwards-compatibility with? OpenAPI spec required? Rate limiting needed?

5. **Stack**: Next.js App Router | Remix | Express | FastAPI | other

---

## Phase 2: Resource and URL Design

### URL structure rules

| Rule | Good | Bad |
|------|------|-----|
| Plural nouns for collections | `/orders` | `/order`, `/getOrders` |
| No verbs in URLs | `POST /orders` | `POST /createOrder` |
| Nested only one level deep | `/orders/{id}/items` | `/users/{id}/orders/{id}/items/{id}` |
| IDs in the path, filters in query | `/orders/{id}` + `?status=pending` | `/orders/pending/{id}` |
| Kebab-case for multi-word | `/line-items` | `/lineItems`, `/line_items` |

### HTTP method semantics

| Method | Semantics | Idempotent? | Body? |
|--------|-----------|-------------|-------|
| GET | Read — no side effects | Yes | No |
| POST | Create — non-idempotent | No | Yes |
| PUT | Replace entire resource — idempotent | Yes | Yes |
| PATCH | Partial update — apply changes | No (can be made idempotent) | Yes |
| DELETE | Remove resource — idempotent | Yes | No |

For each resource identified in Phase 1, design the endpoint set:

```
GET    /resources          → list (paginated)
POST   /resources          → create
GET    /resources/{id}     → get one
PUT    /resources/{id}     → replace
PATCH  /resources/{id}     → partial update
DELETE /resources/{id}     → delete
```

Only include the operations that are actually needed. Not every resource needs all five.

---

## Phase 3: Spec

### Endpoint table

| Method | Path | Auth | Request body | Success | Error codes |
|--------|------|------|-------------|---------|-------------|

List every endpoint. Use the resource designs from Phase 2.

### Response shapes

Define one example response per resource:

```json
// GET /orders/{id}
{
  "id": "ord_abc123",
  "status": "pending",
  "total": { "amount": 4999, "currency": "USD" },
  "createdAt": "2025-01-15T10:30:00Z",
  "items": [
    { "productId": "prd_xyz", "quantity": 2, "unitPrice": 2499 }
  ]
}
```

Rules:
- Amounts in integer cents (never floats) + currency code as separate field
- Dates in ISO 8601 UTC
- IDs as strings (never expose auto-increment integers — reveals record count, makes migration harder)
- Enums as lowercase strings: `"pending"` not `"PENDING"` or `1`
- Omit fields with null values OR include them consistently — pick one convention

### Collection responses

Define the pagination shape:

```json
// GET /orders?page=2&limit=20
{
  "data": [ /* array of items */ ],
  "pagination": {
    "page": 2,
    "limit": 20,
    "total": 143,
    "hasMore": true
  }
}
```

Or cursor-based (better for large / frequently-updated datasets):
```json
{
  "data": [ /* items */ ],
  "nextCursor": "eyJpZCI6MTIzfQ==",
  "hasMore": true
}
```

Recommend cursor-based for: real-time feeds, large datasets, or data that changes between pages.

### Error contract

Every error response must share one shape, regardless of which endpoint produced it:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Email is required",
    "details": [
      { "field": "email", "message": "required" }
    ]
  }
}
```

Define the full set of error codes the API will produce. Map each to its HTTP status:

| Code | HTTP Status | When |
|------|------------|------|
| `VALIDATION_ERROR` | 400 | Request body fails schema validation |
| `UNAUTHORIZED` | 401 | Missing or invalid auth token |
| `FORBIDDEN` | 403 | Valid auth, insufficient permission |
| `NOT_FOUND` | 404 | Resource does not exist |
| `CONFLICT` | 409 | Duplicate, concurrent write conflict |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

### Versioning decision

| Strategy | When to use |
|----------|------------|
| URL path (`/v1/orders`) | Public APIs, external partners, long-term stability required |
| Header (`API-Version: 2025-01`) | Internal APIs, tighter coupling acceptable |
| No versioning | Internal API with a single consumer you control |

For external APIs: version from day one. Retrofitting versioning onto an unversioned API is painful.

Breaking changes (require a new version): removing fields, changing field types, changing status codes, removing endpoints.

Non-breaking (safe): adding optional fields to responses, adding new endpoints, relaxing validation.

---

## Phase 4: Flag Anti-patterns

Check for and call out any that apply:

- **Verbs in URLs** — `POST /createUser` instead of `POST /users` — breaks REST conventions and makes URL-based routing harder
- **Inconsistent ID format** — mixing integer and string IDs across resources — pick strings, use them everywhere
- **Response envelope inconsistency** — some endpoints return bare objects, others return `{ data: ... }` — standardise
- **Exposing internal IDs** — auto-increment integers as public IDs reveal record counts and enable enumeration attacks
- **Amounts as floats** — `"total": 49.99` will eventually produce `49.989999999999995` due to float representation
- **Dates as Unix timestamps** — ISO 8601 strings are more readable, parseable in any language, and unambiguous about timezone
- **Nested deeper than two levels** — `/a/{id}/b/{id}/c/{id}` — flatten or use query parameters
- **PUT used as PATCH** — clients must send the complete resource on PUT; using it for partial updates causes data loss
- **No pagination on list endpoints** — `GET /orders` returning all orders will break when there are 100,000 of them
- **Different error shapes per endpoint** — makes client error handling exponentially more complex

---

## Output the spec

Present the full spec — endpoint table, response shapes, error contract, versioning decision, and anti-pattern flags — and ask for approval before any implementation begins.

If the user wants a formal OpenAPI 3.1 YAML output, offer to generate it from the approved spec.
