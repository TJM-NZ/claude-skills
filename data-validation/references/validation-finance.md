# Finance Validation

Financial data requires exact precision, compliance enforcement, and audit trails. Errors here are not UX problems — they're legal liability.

## Scope

Monetary amounts, decimal precision, currency handling, compliance rules, duplicate transaction detection, audit trails.

## Grep Patterns

```bash
# Float used for monetary values (critical — floating point is inexact)
grep -rn "float\|Float\|number" --include="*.ts" --include="*.py" --include="*.prisma" | grep -i "amount\|price\|cost\|fee\|balance\|total" | grep -v "//\|#" | head -20

# Arithmetic on monetary values (should use Decimal library)
grep -rn "amount \+\|price \-\|total \*\|balance \/" --include="*.ts" --include="*.py" | head -20

# Missing idempotency on payment/transaction creation
grep -rn "createPayment\|createTransaction\|processPayment" --include="*.ts" | grep -v "idempotency\|idempotentKey\|uniqueKey" | head -20

# Audit trail — writes without logging who/when
grep -rn "await.*update.*amount\|await.*transfer\|await.*debit\|await.*credit" --include="*.ts" | grep -v "audit\|log\|created_by\|updated_by" | head -20
```

## Checks

### Never use float for money

Floating-point arithmetic is inexact. `0.1 + 0.2 === 0.30000000000000004` in JavaScript. A single rounding error compounds across transactions.

```typescript
// Bad
const total = items.reduce((sum, item) => sum + item.price, 0) // float arithmetic

// Good (Decimal.js or similar)
const total = items.reduce((sum, item) => sum.plus(item.price), new Decimal(0))

// Good (store as integer cents)
const totalCents = items.reduce((sum, item) => sum + item.priceInCents, 0)
```

Store monetary values as:
- Integer cents/pence (multiply by 100) — simplest, no library needed
- `Decimal` type in database (Prisma: `@db.Decimal`; Postgres: `NUMERIC`)
- String representation — for display only, never arithmetic

### Decimal precision
Define precision per currency and enforce it consistently:
- Most currencies: 2 decimal places (USD, EUR, GBP)
- Some currencies: 0 places (JPY, KRW)
- Crypto: 8–18 decimal places

Rounding mode must be explicit — banker's rounding (HALF_EVEN) for financial calculations, not default JS rounding.

### Range validation
- Reject negative amounts where only positive is valid
- Maximum transaction limits (both per-transaction and daily/monthly)
- Zero amounts — is zero a valid transaction or a validation gap?
- Currency consistency — if an order has a currency field, all line items must match

### Duplicate transaction detection
Network retries and user double-clicks cause duplicate submissions. Every write that charges money must be idempotent.

```typescript
// Generate idempotency key from: user ID + amount + timestamp truncated to window
const idempotencyKey = `${userId}:${amount}:${Math.floor(Date.now() / 30000)}`

// Check before processing
const existing = await db.transaction.findFirst({ where: { idempotencyKey } })
if (existing) return existing // return the original result
```

### Compliance rules
Depending on jurisdiction and product:
- Maximum single transaction amount (regulatory limits vary by country)
- KYC/AML thresholds — flag or block above certain amounts
- PSD2 / SCA for EU payment flows
- Tax calculation — consult jurisdiction-specific rules, never hand-rolled

Check: does the codebase hardcode compliance thresholds or load from config? Hardcoded values won't survive regulation changes.

### Audit trails
Every financial mutation must record: who initiated it, what changed, when, and from what previous value.

Required fields on every financial record:
- `created_by` / `updated_by`
- `created_at` / `updated_at`
- Previous value (or append-only ledger pattern)
- Transaction ID / reference

Audit records must be immutable — no `UPDATE`/`DELETE` on audit log rows.

### Reconciliation
Are computed balances verified against the sum of underlying transactions? A balance field that is updated incrementally can drift from the sum of ledger entries over time. Periodic reconciliation jobs catch discrepancies early.

## Anti-patterns

- Rounding at each step of a multi-step calculation — errors compound
- Displaying `amount / 100` in UI directly from integer cents without locale-aware formatting
- Allowing amount fields to be updated after a transaction is settled
- No rollback on payment processor failure — money debited, order not created
- Test suite using `===` on computed float totals (will fail sporadically)
