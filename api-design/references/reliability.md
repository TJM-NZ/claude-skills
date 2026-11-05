# Reliability: Retries, Concurrency, Async, Webhooks, Caching

A client that times out does not know whether the server did the work. Good API design lets that client try again safely and lets two clients edit without erasing each other.

## Idempotency

`GET`, `PUT` and `DELETE` are idempotent by definition (`resources.md`). Creation and other `POST` operations are the problem: a retry after a timeout can charge twice, send two emails or create two orders.

### Idempotency keys for POST (and any non-idempotent PATCH)

The client sends a unique key per **logical operation**; the server stores the outcome and returns it for repeats.

- Header name `Idempotency-Key` is the de facto convention and an IETF **Internet-Draft** (`draft-ietf-httpapi-idempotency-key-header`, still a draft as of its draft-08 revision; check the current status). Treat the shape below as a sound design, not a ratified standard, and document your exact rules.
- **Key:** client-generated, high-entropy (UUID or random string), **reused unchanged on every retry of the same operation** and never derived from amount plus time or other mutable data. A new key means a new operation. Set a maximum length.
- **Server behaviour:**
  1. First request with a key: record the key (scoped to the caller/tenant and endpoint), process, store the response status and body.
  2. Repeat with the same key and the **same request**: return the stored response (same status), without redoing side effects.
  3. Same key, **different request body or endpoint**: reject with an error (a client bug); the draft uses 422 for this. Compare a fingerprint of the request.
  4. Same key while the first is **still in progress**: return `409` (conflict), or wait; don't start a second execution.
  5. Retain keys for a documented window (commonly 24 hours or longer; choose from how long clients retry), then expire.
- **Make the check and the work atomic:** the key insert and the business write need a unique constraint and a transaction (or equivalent), otherwise two concurrent requests both pass. The mechanics belong to `data-validation/integrity.md`.
- Failures: store the outcome of deterministic failures (validation errors) if you want repeats to be identical; don't store transient 5xx results that a retry should re-attempt. State which.
- Require the header on endpoints with money or external side effects; answer a missing one with a clear 400 problem.

### Natural idempotence (often simpler)

- **Client-chosen resource IDs** with `PUT /things/{id}` make "create" idempotent: a repeat finds the same ID. Add a unique constraint.
- **Set, don't increment:** design operations as "set quantity to 5" rather than "add 1" where the user's intent allows.
- **Unique business keys** (one refund per payment, one invoice per order) enforced in the database turn a duplicate into a conflict the API maps to 409 with the existing resource's location.

## Optimistic concurrency

Two clients read a resource, both edit, and the later write silently discards the earlier one (lost update). Prevent it where edits can overlap.

- Return a validator: `ETag` (or a `version` field) on `GET`.
- Require `If-Match: <etag>` on `PUT`/`PATCH`/`DELETE`. Mismatch → `412 Precondition Failed`; missing header when you require it → `428 Precondition Required`. Client re-reads, merges, retries.
- A `version`/`updated_at` field in the body is an acceptable alternative; the rule is the same (compare-and-set in the database, not read-then-write in code).
- Use **weak vs strong ETags** appropriately; a hash of the representation works; a timestamp with second resolution doesn't (two edits in one second collide undetected).
- Decide where last-write-wins is acceptable (low-stakes preferences) and say so.

## Rate limits and quotas

- Limit per caller (API key, user, tenant) and, separately, per IP for unauthenticated routes; add stricter limits on expensive or sensitive endpoints (login, search, export, AI calls).
- Respond `429` with `Retry-After` (seconds or HTTP date). `503` with `Retry-After` for load shedding.
- Rate-limit headers (remaining, reset) are common; an IETF draft (`RateLimit` header fields) is in progress and vendors use different names. Choose names, document them, and verify the draft's status if you want to align.
- Define the algorithm in the contract at the level clients need (per minute, burst allowance, whether failed requests count), not internal details.
- Quotas (monthly volume) are a business contract; return a distinct problem `type` from transient rate limiting so clients don't retry a quota error.
- Clients: document the expected backoff (exponential with jitter) so your own SDK and partners behave. See `resilience/retries.md` for the caller-side detail.

