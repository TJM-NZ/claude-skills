# API Security Rules for the Spec

This module covers what an API **design** must state so that security holds. Detailed vulnerability hunting (injection, SSRF, crypto, headers, secrets) is `security-audit`; sessions, roles and sign-in are `auth-design`. The OWASP API Security Top 10 (2023 edition) frames the most common design-level failures: object-level authorization (API1), authentication (API2), property-level authorization (API3), unrestricted resource consumption (API4), function-level authorization (API5), sensitive business flows (API6), SSRF (API7), misconfiguration (API8), inventory (API9) and unsafe consumption of third-party APIs (API10). Verify the current list on owasp.org.

## Object-level authorization (BOLA / IDOR)

The most common serious API flaw: `GET /invoices/123` checks that you are logged in but not that invoice 123 is yours.

- **Rule for every endpoint taking an ID** (path, query, body, nested): the server verifies that **this caller may perform this action on this object**, by loading the object through a scope (`WHERE id = ? AND tenant_id = ?`) or by an explicit policy check, every time. Do not rely on the ID being hard to guess.
- Scope from the **session or token**, not from client-supplied values (a `tenant_id` or `user_id` in the body/path is input to verify, not an authority).
- Applies equally to: list/search/export endpoints (filter by scope), bulk endpoints (check each item), nested resources (check parent and child), file downloads, webhook/job/status resources, and `expand`/`include` relations (a permitted parent may embed a forbidden child).
- Decide per resource whether "not yours" returns 404 or 403 (`resources.md`) and make the two indistinguishable where existence is sensitive.
- In the spec's endpoint table, put the **ownership rule** in the Auth column (e.g. "member of the order's workspace", "owner or admin"), not just "authenticated".
- Review test: pick two accounts (or tenants), call each endpoint with the other's IDs; every one must fail. Suggest this as an automated test (`testing`).

## Function-level authorization

Admin or privileged operations must be separated and checked by role/permission on the server (API5). Do not hide them by path secrecy (`/admin/...` reachable by anyone authenticated) or by absence from the UI. Different HTTP methods on the same path may need different permissions (anyone `GET`, only editors `PATCH`).

## Property-level authorization (BOPLA): over-exposure and mass assignment

Two sides of one flaw (API3):

- **Excessive data exposure:** the response includes fields the caller shouldn't see (password hashes, internal flags, other users' emails, cost prices, `is_admin`) because the handler returns the whole database object and relies on the client to ignore the extras.
  - Rule: responses are built from an **explicit response schema** per resource and, where roles differ, per audience. Allowlist fields; never serialise the model.
- **Mass assignment:** the request body is bound directly onto a model, so a caller can set `role`, `is_admin`, `tenant_id`, `price`, `status`, `verified` or `owner_id`.
  - Rule: **separate input schemas** (create, update) that list only caller-settable fields, rejecting or ignoring everything else. Sensitive state changes (role, plan, ownership, verification, refunds) go through dedicated operations with their own authorization.
- Apply the same thinking to `fields=`/`expand=`/`include=` and to GraphQL field selection.
- Write the field-level visibility in the spec for anything sensitive (a column "visible to" in the shape table).

## Resource consumption (API4)

- Every list has a **maximum page size**; every upload a **size limit**; every expensive operation (search, export, report, AI call) a **rate limit or quota** and a timeout.
- Bound request bodies, array lengths, nesting depth, string lengths and filter complexity. GraphQL needs depth/cost limits; bulk endpoints need item caps.
- Limit concurrency per caller on heavy endpoints; make expensive work asynchronous (`reliability.md`).
- Costs that scale with usage (SMS, email, AI tokens, third-party calls) need per-account budgets so a stolen key can't run up a bill.

## Sensitive business flows (API6)

Some flows are harmful when automated even if each call is legal: bulk purchases of limited stock, coupon and referral abuse, account creation, password reset floods, scraping. Identify them with the owner and specify limits, friction (step-up verification, CAPTCHA where appropriate), and monitoring (`observability`).

## Authentication touchpoints in the spec

Details in `auth-design`; the spec must still say:

- Which scheme each endpoint uses (session cookie, bearer token, API key, mTLS, none) and the **scopes/permissions** needed per operation.
- Public endpoints, listed explicitly. Unauthenticated means no data scoped to a user.
- Tokens travel in the `Authorization` header (not URLs). `401` carries `WWW-Authenticate`.
- Error behaviour that doesn't reveal whether an account, key or resource exists beyond what the caller is entitled to.
- Cookie-authenticated APIs need CSRF protection; token-in-header APIs don't, but then need XSS protection for where the token is stored (`auth-design/sessions-tokens.md`).
- CORS: an explicit allowlist of origins, no wildcard with credentials. State it in the spec for browser-facing APIs.

## Transport, headers, data minimisation

- HTTPS only, with HSTS for browser-facing hosts; no mixed environments exposing the plain-HTTP API.
- Return only what the consumer needs; avoid logging bodies containing credentials, tokens or personal data (`observability/logging.md`).
- Don't put secrets or personal data in URLs or query strings.
- Security-relevant response headers (`Content-Type`, `X-Content-Type-Options`, `Cache-Control: no-store` for sensitive responses) in `reliability.md`/`contracts.md`.

## Inventory and consumption of third-party APIs

- **Inventory (API9):** know every environment and version that is exposed (old versions, staging, debug endpoints, undocumented routes). In review mode, compare the route table to the spec and flag undocumented routes. Retired versions should be actually switched off.
- **Third-party responses (API10):** data from upstream APIs is untrusted: validate it like user input (`data-validation`), set timeouts (`resilience`), and don't pass it through to clients unfiltered.

## Review checklist

For each endpoint in the inventory:

1. Who may call it, and is the rule on the object (not just the login) written and enforced?
2. Does the response expose only allowed fields? Does the request accept only allowed fields?
3. Is every list bounded; every costly operation limited?
4. Are privileged operations separated and checked by function?
5. Is anything reachable that the spec doesn't list?

Findings that look exploitable go to `security-audit` with the endpoint and the missing check named.

## Anti-patterns

- "Authenticated" as the only authorization rule
- Trusting `tenant_id`/`user_id`/`role` from the body or path
- Returning ORM objects; binding request bodies straight to models
- Hidden admin routes; old API versions left running
- No size or page limits; no per-account cost caps
- Different error messages for "not found" and "not yours" on sensitive objects
