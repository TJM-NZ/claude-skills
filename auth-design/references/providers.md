# Build vs Buy: Choosing an Auth Provider or Library

No provider is named or ranked here; products change faster than this file. The task is to decide **how much to own** and then evaluate any candidate against criteria taken from the requirements, using the candidate's current documentation (mark facts "verify current docs").

## The options

| Option | You own | Typical fit |
|--------|---------|-------------|
| Hosted identity service (SaaS) | Little: integration, authorization model | Small teams, fast start, need for SSO/MFA/passkeys without building them |
| Self-hosted identity server (open source) | Operations, upgrades, availability, security patching | Data-residency or cost-at-scale needs; team can run it |
| Auth library in your app | User table, sessions, flows; the library handles protocol details | Want control of data and UX with maintained building blocks |
| Framework/platform built-in (database-platform auth, framework scaffolding) | Varies; tied to the platform | Already committed to that platform |
| Build from primitives | Everything, including crypto choices and recovery | Rarely justified; reserve for very unusual requirements |

Even with a provider, you still own: **authorization** (roles, tenancy, object checks), the data model linking provider users to your records, session handling at your edge, recovery policy and the product-specific flows. A provider does not make an app secure by itself.

## Criteria to apply

Rate each as must-have, nice-to-have or irrelevant from the discovery answers, then check candidates.

**Features**
- Sign-in methods needed now and soon: passwords, magic links, social, passkeys, SSO (SAML and OIDC), SCIM provisioning, MFA types.
- Organisations/tenants, invitations, roles, org switching: native, or you build them on top?
- Machine access: API keys, service accounts, OAuth client credentials, token exchange.
- Account recovery controls; admin/impersonation tools; audit logs; webhooks/events.

**Security and compliance**
- Password hashing and breach checks; MFA enforcement policies; session controls (lifetimes, device list, revoke).
- Certifications and attestations your customers will ask for; breach history and disclosure practice; pen-test reports.
- Where data is stored (regions); sub-processors; DPA terms.

**Integration**
- First-class SDK for your stack and rendering model (server-rendered, SPA, mobile, edge); middleware and session verification at the edge or in each service.
- How identity reaches your database: user ID mapping, claims in tokens, row-level security integration, webhooks to sync users.
- Customisation of UX and emails, custom domains, localisation, accessibility of the hosted/embedded UI (`accessibility`).
- Local development and testing: test users, sandbox, CI.

**Operations and risk**
- **Availability dependency:** if the provider is down, nobody signs in. What is the SLA, status history, and your degraded-mode plan (existing sessions keep working?)
- **Pricing model and growth:** per monthly active user, per connection (SSO often costs extra), per feature tier; model costs at 10× the users. 
- **Lock-in and exit:** can you export users **with password hashes** (and in what algorithm), MFA enrolments and identities? Passkeys and TOTP secrets are often not portable; moving may force re-enrolment. Can you keep your own stable user ID?
- Rate limits and quotas on the provider's APIs; support responsiveness.
- Longevity: ownership, open-source licence and activity, roadmap stability; acquisition risk.

## Questions that decide it

1. Do customers need enterprise SSO or SCIM in the next 12 months? If yes, favour options that include them without bespoke work.
2. Must user data stay in your database/region? That pushes toward library or self-hosted.
3. How many people can operate and patch an identity system? If "nobody", buy.
4. How many tenants/roles/permissions do you need, and does the provider model them natively or leave authorization to you?
5. What is the worst day: provider outage, price rise, security incident at the provider? What is your plan?
6. How hard is it to leave in two years?

## Integration patterns to specify

- **Source of truth for users:** your database keeps `users` with a stable internal ID and a mapping `(provider, subject)`; never use the provider's mutable email as a key.
- **Authorization data lives in your system** (memberships, roles) and is joined to the provider identity; claims from the provider are inputs, verified server-side.
- **Verification point:** validate provider sessions/tokens on the server for every protected request (middleware **and** handlers/data layer; see `frameworks.md` on middleware gaps).
- **Syncing:** webhooks for user created/deleted/updated are at-least-once and unordered (`api-design/reliability.md`); handle duplicates and missed events with periodic reconciliation.
- **Secrets:** provider API keys server-side only; separate keys per environment; rotation plan.
- **Fallback:** document break-glass access for owners if the provider is unavailable or a tenant's SSO breaks.

## Migration and exit

Plan on day one: export format, hash algorithm compatibility (lazy migration: verify the old hash on first login then rehash), forced re-enrolment for MFA/passkeys, session cutover, cache of provider claims, and communication to users. Write the exit plan into the decision log even if you never use it.

## Output

In the spec, give: requirements that drove the choice, the chosen option class (hosted, self-hosted, library, platform, custom), the candidates assessed by criterion, what the choice handles natively, what you must build, the main risk and the exit plan. Don't recommend a product on reputation; state which requirement it satisfies and what to verify before committing.

## Anti-patterns

- Choosing by familiarity or a blog post without checking tenancy, SSO and exit
- Treating the provider as the authorization system
- Using email as the primary key; no mapping table
- Provider session verified only in client code or only in middleware
- No plan for outages, price changes or export
- Building custom cryptography or protocol handling because "the library is too much"