## Long-running operations

Anything that can exceed a normal request timeout (exports, imports, media processing, AI generation, bulk changes) should not hold the connection.

1. `POST /exports` returns `202 Accepted` with `Location: /exports/{id}` (and the job resource in the body).
2. `GET /exports/{id}` returns `status` (`queued | running | succeeded | failed | cancelled`), progress if known, timestamps, and on success a link to the result or the result inline; on failure a problem object.
3. Optionally `Retry-After` hints the polling interval; or push completion via webhook.
4. Define cancellation (`DELETE` or a `cancellations` sub-resource), result retention (how long the file is available), and whether the job is idempotent by key.
5. Status resources are authorised like any other (`api-security.md`), since job IDs often end up in logs.

Large uploads: issue a presigned URL or use a resumable upload protocol rather than passing big bodies through the API; validate size and type server-side after upload (`security-audit` for upload handling).

## Webhooks (events sent to the consumer)

Treat a webhook as an API the consumer hosts and you call, with the usual failure modes reversed.

- **Delivery is at-least-once.** Consumers must dedupe by a stable **event ID** included in every delivery.
- **Ordering is not guaranteed.** Include a timestamp or sequence/version, and keep payloads small enough that consumers can fetch current state (`GET /orders/{id}`) instead of trusting event order. A "thin event" (type plus resource ID) avoids stale-data bugs and over-sharing.
- **Authenticity:** sign each payload (HMAC over the raw body with a per-endpoint secret) with a timestamp in the signed content, and tell consumers to verify the signature on the raw bytes and reject old timestamps (replay window of minutes). Support secret rotation with an overlap period. A community specification (Standard Webhooks) exists for header names and scheme; verify it if you want to align.
- **Retries:** exponential backoff with jitter for non-2xx or timeouts, for a documented period (hours to days), then mark the endpoint failing and notify the owner. Consumers should respond fast (`2xx` after queueing) and process asynchronously.
- **Consumer protection:** per-endpoint rate limits and circuit breaking so one dead consumer doesn't back up the sender; a replay tool or event log API for missed events.
- **SSRF:** a user-supplied callback URL is a server-side request to an address the user chose; block private, loopback and metadata addresses, validate after DNS resolution and on redirects (`security-audit`).
- **Versioning:** event payloads are a contract (`evolution.md`); version event types or payload schema.
- Document: event catalogue, example payloads, retry schedule, signature verification sample, IP allowlist if any, how to test.

## Caching and conditional requests

- Support `ETag` / `If-None-Match` on `GET` for resources that are fetched often: `304` saves bandwidth and gives clients cheap polling.
- Set `Cache-Control` deliberately. Responses containing user-specific data: `private` or `no-store`; never let a shared cache or CDN store authenticated responses by accident, and list the headers that vary the response in `Vary`.
- `POST` responses are not cached by default; don't rely on it for safety.
- Compression (`gzip`/`br`) and HTTP/2 or HTTP/3 are transport concerns for the platform; mention only if payloads are large.

## Timeouts and partial failure (contract level)

- State a server-side request timeout clients can plan around, and how long async results persist.
- When an operation calls other systems, define what the caller sees if a dependency is down (503 with `Retry-After`, or a degraded response with a flag) rather than a generic 500 (`resilience/degradation.md`).
- Bulk endpoints: define behaviour on partial failure and make per-item results idempotent.

## Anti-patterns

- POST creates with no way to retry safely, on money or message-sending endpoints
- Idempotency keys that the server regenerates, or derived from changing data
- Read-modify-write updates with no version check
- Rate limiting with no `Retry-After`, or no distinction between rate and quota
- Long-running work held on an open request
- Webhooks without signatures, event IDs, or a retry policy; payloads that assume ordered delivery
- Authenticated responses cacheable by shared caches
