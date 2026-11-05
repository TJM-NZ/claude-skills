# Resources, Methods and Status Codes

## Modelling resources

A resource is a thing consumers name, fetch or change, not a database table. Start from workflows.

- **Collections and items:** `/orders`, `/orders/{id}`. Plural nouns are the common convention; what matters is choosing one and applying it everywhere.
- **Sub-resources** when the child has no meaning without the parent (`/orders/{id}/lines`). Prefer shallow nesting: if the child has its own globally unique ID, expose it at `/lines/{id}` as well, and use a filter (`/lines?order_id=`) for cross-parent queries. Deep chains (`/a/{id}/b/{id}/c/{id}`) bind clients to the hierarchy.
- **Actions that aren't CRUD** (`cancel`, `refund`, `publish`, `archive`): either model the result as a state change (`PATCH /orders/{id}` with `status`) when any transition is allowed by rule, or model the action as a sub-resource that records it (`POST /orders/{id}/cancellations`, `POST /payments/{id}/refunds`). Prefer the second when the action has its own data, history, side effects or failure modes. A verb path (`POST /orders/{id}/cancel`) is a pragmatic, widely used fallback; avoid mixing styles within one API.
- **Singletons** (`/me`, `/settings`) are fine for per-caller resources. `/me` avoids passing your own ID and sidesteps a class of ID-swapping mistakes.
- **Search** that outgrows query strings (large filters, sensitive terms that shouldn't appear in URLs and logs) can be `POST /orders/search`; say it is safe and non-mutating, and don't cache it as if it were not.
- **Bulk operations:** decide between many single calls (simple, retriable per item), a batch endpoint with per-item results (`207`-style bodies or a custom result list), or an async job. State atomicity: all-or-nothing or partial, and how the client learns which items failed.

## Names and paths

- Lowercase, hyphen or underscore separators: pick one for paths and one for JSON keys, and keep them. Case in JSON (snake_case vs camelCase) follows the consumers' language; consistency matters more than which.
- No verbs for CRUD (`POST /orders`, not `POST /createOrder`). No file extensions.
- Path segments identify, query parameters filter, sort, page or select. Never put secrets in URLs (they land in logs, history and referrers).
- Trailing slash and case handling: choose one canonical form and redirect or reject the other consistently.

## Method semantics (RFC 9110)

| Method | Meaning | Safe | Idempotent | Notes |
|--------|---------|------|------------|-------|
| GET | Retrieve | Yes | Yes | No side effects, no body semantics; cacheable |
| HEAD | GET without body | Yes | Yes | Same headers as GET |
| OPTIONS | Capabilities | Yes | Yes | CORS preflight lives here |
| POST | Create or process | No | No | Retrying can duplicate; see `reliability.md` |
| PUT | Replace at a known URL | No | Yes | Full representation; also creates when the client picks the ID |
| PATCH | Partial change | No | Not guaranteed | Idempotent only if the patch is (a "set" is, an "append" or "increment" is not) |
| DELETE | Remove | No | Yes | Repeat may return 404 or 204; say which |

- **Safe and idempotent are about intended server state, not response codes.** A repeated `DELETE` returning 404 the second time is still idempotent.
- **PUT vs PATCH:** PUT replaces the whole resource, so omitted optional fields reset. If clients can't be trusted to send everything (or fields are server-managed), offer PATCH and say which format: JSON Merge Patch (RFC 7396; `null` removes a field, so it can't set a literal null) or JSON Patch (RFC 6902; explicit operations). A bespoke "send the fields you want to change" is fine if you define how `null` and absent differ.
- Don't use GET for anything that changes state, even "harmless" things like marking read; prefetchers, crawlers and link scanners will trigger it.

## Status codes

Choose codes that let a client decide what to do next without parsing the body.

