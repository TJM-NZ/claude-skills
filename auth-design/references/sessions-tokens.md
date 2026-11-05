# Sessions, Tokens, OAuth and Service Identity

Anchors: OWASP Session Management and JWT cheat sheets, RFC 9700 (OAuth 2.0 Security Best Current Practice, 2025), the OAuth 2.1 draft (still a draft; check status), OpenID Connect Core, RFC 6265bis for cookies. Verify specifics against current documents.

## Choosing the mechanism

| Option | How it works | Fits | Costs |
|--------|--------------|------|-------|
| Server-side session + cookie | Random opaque ID in a cookie; state in a store | Server-rendered apps, same-site SPAs, anything needing instant revocation | Session store (database/cache) and its availability; sticky/shared state in serverless |
| Stateless signed token (JWT or similar) | Signed claims the server verifies without lookup | Service-to-service, short-lived access tokens, multi-service verification | Can't be revoked until expiry unless you add a denylist or short lifetimes; claims go stale; easy to misconfigure |
| Short access token + rotating refresh token | Access token (minutes) plus a refresh token held securely | Mobile apps, API clients, SPAs behind a BFF | Refresh-token storage, rotation and reuse detection to build or buy |
| Opaque access tokens (introspected) | Random token, server looks it up | Revocable API tokens with scopes | A lookup per request (cacheable) |

Default for a typical web app: **server-side sessions** (or provider-managed equivalents). JWT is not "more modern" for browser sessions; it trades revocability for statelessness, which most single-service apps don't need. Where stateless verification across several services matters, use short-lived signed tokens with a clear revocation story.

## Session cookies

- **Attributes:** `HttpOnly` (not readable by scripts), `Secure` (HTTPS only), `SameSite=Lax` (or `Strict` where workable) as the CSRF baseline, narrow `Path`/`Domain` (omit `Domain` for host-only cookies); consider the `__Host-` prefix, which enforces secure, host-only, path `/`. Verify current browser behaviour.
- **ID quality:** at least 128 bits from a CSPRNG (OWASP), no embedded personal data, no meaning.
- **Fixation:** issue a **new session ID on login** and on privilege change (step-up, role switch); invalidate the old.
- **Lifetimes:** both an **idle timeout** and an **absolute timeout**, chosen by risk (minutes-to-hours idle for sensitive apps; days to weeks absolute with "remember me" being an explicit, revocable longer-lived credential).
- **Logout:** destroys the session on the **server**, not only the cookie.
- **Binding and anomaly:** store coarse device info for the session list; consider re-auth on large changes; don't hard-bind to IP (mobile networks change).
- **CSRF:** cookie-authenticated state-changing requests need CSRF defence: SameSite plus a synchroniser or double-submit token for non-GET, or verifying `Origin`/`Fetch-Metadata` headers; never change state on GET.
- **Storage:** sessions belong in a store you control and can enumerate per user, so "sign out everywhere" and removal from a workspace work.

## Tokens (JWT and similar)

If tokens are used:

