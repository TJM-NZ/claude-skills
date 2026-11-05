# Method: Threat-Model-First Auth Design and Review

## 1. Discovery

Ask in one message; skip what the repo answers.

1. **What is protected and what does a breach cost?** Personal data, money, health or children's data, business documents, admin power over others. Regulated data (payments, health, education) raises requirements.
2. **Actors.** Anonymous visitors, registered users, organisation admins, platform staff/support, other services, third-party apps acting for users. Which need to exist on day one.
3. **Tenancy.**
   - A) Simple: users only, no groups.
   - B) Single tenant: one shared workspace, roles within.
   - C) Multi-tenant: users belong to one or more organisations/workspaces.
   - D) Multi-tenant with sub-groups (teams, projects) that have their own access.
   - Can one person belong to several tenants? Can tenants be nested or share content with each other or publicly?
4. **Sign-in methods.** Email + password, passwordless email link/code, social login (which providers), passkeys, enterprise SSO (SAML/OIDC), phone/SMS. Who asks for SSO and when (enterprise customers often demand it, plus provisioning).
5. **Authorization needs.** None | admin/member | named roles | per-resource sharing (like documents or projects) | rules depending on attributes or relationships.
6. **Special requirements.** Invite-only or open signup, email-domain restriction, MFA mandatory for some roles, API keys or service accounts, impersonation/support access, audit trail, data residency, accessibility, offline/mobile clients, session length expectations.
7. **Stack and clients.** Server-rendered web, SPA + API, mobile, CLI, third-party integrations. Where code runs (edge, serverless, long-lived servers) affects session storage.
8. **Existing users/data?** Migration from another system (password hash formats, linking identities).

## 2. Threat model (short)

Write a table, not an essay: 5-10 rows covering what could realistically go wrong.

| Typical threat | Look at |
|----------------|---------|
| Credential stuffing and guessing | rate limiting, breached-password screening, MFA, passkeys (`authentication.md`) |
| Phishing and credential theft | phishing-resistant methods, recovery strength |
| Account takeover via recovery, email change, or social-account linking | `authentication.md` |
| Session theft or fixation; stolen tokens | cookie flags, rotation, lifetime, revocation (`sessions-tokens.md`) |
| One user reading or changing another's data (IDOR/BOLA) | object-level checks (`model.md`, `api-design/api-security.md`) |
| Cross-tenant leakage | tenant scoping from the session, row-level policies (`model.md`) |
| Privilege escalation (self-granted roles, invitation abuse, mass assignment) | `model.md` |
| Insider or support abuse | admin access, impersonation, audit logging |
| Leaked API keys or service credentials | `sessions-tokens.md` |
| Provider or identity-service outage / compromise | `providers.md` |

Mark which are out of scope on purpose. The mitigation column of the threat model should point to a decision in the spec.

## 3. Design order

1. Actors and tenancy model (`model.md`)
2. Authorization model and permission matrix (`model.md`)
3. Authentication methods and recovery (`authentication.md`)
4. Session/token mechanism and lifetimes (`sessions-tokens.md`)
5. Enforcement points and protected resources (`model.md`)
6. Build vs buy and provider fit (`providers.md`)
7. Operations: audit log, alerts, account lifecycle

Choose the **simplest model that satisfies the real requirements**; every extra role or permission layer is code that must stay correct. State what you are deliberately not building yet and what would trigger it.

## 4. Review workflow (existing auth)

Read-only. Build the **access map** first:

- Where identity is established (middleware, framework guard, gateway, provider SDK) and what it produces (session object, claims).
- For each route/handler/job/background worker/webhook/RPC/GraphQL resolver: what authentication does it require, what authorization does it perform, and where. Public-by-accident and "authenticated but unchecked" are the main findings.
- Where roles/permissions are stored and read; where tenant scope is applied.
- Token and session configuration: lifetimes, storage, signing, rotation, revocation.
- Recovery, email change, invitation, linking flows.
- Admin/support paths.

Then check against `authentication.md`, `sessions-tokens.md` and `model.md`. Cross-flow comparison is the high-yield part: compare the strength of sign-in, recovery, signup-by-invite, API-key and SSO paths; the weakest path sets the real security.

Coverage trick: enumerate all entry points (routes, server actions, API handlers, queue consumers, cron endpoints) and mark each as checked or not; the unchecked ones are the findings. Middleware that matches path patterns is a common place to miss routes (new paths, different methods, trailing slashes, internal rewrites); see `frameworks.md`.

Hand off suspected exploitable flaws to `security-audit`, naming the flow and missing check. Don't run anything against a live system or real accounts.

## 5. Spec template

Use the output format in `SKILL.md`. Rules for each section:

- **Entity model:** only entities the chosen tenancy needs; key fields; unique constraints (one membership per user per workspace); what is soft vs hard deleted.
- **Permission matrix:** roles × the app's real actions on real resources, ✓/—, plus the ownership condition where relevant ("own", "assigned", "same workspace"). Always include: view, create/edit/delete content, invite and remove members, change roles, billing, delete the workspace, and who can do what to the last owner.
- **Flows:** numbered steps for each, naming what is verified at each step and what happens on failure and expiry.
- **Protected resources:** the rule and **where it is enforced** (middleware, service layer, database policy). Enforcing only in the UI or only in middleware is called out.

## 6. Evidence and honesty

- Separate standards (NIST, RFCs, WebAuthn), well-established guidance (OWASP cheat sheets) and judgement calls. Say which.
- Product behaviour (a provider's feature, limits, pricing) changes; mark it "verify current docs" rather than stating it.
- If a requirement is unknown (do enterprise customers need SSO?), list it as an open question with the cost of each answer.

## 7. Finishing

Present the spec or findings, list open questions, wait for approval. After approval, offer a checklist of implementation tasks and tests (cross-tenant access tests, expired-token tests, recovery abuse tests; see `testing`), not code.
