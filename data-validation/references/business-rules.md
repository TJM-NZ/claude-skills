# Business Rules

Rules about meaning: valid individually, invalid together; valid in one state, not another; allowed for this user, not that one. Types and formats can't express them, so they are often missing or placed where they can be bypassed.

## Search patterns

```bash
# Business logic in UI or route handlers
grep -rnE "discount|eligib|quota|limit|price\s*\*|total\s*=|tax|refund|allowed|canEdit|canDelete" --include="*.tsx" --include="*.jsx" --include="*.vue" --include="*.svelte" . | grep -v node_modules | head -20
# Status / state fields
grep -rnE "status|state|stage|phase" --include="*.ts" --include="*.py" --include="*.prisma" --include="*.sql" . | grep -E "enum|ENUM|CHECK|Literal|StrEnum|Status\s*=" | head -20
# Update paths that may skip the rules enforced on create
grep -rnE "\.update\(|UPDATE |PATCH|\.save\(|updateMany|upsert" --include="*.ts" --include="*.py" --include="*.js" . | grep -v node_modules | head -30
# Uniqueness / limits checked in application code
grep -rnE "findFirst|findOne|exists\(|count\(" -A3 --include="*.ts" --include="*.py" . | grep -E "throw|raise|already|exists|limit" | head -20
# DB-level rules
grep -rnE "CHECK\s*\(|UNIQUE|EXCLUDE|NOT NULL|REFERENCES|CONSTRAINT" --include="*.sql" --include="*.prisma" --include="*.py" . | head -20
```

## Checks

### Where each rule lives
List the rules the product depends on (from schemas, UI copy, docs, tests) and for each find where it is enforced:

| Layer | Appropriate for |
|-------|----------------|
| UI | Early feedback only |
| Boundary schema | Shape, type, simple ranges |
| **Service/domain layer** | Cross-field, state, limits, eligibility, authorisation: the one place every caller passes through |
| Database | Row-level facts that must always hold: NOT NULL, UNIQUE, CHECK, foreign keys, exclusion constraints |

A rule enforced **only in the UI** is a defect (any API client bypasses it). A rule duplicated in several handlers will diverge. A rule in the service layer *and* a database constraint is the strongest form for invariants.

### Cross-field rules
Fields valid alone but not together: end after start; maximum not below minimum; refund not above the amount paid; discount not making a total negative; shipping address in a country the product serves; sum of allocations equals total. Enforce on the server on **both create and update**; update is the common gap, especially partial updates where only one of two related fields is supplied (validate the merged result, not just the patch).

### Conditional requirements
"Required if", "forbidden if", "one of": make them explicit in the schema (discriminated unions, conditional validators) rather than scattered `if`s. Impossible combinations should be unrepresentable in the data model where practical (separate types per variant instead of a bag of nullable fields).

### State transitions
Entities with a lifecycle (order, subscription, ticket, document, job) need an explicit allowed-transition table, enforced where the change happens:

```
pending   -> confirmed | cancelled
confirmed -> shipped   | cancelled
shipped   -> delivered | returned
delivered, cancelled -> (terminal)
```

Check: every code path that sets the status goes through the check (not just the main endpoint: admin tools, jobs, webhooks, imports); transitions are conditional on the **current** state at write time (`UPDATE ... WHERE status = 'pending'`), so two concurrent requests can't both transition; side effects (emails, charges) fire once; terminal states stay terminal. Look for status written as a free string, or as a direct `update({ status })` from several places.

### Uniqueness
A friendly pre-check ("that email is taken") is good UX but is **not** enforcement: two concurrent requests both pass it. The database UNIQUE constraint (or unique index, including partial and case-insensitive) is the enforcement; catch the violation and translate it into the friendly error. Define uniqueness precisely: per tenant, per active record (soft-deleted rows), case-insensitive, after Unicode normalisation.

### Limits and quotas
Per-plan counts, storage, rate and seat limits are rules too. Enforce where the resource is created, atomically (a count-then-insert race can exceed the limit; use a locked counter, a constraint, or a transactional check). Error messages state the limit and current usage.

### Authorisation as a rule
Who may set which values is part of validation: only admins set `status = published`, only owners change `ownerId`, only the server sets `price`. Enforce server-side per field and per transition, not by hiding UI. Tenant boundaries (`tenantId` from the session, never the request) belong with `security-audit`, but the field-level allowlist is a validation concern.

### Rule drift and testing
- The same rule written differently in two places (a limit of 5 in the UI, 10 in the API).
- Rules in config vs code vs docs.
- Each rule has a test for the boundary value, the just-over value, and the update path. A business rule with no negative test is an assumption.

## Anti-patterns

- Rule enforced only in the UI
- Validation on create but not update, or on the full object but not on partial patches
- Status set as a free string from many places
- Check-then-act for uniqueness or limits with no constraint behind it
- Catching a DB constraint error and returning "something went wrong"
- Eligibility and pricing logic inside route handlers or components
- Nullable-field bags that allow impossible combinations
- Business constants (thresholds, rates) hard-coded in several files
