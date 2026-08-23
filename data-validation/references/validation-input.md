# Input Validation

Validate all data entering the system at its boundary — before any processing, storage, or business logic.

## Scope

API request bodies, form submissions, URL/query parameters, file uploads, WebSocket messages, CLI arguments.

## Grep Patterns

```bash
# Route/handler entry points with no validation before use
grep -rn "req\.body\.\|request\.body\.\|req\.query\.\|params\." --include="*.ts" -l | head -20

# Direct use of user input in operations
grep -rn "parseInt(req\|Number(req\|req\.body\[" --include="*.ts" | head -20

# Missing sanitization on string inputs
grep -rn "\.innerHTML\s*=\|dangerouslySetInnerHTML" --include="*.tsx" --include="*.ts" | head -20
```

## Checks

### Type coercion
- Query params and path params arrive as strings. Verify they're parsed (e.g. `parseInt`, `z.coerce.number()`) not used raw.
- Watch for `NaN` from failed coercions propagating silently.

### Format validation
| Type | Pattern |
|------|---------|
| Email | RFC 5322 — don't invent regex; use a library |
| URL | `new URL()` throws on invalid — catch it |
| Phone | Normalise to E.164 before storing |
| Date | ISO 8601 string → parse to Date, check `isNaN` |
| UUID | `/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i` |

### Length and range constraints
- Strings: min/max length enforced server-side (not just UI)
- Numbers: explicit min/max, reject `Infinity`, `NaN`
- Arrays: max items to prevent DoS
- Nested depth: cap recursion depth on user-supplied JSON

### Required vs optional
- Every field explicitly declared as required or optional
- Absent required fields → 400, not a crash
- Empty string ≠ null/undefined — decide and enforce consistently

### Sanitization

**XSS:** Never inject user input into HTML without escaping. If raw HTML is required, use a whitelist library (DOMPurify). No `innerHTML =`, `dangerouslySetInnerHTML` without sanitization.

**Path traversal:** Strip `../` sequences before any filesystem operation on user-supplied paths.

**Null bytes:** Reject strings containing `\0` before DB or filesystem operations.

## Error messages

Every validation failure should state: what was wrong, what was expected.

```
Bad:  "Invalid input"
Good: "Email must contain @ and a domain (e.g. you@example.com)"

Bad:  "Validation failed"
Good: "End date must be after start date"
```

Never expose internal field names, stack traces, or SQL column names in validation errors.

## Anti-patterns

- Client-side-only validation (JS can be bypassed — always validate server-side)
- Catching a parse error and defaulting to `null` silently
- Validating format but not semantic meaning ("2099-01-01" is a valid date format but likely wrong)
- Re-validating inside a function that only receives already-validated data (trust the type)
