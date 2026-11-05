# Pack: Finance and Money

Load when the code handles prices, payments, invoices, balances, ledgers or tax. Errors here become wrong totals, disputes and compliance problems, and they compound. This is an engineering review of data handling, not accounting, tax or legal advice; flag where a professional or the applicable rules should confirm.

## Search patterns

```bash
# Floating-point or loose types for money
grep -rniE "(amount|price|cost|fee|total|balance|subtotal|tax|discount|refund|salary|rate)\w*\s*[:=]\s*(float|double|number|Float|real)\b|(float|double|real)\s+\w*(amount|price|cost|fee|total|balance)" --include="*.ts" --include="*.py" --include="*.prisma" --include="*.sql" --include="*.java" --include="*.go" . | grep -v node_modules | head -20
grep -rniE "(amount|price|total|balance)\w*\s+(FLOAT|DOUBLE|REAL)\b|Float\s*@|Column\(Float" --include="*.sql" --include="*.prisma" --include="*.py" . | head
# Arithmetic and rounding on money
grep -rnE "Math\.(round|floor|ceil)|toFixed\(|round\(|\.quantize|ROUND\(|parseFloat" --include="*.ts" --include="*.js" --include="*.py" --include="*.sql" . | grep -iE "amount|price|total|fee|tax|balance|cost" | head -20
# Currency handling
grep -rniE "currency|iso.?4217|exchange.?rate|fx" --include="*.ts" --include="*.py" --include="*.prisma" --include="*.sql" . | grep -v node_modules | head -15
# Payment creation without idempotency
grep -rniE "createPayment|charge|paymentIntent|processPayment|createTransaction|transfer|payout|refund" --include="*.ts" --include="*.py" . | grep -v node_modules | head -20
# Audit fields
grep -rniE "created_by|updated_by|audit|ledger|journal|immutable|append.?only" --include="*.ts" --include="*.py" --include="*.prisma" --include="*.sql" . | grep -v node_modules | head -15
```

## Checks

### Representation
- **Never binary floating point** for money (`0.1 + 0.2 != 0.3`). Use integer **minor units** (cents), or an exact decimal type (`NUMERIC`/`DECIMAL` in the database, `Decimal`/`BigDecimal` in code). Never `parseFloat` on money strings.
- Money values carry a **currency**: store `(amount_minor, currency)` together; never add amounts of different currencies; the number of minor units differs by currency (0 for JPY, 3 for some Gulf currencies), so don't assume 100.
- JSON numbers lose precision in JavaScript for large values; pass money as integer strings or minor-unit integers within the safe range.
- Database columns: `NUMERIC(p, s)` with explicit precision; no `FLOAT`/`REAL`/`DOUBLE`.
- Currency display formatting is locale-aware and separate from stored values.

### Calculation and rounding
- Decide **where and when rounding happens**, in one place, with an explicit rounding mode. Rounding at each intermediate step compounds error; computing in exact units and rounding at defined points (per line, per invoice) must match what the business, contract or tax authority requires.
- The correct mode (half-up, half-even, truncation) is set by law, contract or payment-provider rules, not by taste. Banker's rounding (half-even) is common in some contexts and wrong in others. Verify the requirement; don't assume.
- Allocation (splitting 100.00 three ways) must not lose or invent cents: distribute the remainder deterministically and assert the parts sum to the whole.
- Tax: use a maintained service or library keyed to jurisdiction and date; rates change and depend on place, product and customer type. Hand-rolled tax is a finding. Store the rate and basis used on each document.
- Percentages and rates have defined precision; exchange rates are stored with their timestamp and source, and conversions are recorded, not recomputed later.

### Range and sign
Positive-only where a negative would reverse meaning (a negative payment, a negative quantity); explicit credit/refund types for the reverse flows; zero amounts either permitted on purpose or rejected; maximum per transaction and per period where policy or provider limits apply; refund total never above the amount captured; discount never producing a negative total; currency consistent across a document's lines.

### Duplicate and repeated payments
Every money-moving write must be safe to repeat (`integrity.md` owns the mechanics):
- Use the **payment provider's idempotency key** with a key tied to the *logical order or attempt* (an order ID, a checkout session), generated once and reused across retries.
- Never derive the key from amount plus a time window: it blocks legitimate repeat purchases and misses retries outside the window.
- Webhooks from the provider are deduplicated by event ID and are the source of truth for final payment state.
- Treat "timeout" as unknown, not failed: record the attempt as pending and reconcile with the provider; never mark success or failure from a timeout alone.
- Disable the submit control after click, but don't rely on it.

### State and finality
Payment, invoice and order states follow an explicit transition table (`business-rules.md`). Settled or posted records are immutable: corrections are new, linked entries (credit note, reversal), not edits. Closed accounting periods reject new entries.

### Audit trail and ledger
Every financial change records who, what, when, why and the previous value or the reversing entry, with a reference to the triggering document or event. Audit rows are append-only (no UPDATE/DELETE in application roles), time-stamped from a trusted clock, and retained per the applicable retention rules. For balances, prefer a double-entry or append-only ledger from which balances are derived. Personal data in audit rows follows the project's privacy rules.

### Reconciliation
Derived balances and totals are checked against underlying entries and against the payment provider/bank on a schedule, with alerts on mismatch (`observability`). Money-in must equal money-out plus fees plus balance. A balance column updated incrementally without reconciliation will drift.

### Compliance-sensitive data (flag, don't decide)
Depending on jurisdiction and product, thresholds and obligations may apply: identity and anti-money-laundering checks, strong customer authentication for card payments in some regions, data-handling rules for card data (never store full card numbers or security codes; use the provider's tokens and hosted fields, which keeps most systems out of scope for the strictest card-data standard), consumer-protection and tax-invoice requirements. Check that thresholds and rules are configuration, not scattered constants, and recommend confirming obligations with a qualified person.

### Test data
Tests use exact expected values with decimal/integer arithmetic, include rounding boundaries (x.5 cases), currency with 0 and 3 minor units, allocation remainders, refunds up to the exact captured amount, and duplicate/out-of-order webhooks. Float equality in money tests is a smell.

## Anti-patterns

- `float`/`double` or `parseFloat` for money; money as a bare number with no currency
- `toFixed(2)` or `Math.round` at every step of a multi-step calculation
- Assuming 100 minor units per major unit
- Idempotency key built from amount and time bucket
- Treating a timeout as a failed payment (or a successful one)
- Editing settled records instead of posting a reversal
- Balance column with no reconciliation; refunds above the captured amount
- Hard-coded tax rates and compliance thresholds
- Storing card numbers or security codes
