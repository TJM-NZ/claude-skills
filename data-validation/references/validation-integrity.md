# Data Integrity Validation

Ensure data remains consistent, complete, and correct as it moves through the system — across writes, deletes, and concurrent operations.

## Scope

Referential integrity, transaction atomicity, orphaned records, idempotency, race conditions, cascade behavior.

## Grep Patterns

```bash
# Deletes without checking for dependent records
grep -rn "\.delete\|DELETE FROM" --include="*.ts" --include="*.sql" | grep -v "cascade\|transaction\|CASCADE" | head -20

# Multiple awaited writes outside a transaction
grep -rn "await.*create\|await.*update\|await.*delete" --include="*.ts" -A1 | grep "await" | head -20

# Missing idempotency keys on mutations
grep -rn "\.create\(\|INSERT INTO" --include="*.ts" --include="*.sql" | grep -v "idempotency\|unique\|upsert\|onConflict" | head -20

# Check-then-act patterns without locking
grep -rn "findFirst\|findOne\|SELECT.*WHERE" --include="*.ts" -A5 | grep "create\|update\|insert" | head -20
```

## Checks

### Referential integrity
- Foreign keys should have DB-level constraints (not just application-level assumptions).
- Before deleting a parent record, check whether dependents exist — or configure cascade behavior explicitly.
- Read the schema: every `@relation` without a clear cascade strategy is a potential integrity gap.

### Orphaned records
When a parent is deleted, child records may be left with a dangling foreign key if cascades aren't configured.

```sql
-- Good: cascade delete removes children
ON DELETE CASCADE

-- Risky: SET NULL leaves children without a parent reference
ON DELETE SET NULL  -- only valid if child can exist without parent

-- Default: RESTRICT prevents deletion if children exist — explicitly handle this
```

Check: are there any orphaned-record cleanup jobs? Do they run? Are they tested?

### Transaction atomicity
Multiple writes that must succeed or fail together must be wrapped in a transaction.

```typescript
// Bad — second write can fail, leaving data inconsistent
await db.order.create({ data: orderData })
await db.inventory.update({ where: { id }, data: { stock: stock - 1 } })

// Good
await db.$transaction([
  db.order.create({ data: orderData }),
  db.inventory.update({ where: { id }, data: { stock: stock - 1 } }),
])
```

Look for sequences of 2+ `await db.*` calls in the same function body that aren't inside a transaction.

### Idempotency
Operations that can be retried (network failures, queue redelivery) must produce the same result if called multiple times. Especially critical for payments and state changes.

- Idempotency keys: unique key per operation, checked before processing
- `upsert` instead of `insert` where appropriate
- Check: what happens if a webhook fires twice?

### Race conditions (check-then-act)
A `findFirst` followed by a `create` or `update` is a race condition if another request can run between them. Two concurrent requests both check "does this user already have a subscription?" and both see "no" → both create one.

Fix: use database-level constraints (UNIQUE index) or atomic `upsert`/`createOrUpdate`. The DB is the single arbiter, not application-level checks.

### Cascade behavior audit
For every delete operation, trace what cascades:
- What other records are deleted?
- What foreign keys are set to null?
- Is any of that unexpected or unintentional?

Document cascade chains for complex schemas (e.g., deleting a workspace cascades to: memberships → sessions → api_keys → content → comments).

## Anti-patterns

- Soft-deleting records without handling what happens to their relations
- Using application-level unique checks instead of DB UNIQUE constraints (race-safe version)
- Long transactions holding locks that block reads
- No error handling on the second write in a two-step operation — leaves partial state
- Assuming queue consumers receive each message exactly once (use idempotency keys)