- **Verify everything:** signature with an **allowed-algorithm list** (never trust the token's `alg`, never accept `none`), `iss`, `aud`, `exp`, `nbf`, and a key ID lookup from a trusted key set. Use a maintained library; reject tokens meant for a different service or purpose.
- **Short access-token lifetime** (minutes), because revocation is otherwise delayed until expiry.
- **Keys:** asymmetric signing (public keys published via JWKS) when many services verify; symmetric secrets only when one party signs and verifies. Plan key rotation (`kid`) and storage of private keys in a secrets manager.
- **Claims:** identifiers and coarse scopes, not secrets or large PII (tokens are encoded, not encrypted). 
- **Roles in tokens:** a trade-off, not a prohibition. Role claims go stale until the token expires or is refreshed. Acceptable with short lifetimes and re-fetching on sensitive actions; for fast-changing or high-risk permissions (member removal, plan change), check server-side on each request or maintain a revocation/version mechanism (for example a per-user `token_version` or session-epoch checked against a cache).
- **Refresh tokens:** long-lived, so protect them: store hashed server-side, **rotate on every use**, detect reuse of an old token (treat as theft and revoke the family), bind to client, expire absolutely and on inactivity.
- **Token storage in browsers:** `localStorage`/`sessionStorage` are readable by any script on the page (XSS exposes them). Prefer `HttpOnly` cookies, or a **backend-for-frontend (BFF)** that holds tokens server-side and gives the browser a session cookie (the pattern IETF guidance for browser-based apps recommends; verify draft status). Mobile apps use the platform secure store (Keychain/Keystore).
- **Revocation:** know how a stolen token dies: expiry, denylist of IDs (jti), session/epoch check, or key rotation (nuclear).

## OAuth 2.0 / OpenID Connect hygiene

Applies when you are the client (social login, calling APIs) or the authorization server.

- **Authorization Code flow with PKCE** for browser, mobile and server apps. PKCE is required for public clients in RFC 9700 and for all clients in the OAuth 2.1 draft; use it everywhere.
- **Don't use** the implicit flow (token in the URL) or the resource-owner password grant; both are removed in OAuth 2.1 and discouraged by RFC 9700.
- **Redirect URIs:** exact string matching against a registered list (no wildcards, no open redirects on your own domain). Loopback redirect ports for native apps are the documented exception.
- **`state`** (CSRF) and, for OIDC, **`nonce`** (ID-token replay) on every request, verified on return.
- **ID token vs access token:** the ID token says who authenticated, for the client; the access token is for calling an API. Don't send ID tokens to APIs as access tokens, and validate `aud`.
- **Scopes** are what the user/app consented to; they limit tokens and are not a substitute for server-side authorization on the user's own permissions. Request the minimum.
- **Client authentication** for confidential clients (secret, private key JWT, mTLS); client secrets are server-side only, never in mobile or SPA bundles.
- Prefer sender-constrained tokens (DPoP or mTLS) for high-value APIs; verify support in your stack.
- If you issue tokens yourself, consider using a maintained authorization server/library instead of implementing the protocol.

## API keys

For programmatic access by developers or integrations:

- Generate with a CSPRNG; **show once**; store only a hash (plus a short non-secret prefix for identification and a checksum so leaked keys can be recognised by secret scanners).
- Scope per key (permissions, tenant, environment, IP allowlist optional); name them; record owner, created, last used.
- Rotation: two active keys during overlap; expiry for long-lived keys; revocation takes effect immediately.
- Keys travel in headers, never URLs; exclude them from logs and error messages.
- A key is an actor: audit its actions, rate limit it, and cap its costs. Removing a member who owns keys must revoke or reassign them.
- Registered with secret-scanning (public repos) so leaks are caught.

## Service-to-service identity

- Prefer **workload identity** (cloud IAM roles, SPIFFE, Kubernetes service accounts) or **mTLS** over long-lived shared secrets.
- Short-lived tokens obtained via client credentials, scoped per service and audience.
- Least privilege per service; separate identities per environment; network location is not authentication.
- Internal APIs still check the **end-user's** authorization when acting on their behalf (propagate identity, don't use a god-mode service account everywhere: the confused-deputy problem).
- Webhooks incoming from third parties: verify signatures (`api-design/reliability.md`).

## Revocation matrix

For each credential type, the spec says how it ends and how fast:

| Event | Sessions | Access tokens | Refresh tokens | API keys |
|-------|----------|---------------|----------------|----------|
| User signs out | destroyed | expire (short) | revoked | unaffected |
| Password reset / MFA change | all destroyed | expire | all revoked | decide: usually unaffected, notify |
| Removed from workspace | that workspace's context ended | scope dropped or expire | family revoked for that workspace | owned keys revoked/reassigned |
| Account suspended | all destroyed | denylist/epoch | revoked | revoked |
| Suspected theft | all destroyed | epoch bump / key rotation | revoked | rotated |

## Review checks

- Is session/token choice justified, and is revocation speed acceptable for the risk?
- New session ID on login; cookie flags correct; idle and absolute timeouts; server-side logout?
- JWT verification restricts algorithms, `iss`, `aud`, `exp`; keys rotated; lifetimes short; no secrets in claims?
- Refresh tokens rotated with reuse detection; browser tokens not in `localStorage`?
- OAuth: PKCE, exact redirect matching, `state`/`nonce`, no implicit/password grant, client secrets not in clients?
- API keys hashed, scoped, expiring, attributable; service credentials short-lived and least-privilege?
- CSRF handled for cookie-authenticated routes?

## Anti-patterns

- Long-lived JWT access tokens with roles inside and no way to revoke
- Tokens in `localStorage` with no XSS defences; refresh tokens that never rotate
- Same session across login (no ID regeneration); logout that only deletes the cookie
- Trusting `alg` from the token; unchecked `aud`
- Wildcard redirect URIs; implicit flow
- API keys stored in plaintext or shown repeatedly; one master key for everything
- Shared service account with admin power on every internal call