| Code | Use | Client reaction |
|------|-----|-----------------|
| 200 | Success with a body | |
| 201 | Created; add `Location` (and usually the representation) | |
| 202 | Accepted for async processing; point to a status resource | Poll or await webhook |
| 204 | Success, no body (DELETE, some PUT/PATCH) | |
| 304 | Conditional GET matched | Use cache |
| 400 | Malformed request (bad JSON, wrong types, missing parameter) | Fix the request |
| 401 | Not authenticated, or credentials invalid/expired; include `WWW-Authenticate` | Re-authenticate |
| 403 | Authenticated but not allowed | Don't retry as is |
| 404 | No such resource, **or you may not know it exists** | |
| 405 | Method not allowed on this path; send `Allow` | |
| 406 / 415 | Cannot produce the accepted type / unsupported request content type | |
| 409 | Conflict with current state (duplicate, version clash, invalid transition) | Re-read, decide |
| 410 | Gone (deliberately removed) | Stop using |
| 412 | Precondition failed (`If-Match` mismatch) | Re-read, merge, retry |
| 413 / 414 | Body or URL too large | |
| 422 | Well-formed but semantically invalid (validation, business rule) | Fix the data |
| 428 | Precondition required (server demands `If-Match`) | Add the header |
| 429 | Rate limited; send `Retry-After` | Back off |
| 500 | Unexpected server error | Retry with care |
| 502 / 503 / 504 | Upstream failure / unavailable / timeout; `Retry-After` on 503 | Retry with backoff |

Rules:

- **400 vs 422:** a defensible split is 400 for requests that can't be parsed, 422 for parsed-but-invalid. Many APIs use only 400 for both; either is fine if applied consistently and the problem `type` distinguishes cases.
- **403 vs 404 for other people's objects:** returning 403 confirms the object exists. Choose per resource: use 404 where existence is itself sensitive (other tenants' records, private users); 403 where the caller legitimately knows the object exists. Apply the same choice for "doesn't exist" and "not yours" so the two can't be told apart by response or timing.
- **Never 200 with an error body.** Clients, proxies, retry logic and monitoring all read the status.
- **Don't invent codes.** Use the nearest standard one and carry detail in the problem `type`.
- 5xx should mean the server failed, not that the client sent something bad; otherwise error-budget alerts (`observability`) fire on client mistakes.

## Identifiers

- **Opaque strings** in JSON, always, even when stored as integers. Reasons: 64-bit integers lose precision in JavaScript (above 2^53), types can change later, and clients stop doing arithmetic on them.
- **Format:** random (UUIDv4, or time-ordered UUIDv7/ULID for index locality) or prefixed (`ord_...`, helps humans and logs tell types apart). Decide once.
- **Unguessable IDs do not secure anything.** Sequential integers leak volume and invite enumeration, which is a reason to prefer random IDs, but access control must hold even if an attacker knows every ID (`api-security.md`).
- Natural keys as public IDs (emails, usernames, SKUs) leak personal data into URLs and logs and can't change without breaking links; use a surrogate ID and expose the natural key as a field or filter.
- A client-supplied ID (idempotent `PUT /things/{client-id}`) is a legitimate way to get safe creates; validate format and ownership.

## Filtering, sorting, selection

Covered in `contracts.md`. Keep the vocabulary small and the same across collections.

## When REST is the wrong tool

REST over HTTP is the default for resource-shaped, cacheable, multi-consumer APIs. Consider another style when:

| Situation | Better fit | Costs to plan for |
|-----------|-----------|-------------------|
| Many different clients each need different slices of related data; round trips dominate | GraphQL | Per-field authorization, query cost/depth limits, caching is harder, N+1 on the server, persisted queries |
| Same team owns client and server in one codebase and both are TypeScript | End-to-end typed RPC (e.g. tRPC-style) | Not a public contract; no non-TS consumers |
| Internal service-to-service, strict schemas, streaming | gRPC / Protobuf | Browser support needs a proxy; tooling and debugging differ |
| Server must push updates | Server-Sent Events (one way), WebSocket (two way) | Connection scaling, reconnect and missed-event handling, auth on long-lived connections |
| Other systems react to things that happened | Webhooks or an event/message broker | At-least-once delivery, ordering, replay (`reliability.md`) |
| Long-running work | Async job resource | Status model, cancellation, result retention |

Whichever style: the same questions apply (consumers, failure, authorization, evolution). Say which style is chosen and why in the decision table. Detailed GraphQL or gRPC design is outside this skill; flag where its rules differ and keep the authorization and evolution sections of this skill in force.
