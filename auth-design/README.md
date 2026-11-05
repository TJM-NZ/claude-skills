# Auth Design

Design or review authentication and authorization. Starts from what is protected and from whom (a short threat model), then produces a spec for approval: entity and tenancy model, permission matrix, sign-in and recovery flows, session and token strategy, protected resources and where each is enforced, and build-vs-buy criteria. In review mode it builds an **access map** from the code (read-only) and reports gaps. Provider-neutral. No implementation code.

## Modules

| Module | Covers |
|--------|--------|
| `method.md` | Discovery, threat model, design order, review workflow, spec template |
| `model.md` | Actors, entity models by tenancy pattern, authorization models, permission matrix, invariants, tenant scoping, invitations, admin and impersonation |
| `authentication.md` | Sign-in methods, passwords (NIST-aligned), passkeys, MFA, account recovery, enumeration, account linking, SSO, lifecycle |
| `sessions-tokens.md` | Sessions vs tokens, cookies, lifetimes, revocation, JWT and refresh tokens, OAuth/OIDC hygiene, API keys, service identity |
| `providers.md` | Build vs buy options, criteria for evaluating any provider, integration patterns, exit plan |
| `frameworks.md` | Optional: locating auth code, middleware pitfalls, SSR/SPA/mobile/serverless, database-level authorization, testing |

## How it works

1. Chooses design or review mode; asks about assets, actors, tenancy, sign-in methods, authorization needs and constraints.
2. In review mode builds an **access map**: every entry point, how identity is established, where access is decided.
3. Writes a short threat model and decides in order: tenancy and authorization, authentication and recovery, sessions and tokens, enforcement points, build vs buy.
4. Outputs decisions, entity model, permission matrix, flows, protected resources, provider criteria and open questions (or findings with severity and confidence); waits for approval.

## Principles

- **Threat model first,** then mechanisms.
- **Authorization on the server, at the object, scoped from the session.**
- **Recovery and fallback paths set the real strength.**
- **Everything revocable,** with a stated speed.
- **Criteria over brands.** No provider is ranked; each is checked against requirements and current docs.
- **Standards cited with care:** NIST SP 800-63B Rev 4, OWASP cheat sheets, RFC 9700, WebAuthn; drafts and unverified figures are marked.

## Related

`api-design` | `security-audit` | `data-validation` | `resilience` | `observability` | `testing`
