# Business Rule Validation

Enforce domain invariants that go beyond type and format — rules specific to how the application works.

## Scope

Cross-field constraints, state machine transitions, domain-specific limits, uniqueness rules, authorization as validation.

## Grep Patterns

```bash
# Business logic in UI components (should be in service layer)
grep -rn "price \*\|discount\|eligib\|quota\|limit" --include="*.tsx" --include="*.jsx" -l | head -20

# Validation only on create, not update (common gap)
grep -rn "onCreate\|createHandler\|POST.*handler" --include="*.ts" -l | head -10

# Conditional validation (find cross-field dependencies)
grep -rn "if.*\.status\|if.*\.role\|if.*\.type" --include="*.ts" -A3 | grep -i "valid\|throw\|error" | head -20
```

## Checks

### Cross-field constraints
Fields that are valid individually but invalid in combination must be checked together, not independently.

```typescript
// Must be enforced server-side, not just in UI
if (endDate <= startDate) throw new ValidationError("End date must be after start date")
if (maxGuests < minGuests) throw new ValidationError("Max guests must be ≥ min guests")
if (refundAmount > originalAmount) throw new ValidationError("Refund exceeds original payment")
```

### Conditional requirements
Some fields are required only when another field has a specific value. Document and enforce these explicitly.

```typescript
// "paymentMethod" is required only when "billable" is true
if (data.billable && !data.paymentMethod) {
  throw new ValidationError("Payment method required for billable items")
}
```

### State machine transitions
Operations should validate the current state before allowing a transition. Not all state changes are valid from all states.

```typescript
const validTransitions: Record<OrderStatus, OrderStatus[]> = {
  pending:    ['confirmed', 'cancelled'],
  confirmed:  ['shipped', 'cancelled'],
  shipped:    ['delivered'],
  delivered:  [],
  cancelled:  [],
}

if (!validTransitions[order.status].includes(newStatus)) {
  throw new ValidationError(`Cannot transition from ${order.status} to ${newStatus}`)
}
```

### Uniqueness constraints
Database-level UNIQUE constraints catch duplicates, but give poor user-facing errors. Check uniqueness at the service layer and return meaningful messages.

```typescript
// Check before insert, not just catch DB error
const existing = await db.user.findFirst({ where: { email: data.email } })
if (existing) throw new ValidationError("An account with this email already exists")
```

### Domain limits and quotas
Apply business limits explicitly — per-user storage, API rate limits, subscription tier restrictions.

- Check the current count before allowing creation
- Return the limit and current usage in the error: "You've reached your 5-project limit on the free plan"

### Authorization as validation
Some business rules are really authorization — "only admins can set status to 'published'". These belong in the same validation layer, not scattered in conditional UI.

```typescript
if (data.status === 'published' && user.role !== 'admin') {
  throw new AuthorizationError("Only admins can publish content")
}
```

## Layer placement

Business rules belong in the **service layer**, not in API handlers or UI components.

| Layer | Validates |
|-------|----------|
| UI | UX feedback only (show errors early) |
| API handler | Input schema, auth token |
| Service layer | Business rules, cross-field, state, limits |
| DB | Uniqueness, referential integrity, NOT NULL |

If the same rule is enforced in multiple layers, that's acceptable redundancy. If it's only in the UI, that's a security gap.

## Anti-patterns

- Business rule only in the UI — can be bypassed by direct API call
- Catching DB constraint errors and rethrowing as generic "something went wrong" — loses the rule context
- Embedding eligibility checks and discount calculations directly in API route handlers
- State transition validated only in the frontend, not at the mutation endpoint
