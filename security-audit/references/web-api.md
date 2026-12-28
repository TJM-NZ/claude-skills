# Web and API Security

Browser-facing protections and API hygiene. Check which authentication style is used first: cookie-based sessions need CSRF defences; bearer-token APIs generally don't, but are sensitive to token storage and XSS.

## CSRF (CWE-352)

Applies to cookie-authenticated state-changing requests.
- Look for: mutations on `GET`; no anti-CSRF token or `Origin`/`Referer` check; session cookies with `SameSite=None` or no `SameSite`.
- Fix: `SameSite=Lax` or `Strict` cookies, CSRF tokens or double-submit cookies for state changes, `Origin` verification, mutations only via `POST`/`PUT`/`PATCH`/`DELETE`.

## CORS

- Look for: reflecting the request `Origin` back; `Access-Control-Allow-Origin: *` together with credentials (browsers block it, but it signals confusion); allowing the `null` origin; broad regex origin matching that accepts attacker-controlled hostnames.
- Fix: an exact-match allowlist of origins; credentials only for trusted origins; restrict methods and headers.
- CORS relaxes the browser's rules; it isn't authentication.

## Security headers

| Header | Check |
|--------|-------|
| `Content-Security-Policy` | Present; avoids `unsafe-inline`/`unsafe-eval` and wildcards; nonce- or hash-based for scripts; `frame-ancestors` set |
| `Strict-Transport-Security` | Set on HTTPS sites with a long `max-age` |
| `X-Content-Type-Options: nosniff` | Set |
| `X-Frame-Options` or CSP `frame-ancestors` | Set to prevent clickjacking on sensitive pages |
| `Referrer-Policy` | Restrictive enough not to leak URLs with tokens |
| `Permissions-Policy` | Disables unused powerful features |

Set them at one layer (framework middleware, reverse proxy) and check the live response where possible. Missing headers are usually Low to Medium; a missing CSP raises the impact of any XSS.

## Cookies (see also `client-side.md`, `edge-dns-email.md`)

Session and auth cookies: `HttpOnly`, `Secure`, `SameSite`, appropriate `Path`/`Domain` (avoid broad parent-domain scope), `__Host-` prefix where suitable, bounded lifetime.

## Rate limiting and abuse (CWE-770)

- Login, registration, password reset, MFA and OTP endpoints, search, export and any costly or SMS/email-sending endpoint need per-IP and per-account limits.
- GraphQL: depth and complexity limits, batching and alias limits, disabled introspection in production if the schema is sensitive.
- Request body, file, pagination (`limit` cap) and timeout limits.

## Excessive data exposure (CWE-200)

- Serialise explicit fields; don't return whole ORM objects (password hashes, tokens, internal flags, other users' data).
- GraphQL field-level authorisation, not only type-level.
- Error responses don't leak stack traces, SQL, file paths or framework versions.
- Debug endpoints, `/metrics`, `/actuator`, Swagger/GraphQL playgrounds protected or off in production.

## Input validation at the boundary

Validate type, length, range and format with a schema (Zod, Joi, Pydantic, JSON Schema) on every endpoint; reject unknown fields where mass assignment is a risk. Validation complements, and never replaces, parameterisation and output encoding.

## Webhooks and callbacks

Verify signatures (HMAC) over the raw body with a constant-time comparison; check a timestamp to limit replay; respond quickly; make handling idempotent (`business-logic.md`).

## WebSockets and server-sent events

Authenticate during the handshake; check `Origin`; authorise subscriptions per channel and per resource; limit message size and rate.

## API keys and tokens in transit

Keys in headers, not URLs (URLs end up in logs and referrers); scoped and rotatable; never shipped in client bundles (`crypto-secrets.md`).

## Reporting

CWE-352, CWE-346 (origin validation), CWE-1021 (clickjacking), CWE-770, CWE-200, CWE-209 (verbose errors), under OWASP Security Misconfiguration, Broken Access Control or the API Security Top 10 (verify edition).
