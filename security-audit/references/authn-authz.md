# Authentication and Authorisation

Authorisation failures (broken access control) are the most common serious web vulnerability class. Check them first, using the route table from `method.md`.

## Authorisation

**Missing authentication.** Routes or handlers reachable without a session or token that should require one. Compare the route table to the auth middleware coverage. Severity: Critical for data or admin actions. If protection lives only in framework middleware or a proxy, check alternative paths (data and prefetch routes, locale prefixes, encodings) and the framework version's advisories; handlers should authorise too.

**Broken object-level authorisation (IDOR/BOLA).** A resource is fetched or changed by a client-supplied ID with no check that the caller may access it.
- Look for: `findById(req.params.id)`, `WHERE id = ?` with no owner or tenant condition, sequential IDs.
- Fix: include the owner or tenant in the query (`WHERE id = ? AND owner_id = ?`), or load then verify, and return 404 or 403 uniformly.
- Severity: High to Critical.

**Function-level authorisation.** Admin or privileged operations gated only in the UI, or by a role check missing on one verb or alternative route. Enforce roles on the server for every route, including `PUT`/`PATCH`/`DELETE` variants.

**Mass assignment.** Request bodies bound directly into models, letting a caller set `role`, `isAdmin`, `ownerId`, `price`.
- Fix: an explicit allowlist of writable fields, or a typed input schema separate from the model.

**Multi-tenant isolation.** The tenant comes from the verified token or session, never from the request body or URL. Cache keys, background jobs, file paths and search indexes include the tenant. Prefer database-enforced isolation (row-level security, `data-stores.md`) as defence in depth.

## Authentication

**Passwords.**
- Hashed with a memory-hard KDF (argon2id, scrypt) or bcrypt/PBKDF2 with parameters from the current OWASP guidance; never plaintext, MD5, SHA-1 or a bare fast hash. Plaintext storage is Critical; a weak fast hash is High.
- Policy favours length and breached-password checks over arbitrary complexity rules. No silent truncation.

**Sessions and cookies.**
- Cookie flags: `HttpOnly`, `Secure`, an appropriate `SameSite`.
- A new session ID after login (fixation), invalidated on logout and on password change, with idle and absolute timeouts.
- Server-side invalidation exists for stolen sessions.

**Tokens (JWT and similar).**
- Signature actually verified (not just decoded); algorithm allowlisted; `none` rejected; `exp`, `iss`, `aud` checked; strong secret or proper key management.
- No sensitive data in the payload. Storage trade-off: `localStorage` is readable by any XSS; an `HttpOnly` cookie needs CSRF protection.
- Refresh tokens rotate; a revocation path exists.

**OAuth / OIDC.** `state` verified (CSRF); PKCE for public clients; exact-match redirect URI allowlist; `nonce` for OIDC; tokens validated for audience; authorisation codes single-use.

**Password reset and email verification.**
- Tokens from a CSPRNG (128 bits or more), stored hashed, expiring, single-use.
- Links built from configured base URLs, not the `Host` header (poisoning).
- Identical responses whether or not the account exists.

**Enumeration and brute force.**
- Login, reset and registration responses and timing don't reveal whether an account exists.
- Rate limits and lockout or backoff on login, reset and MFA endpoints (`web-api.md`).

**MFA.** Enforced where promised, with no bypass path (alternate login routes, API tokens, "remember me"), safe recovery codes, rate-limited verification.

**Service credentials and API keys.** Scoped, rotatable, stored hashed where possible, never in URLs or client code (`crypto-secrets.md`).

## Reporting

Cite the route and the missing check. Map to CWE-306 (missing authentication), CWE-862/863 (missing or incorrect authorisation), CWE-639 (IDOR), CWE-915 (mass assignment), CWE-384 (session fixation), CWE-640 (weak password recovery), CWE-307 (brute force), under OWASP Broken Access Control or Authentication Failures (verify the category names for the edition you cite).
