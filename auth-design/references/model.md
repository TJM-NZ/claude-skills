# Actors, Tenancy and Authorization

## Entity models by pattern

Include only what the pattern needs.

- **A. Simple:** `User` — `Session`. Authorization is ownership (a user's own records) plus maybe an `is_admin` flag held server-side.
- **B. Single tenant:** `User(role)` — `Session`. Roles in the user row or a role table.
- **C. Multi-tenant:** `User <- Membership(role) -> Workspace`, plus `Invitation(workspace, email, role, token_hash, expires_at, invited_by, accepted_at)`. Roles belong to the **membership**, not the user, because one person can be admin in one workspace and viewer in another. Active workspace is part of the session context.
- **D. With teams/projects:** C plus `Team` and `TeamMembership(role)`, or resource-level grants. Decide whether team roles add to or are limited by workspace roles.
- **Sharing model (documents, projects):** add `Grant(subject, resource, permission)` or `ResourceMember` when access varies per object.

For each entity list key fields, uniqueness (`UNIQUE(user_id, workspace_id)`), deletion rules (what happens to a workspace's data when the last owner leaves), and which table the enforcement reads.

Also decide: user-identifier (email as login vs separate stable ID; **use a stable internal ID as the primary key** and treat email as changeable, since emails change and get recycled), identity records for linked providers (`Identity(user_id, provider, provider_subject)`), and credentials stored separately from the profile.

## Authorization models

| Model | Idea | Use when |
|-------|------|----------|
| Ownership only | You can touch what you created | Single-user apps |
| RBAC | Roles map to permissions; users get roles (per tenant) | Most B2B apps; a handful of roles |
| RBAC + ownership | Role allows the action; ownership or assignment narrows it | "Editors edit their own drafts; admins edit all" |
| ACL / sharing grants | Per-object list of who may do what | Documents, folders, projects shared by users |
| ABAC | Rules over attributes (department, plan, time, risk) | Policies that don't fit roles; compliance rules |
| ReBAC | Access follows relationships (member of team that owns project) | Hierarchies, nested sharing; dedicated engines exist |

Guidance:

- Start with the simplest that fits and **design the policy table now** if per-resource sharing is likely; retrofitting it across every query is expensive.
- Keep **roles few** (3-5) and name permissions by action (`invoice:approve`), so adding a role doesn't change code. Check permissions, not role names, in code (`can(user, "invoice:approve", invoice)`), so role definitions can change in one place.
- Use a **central policy function** (or library/engine) rather than scattered `if role == ...`. Tests then target one place.
- **Deny by default.** A missing rule means no access.
- Authorization policy is data and code that need review and tests like any other.

## Permission matrix

Table of roles × actions on the app's actual resources.

| Action | Owner | Admin | Member | Viewer | Notes |
|--------|:-----:|:-----:|:------:|:------:|-------|
| View content | ✓ | ✓ | ✓ | ✓ | |
| Create/edit own content | ✓ | ✓ | ✓ | — | |
| Edit others' content | ✓ | ✓ | — | — | |
| Invite members | ✓ | ✓ | — | — | cannot grant a role above own |
| Change roles / remove members | ✓ | ✓ | — | — | cannot remove or demote last owner |
| Billing | ✓ | — | — | — | |
| Delete workspace | ✓ | — | — | — | re-authentication |

Always cover: view, create/edit/delete, invite/remove members, change roles, billing, delete workspace, export data. Mark conditions (own, assigned). Flag per-resource permissions and note the added ACL table and query cost.

## Invariants for roles and membership

- A user can't grant a role higher than their own, or change their own role.
- The last owner can't leave, be demoted or be deleted; ownership transfer is an explicit flow with re-authentication.
- Removing a member **ends their access immediately**: invalidate their sessions for that workspace, tokens, API keys they created (or reassign), and pending invitations.
- Every membership change is audit-logged (who, whom, what, when).

## Tenancy and enforcement

**The most common multi-tenant bug is a query that isn't scoped to the tenant.**

- The active tenant comes from the **session/token plus a server-side membership check**, never from a URL parameter, header or body alone. `/workspaces/:id/...` is a hint; the server verifies the caller is a member of `:id` and has the permission, on every request.
- Apply the tenant filter **below the handlers**: a data-access layer that requires a tenant argument, ORM default scopes, or database **row-level security** (RLS) with the tenant set per request/transaction. Prefer defence in depth: application check plus database policy.
- Check IDs of child objects against the tenant too (`/projects/:projectId/tasks/:taskId`: the task must belong to that project and workspace).
- Background jobs, webhooks, exports, search indexes, caches, file storage paths and analytics events are tenant-scoped too; the HTTP layer is not the only door.
- Shared-database vs schema-per-tenant vs database-per-tenant is an isolation/cost trade-off: stronger isolation costs operations; weaker isolation depends on rigorous scoping and tests.
- If a user belongs to several tenants, switching tenant is a state change: re-issue or update the session context, don't let two tabs share one implicit "current" tenant client-side; state which tenant each request acts for.
- Tests: a standing automated test that user A in tenant 1 cannot read, list, update or delete tenant 2's objects across every endpoint (`testing`).

## Where to enforce

| Layer | Role | Weakness alone |
|-------|------|----------------|
| UI hiding | Usability | Not security |
| Route middleware / guards | Authentication, coarse checks | Misses new routes, other methods, non-HTTP entry points; pattern matching quirks |
| Handler / service layer | Object-level decisions | Easy to forget in one handler |
| Database (RLS, constraints) | Last line for tenant isolation | Needs the right identity set per connection; service roles bypass it |

Specify for each protected resource which layers enforce it.

## Invitations

- Token: random, single-use, **stored hashed**, short expiry (days), bound to the invited email and the workspace and role at creation.
- Accepting requires authentication as (or verified control of) the invited email; don't let an invite attach to any logged-in account silently, and don't reveal whether an email already has an account.
- Revoking an invitation works; reusing or replaying an accepted one fails.
- Inviter's role limits the role they can grant. Limit invitation volume (spam and enumeration).
- Domain-restricted signup ("anyone @company.com can join") requires **verified** email ownership; treat unverified email claims as untrusted.
- Open signups plus auto-join by domain in a multi-tenant system creates tenant-claiming risks; define who owns a domain.

## Admin, support and impersonation

- Platform-staff access is a separate actor with separate authentication (SSO + MFA), narrow permissions and audit logging.
- Impersonation: explicit start/stop, visible banner, time-limited, scoped read-only by default, reason recorded, user-visible record where appropriate, and forbidden for sensitive actions (change email/password, payment).
- Break-glass accounts are documented, rarely used and alarmed.
- Never let "admin" be a client-held flag or a shared password.

## Sensitive actions and step-up

Require recent re-authentication (or MFA step-up) for: changing email, password or MFA; adding API keys; deleting the account or workspace; changing billing; exporting all data; role changes to owner. Define "recent" (minutes).

## Public and shared content

If content can be public or shared by link: unguessable link tokens are secrets (revocable, expiring where appropriate, not indexed), and "anyone with the link" access is explicit in the matrix. Public does not imply listable.

## Anti-patterns

- Role in the user row when users belong to several tenants
- Tenant from URL or body without membership check
- Checks only in middleware or only in the UI
- Role names hard-coded across the codebase; no central policy
- No protection for the last owner; privilege escalation via invitations
- Removed members keeping sessions, tokens or API keys
- Admin impersonation without audit or limits
- Per-resource sharing bolted on late with ad hoc checks
