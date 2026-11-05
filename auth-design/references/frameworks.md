# Stack Notes

Read only the sections that match the project. Use for locating auth code in review mode and for defaults in design; verify framework behaviour against current documentation.

## Locating auth in a codebase

Grep and glob for: `auth`, `session`, `login`, `signin`, `jwt`, `token`, `passport`, `oauth`, `oidc`, `saml`, `permission`, `policy`, `role`, `can(`, `authorize`, `middleware`, `guard`, `rls`/`policy` in SQL, and manifest entries for auth libraries and provider SDKs. Read config for cookie options, session stores, token lifetimes, allowed redirect URIs and provider dashboards where exported.

## Enumerate entry points, not just middleware

Build the list of everything that can run with the caller's identity: HTTP routes, framework-specific handlers (server actions, loaders/actions, API routes), GraphQL resolvers, RPC procedures, WebSocket/SSE handlers, queue consumers, cron endpoints, webhook receivers, file download routes, admin tools and storage URLs. For each, mark authentication and authorization present or absent. Unmarked rows are the findings.

## Middleware pitfalls (all stacks)

- Path-pattern matchers skip routes that don't match (new route prefixes, `/api` vs `/trpc`, static-looking paths, trailing slashes, different HTTP methods, internal rewrites, case differences).
- Middleware often can't run the full auth check (edge runtimes can't reach the database), so it only does a cookie-presence or token-signature check. That is authentication at best; **authorization still has to happen in the handler or data layer.**
- Framework-specific bypasses have occurred when middleware-only protection is trusted; keep checks close to the data and keep frameworks patched (`dep-audit`).
- Layout/page-level guards in server-rendered frameworks don't protect data fetched by separate endpoints or actions that can be called directly.

## Server-rendered apps (Next.js, Remix, SvelteKit, Rails, Django, Laravel)

- Session in an `HttpOnly` cookie; check the session in every loader/action/server action and API route, not only layout components.
- Server actions and form actions are public HTTP endpoints; treat them like routes: authenticate, authorize the object, validate input (`data-validation`).
- Caching: authenticated pages and data must not be cached across users (`Cache-Control`, framework data cache keys including the user/tenant).
- CSRF: framework defaults differ; verify they are on for cookie-authenticated mutations and for non-form content types.
- Redirect-after-login targets must be validated (open redirect).

## SPA + API

- Same-site deployment lets you use cookie sessions; cross-site requires CORS with credentials (explicit origins) and careful SameSite choices, or a BFF.
- Don't keep long-lived tokens in `localStorage`; see `sessions-tokens.md` (BFF pattern).
- The SPA's route guards are UX only; the API enforces everything.
- Token refresh logic: avoid refresh races (multiple tabs), handle revocation errors, clear state on logout across tabs.

## Mobile apps

- Authorization Code + PKCE via the system browser/ASWebAuthenticationSession/Custom Tabs; no embedded-WebView sign-in.
- Tokens in Keychain/Keystore; biometric unlock gates local access, not a server authentication factor by itself.
- Universal/app links for redirects (custom URL schemes can be hijacked); attestation (App Attest / Play Integrity) where abuse is a concern.
- Forced upgrade path for security fixes (`api-design/frameworks.md`).

## Database-level authorization (Postgres RLS and platform auth)

- Row-level security policies can enforce tenant isolation and ownership close to the data; they depend on the database knowing the caller's identity (claims set per request/transaction) and on **not using privileged service roles in request paths**, since those bypass RLS.
- Review: RLS enabled on every table exposed to clients; policies for each operation (select, insert, update, delete); `WITH CHECK` on writes; views and functions that run with the owner's rights (security definer) are common leaks; test with a non-privileged role. The `supabase` skill covers Supabase-specific behaviour.

## Serverless and edge

- Session stores must be shared (database/KV); in-memory sessions or rate-limit counters don't survive across instances.
- Edge runtimes limit crypto and database access: verify what your JWT/session library supports there.
- Cold starts and short timeouts affect token refresh and JWKS fetching; cache keys with expiry.

## Testing auth

- Cross-tenant/other-user access tests on every endpoint; expired, tampered and wrong-audience token tests; revoked session/token tests; recovery abuse tests (token reuse, expired link, enumeration timing); role-change propagation tests; invitation edge cases (reuse, wrong email, expired). See `testing`.
- Keep test credentials and keys out of fixtures that ship; never run destructive checks against production identities.
