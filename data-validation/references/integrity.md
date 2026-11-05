# Integrity of Stored Data

Ensures data stays consistent, complete and correct across writes, deletes and concurrent operations. Rules that must always hold belong in the database, because it is the only layer every writer passes through.

This module owns **idempotency of writes, races and constraints**. `resilience/retries.md` covers how callers retry; here the concern is that a repeated or concurrent write leaves the data right.

## Search patterns

```bash
# Schema constraints present
grep -rnE "NOT NULL|UNIQUE|CHECK\s*\(|REFERENCES|FOREIGN KEY|ON DELETE|EXCLUDE|@unique|@@unique|@relation|onDelete|nullable=|unique=True|ForeignKey\(" --include="*.sql" --include="*.prisma" --include="*.py" --include="*.ts" --include="*.rb" --include="*.java" . | grep -v node_modules | head -40
# Multi-step writes
grep -rnE "await [a-zA-Z_.]+\.(create|update|delete|insert|save|upsert)" -A2 --include="*.ts" --include="*.js" . | grep -v node_modules | head -40
grep -rniE "transaction|\.begin\(|atomic|BEGIN|COMMIT|ROLLBACK|with_for_update|FOR UPDATE|SERIALIZABLE|\$transaction" --include="*.ts" --include="*.py" --include="*.sql" --include="*.go" --include="*.rb" . | grep -v node_modules | head -20
# Check-then-act
grep -rnE "findFirst|findOne|exists|SELECT .* WHERE|\.get\(|\.first\(" -A6 --include="*.ts" --include="*.py" --include="*.js" . | grep -E "create|insert|update|save" | head -20
# Read-modify-write counters / balances
grep -rnE "\.(stock|balance|count|quantity|credits|likes)\s*(=|\+=|-=)|(stock|balance|count|quantity)\s*:\s*[a-z.]+\s*[-+]" --include="*.ts" --include="*.js" --include="*.py" . | head -20
# Deletes, soft deletes, cascades
grep -rnE "\.delete(Many)?\(|DELETE FROM|deleted_at|deletedAt|is_deleted|soft.?delete|paranoid|ON DELETE" --include="*.ts" --include="*.py" --include="*.sql" --include="*.prisma" . | grep -v node_modules | head -30
# Idempotency / dedup
grep -rniE "idempoten|dedup|on conflict|upsert|insert ignore|processed_events|event_id|message_id" --include="*.ts" --include="*.py" --include="*.sql" --include="*.go" . | grep -v node_modules | head -20
```

## Checks

### Constraints in the database
For each core table, compare what the code assumes with what the schema enforces:
- **NOT NULL** on fields the code treats as always present.
- **UNIQUE** (including composite, partial and case-insensitive) on natural keys: email, slug, external ID, (tenant, name), idempotency key.
- **Foreign keys** with an explicit `ON DELETE` choice for every relation. No foreign key means orphans are possible.
- **CHECK** constraints for ranges and simple invariants (`quantity >= 0`, `end_at > start_at`, valid status values).
- **Exclusion constraints** (PostgreSQL) for overlapping ranges such as double-booking.
- Correct column types (decimal for money, timestamptz for instants, enums or lookup tables for finite sets).
- A migration-created constraint exists in all environments, not only production.

A rule only in application code can be broken by the next script, admin tool, import or second service.

### Transactions
Operations that must succeed or fail together run in one transaction: create order + decrement stock; transfer between accounts; write record + write outbox event. Look for two or more writes in one function with nothing around them.
- Keep transactions short; no network calls or user waits inside.
- Roll back on every error path; don't catch an error inside the transaction and continue.
- Writes spanning two systems (database and a queue or API) can't share a transaction: use the **outbox** pattern (write the event in the same transaction, publish afterwards) or an idempotent saga with compensations.
- Know the isolation level the database defaults to; stronger levels or explicit locks are needed for some invariants.

### Races: check-then-act and read-modify-write
These fail only under concurrency, so they pass tests and break in production.
- **Check-then-act:** "if no active subscription, create one": two requests both see none. Fix with a UNIQUE (or partial unique) constraint and handle the violation; or `INSERT ... ON CONFLICT`; or a lock.
- **Read-modify-write:** `stock = stock - 1` computed in application code from a stale read loses updates. Fix with an atomic statement (`UPDATE ... SET stock = stock - 1 WHERE stock > 0` and check rows affected), optimistic concurrency (version column), or `SELECT ... FOR UPDATE`.
- **Lost updates on whole-object saves:** two editors overwrite each other; use a version/`updated_at` precondition (ETag / If-Match) and return a conflict.
- Limits and quotas (`validation: business-rules.md`) have the same race.

### Idempotency
A write that may be repeated (retry, double-click, webhook redelivery, at-least-once queue) must leave the same result.
- Deduplicate by a **stable identifier of the logical operation**: a client-generated idempotency key, the provider's event ID, a natural key. Store it with a UNIQUE constraint in the same transaction as the effect, so check and effect are atomic.
- Do not derive the key from the clock, a random value per attempt, or a time-bucketed combination of fields: that either fails to deduplicate or wrongly rejects a legitimate repeat (the same user buying the same amount twice within the window).
- Prefer naturally idempotent writes: upsert, "set to X" instead of "increment", `PUT` over `POST`.
- Webhooks: record processed event IDs; ignore duplicates; tolerate out-of-order events (check the resource's current state or event timestamp/sequence).
- Return the original result for a duplicate request, not an error.

### Deletes, cascades and orphans
For each delete, trace what happens to dependents:
- `CASCADE` removes children (is that intended? does it reach audit or financial records that must be kept?).
- `SET NULL` leaves children with no parent (only valid if they can exist without one).
- `RESTRICT`/`NO ACTION` blocks deletion (handle the error with a clear message).
- **Soft deletes** (`deleted_at`) leave rows that queries, uniqueness constraints and foreign keys still see. Check that every query filters them (or a default scope/view does), that unique constraints account for them (partial unique index on active rows), and that restoring is defined.
- Hard-delete obligations (privacy erasure, retention limits) vs rows you must keep (invoices, audit): decide anonymisation vs deletion per table.
- Orphan cleanup jobs, if any, are tested and monitored.

### Derived and denormalised data
Counters, totals, cached columns and search indexes can drift from their source.
- Identify them (`order.total`, `user.post_count`, `account.balance`, search index, materialised view).
- Prefer computing on read, or update atomically in the same transaction; for the rest, add a reconciliation query/job that compares derived to source and alerts on mismatch.

### Migrations and backfills
- Constraints added to populated tables need a cleanup first and a safe rollout (add as not-yet-validated, fix rows, then validate, where the database supports it).
- Backfills are idempotent, resumable and batch-limited; they preserve invariants that application code enforces.
- Destructive migrations have a rollback or backup plan.

### Time and ordering
Use database or monotonic timestamps for ordering rather than application clocks across instances; avoid relying on insertion order without `ORDER BY`; note that auto-increment gaps and reuse are normal.

## Anti-patterns

- No foreign keys "because the ORM handles it"
- Uniqueness checked only in application code
- `balance = balance_read - amount` computed in the app
- Two writes with no transaction, second one's failure ignored
- Idempotency key from `Date.now()` or a rounded time bucket
- Webhook handler that applies every delivery
- Soft-deleted rows still counted by unique indexes and queries
- Cascade delete reaching financial or audit history
- Derived counters updated by hand in several places with no reconciliation
