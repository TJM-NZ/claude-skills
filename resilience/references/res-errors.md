# Error Handling Strategy

Good error handling is the difference between "the app crashed" and "the request failed cleanly, the user got a useful message, and the on-call engineer got an actionable alert." Most codebases get none of these three right consistently.

## Grep Patterns

```bash
# Silent catch blocks — errors discarded
grep -rn "} catch" --include="*.ts" --include="*.py" -A3 | grep -E "^\s*\}\s*$|^\s*pass\s*$|^\s*return null|^\s*return undefined" | head -20

# catch(e) {} — empty catch
grep -rn "catch\s*(.*)\s*{\s*}" --include="*.ts" | head -20
grep -rn "except.*:\s*pass" --include="*.py" | head -20

# Generic error messages
grep -rn '"Something went wrong"\|"An error occurred"\|"Internal server error"\|"Unexpected error"' --include="*.ts" --include="*.py" | head -20

# Errors thrown as strings instead of Error objects
grep -rn "throw '" --include="*.ts" --include="*.py" | head -20
grep -rn 'throw "' --include="*.ts" --include="*.py" | head -20

# Multiple catch blocks for the same error type (over-specified)
grep -rn "} catch" --include="*.ts" -A10 | grep "} catch" | head -20

# No error handling on async operations
grep -rn "await " --include="*.ts" | grep -v "try\|catch\|\.catch\|Promise\." | head -30
```

## Checks

### Classify errors before handling them

Not all errors are equal. Handling them identically produces bad user messages and bad alerts.

| Type | Examples | Handling |
|------|---------|---------|
| **Expected** | Validation failure, not found, rate limit hit, auth failure | Return structured error to caller, no alert |
| **Transient** | Network timeout, DB connection blip, downstream 503 | Retry with backoff, alert if persists |
| **Permanent** | Bad config, programming error, data corruption | Fail fast, alert immediately, don't retry |

```ts
// Named error classes communicate type clearly
class ValidationError extends Error { constructor(message: string, public fields: Record<string, string>) { super(message) } }
class NotFoundError extends Error { }
class ExternalServiceError extends Error { constructor(message: string, public retryable: boolean) { super(message) } }
```

### Never swallow errors silently

An empty `catch` block or `catch { return null }` without logging or rethrowing is the most dangerous error handling pattern. The caller gets no indication of failure and the operator gets no alert.

```ts
// Bad — error disappears
try {
  await sendEmail(user.email, message)
} catch {
  // nothing
}

// Bad — logs but returns false with no context
try {
  await sendEmail(user.email, message)
} catch (err) {
  console.error(err)
  return false
}

// Good — specific handling based on type
try {
  await sendEmail(user.email, message)
} catch (err) {
  if (err instanceof RateLimitError) {
    await emailQueue.add({ to: user.email, message }, { delay: 60_000 })
  } else {
    logger.error('email.send_failed', { userId: user.id, error: err })
    throw new ExternalServiceError('Email delivery failed', true)
  }
}
```

### Log once, at the right level

Log the error at the layer that handles it — not at every layer it passes through. Re-logging at each level creates noise and makes it hard to find the actual cause.

```ts
// Bad — logged at every layer
async function getUser(id: string) {
  try {
    return await db.user.findFirst({ where: { id } })
  } catch (err) {
    logger.error('db error in getUser', err) // logged here
    throw err
  }
}

async function handleRequest(req) {
  try {
    const user = await getUser(req.params.id)
    // ...
  } catch (err) {
    logger.error('error in handleRequest', err) // and again here
    res.status(500).json({ error: 'Internal error' })
  }
}

// Good — let it propagate, log once at the handler
async function getUser(id: string) {
  return db.user.findFirst({ where: { id } }) // throws — let it propagate
}

async function handleRequest(req) {
  try {
    const user = await getUser(req.params.id)
  } catch (err) {
    logger.error('request.failed', { path: req.path, error: err }) // logged once
    res.status(500).json({ error: 'Internal error' })
  }
}
```

### Consistent error response shape

Every API endpoint should return errors in the same shape. Clients shouldn't need to handle 5 different error formats.

```ts
// Consistent error shape across all endpoints
{
  "error": {
    "code": "VALIDATION_ERROR",       // machine-readable code for client logic
    "message": "Email is required",   // human-readable, safe to display
    "fields": { "email": "required" } // optional: field-level detail
  }
}
```

Check: do all error handlers (caught exceptions, 404s, validation failures) produce this shape? A route that returns `{ message: "not found" }` while another returns `{ error: "Not Found" }` means every API client needs special-case handling.

### Fail fast, don't limp

When a permanent error occurs at startup (DB connection string missing, required config absent), the service should crash immediately — not start up in a broken state and serve every request with a 500.

```ts
// At startup — fail fast
if (!process.env.DATABASE_URL) {
  logger.fatal('DATABASE_URL is required')
  process.exit(1)
}
await db.$connect().catch(err => {
  logger.fatal('Failed to connect to database', { error: err })
  process.exit(1)
})
```

### Throw Error objects, not strings

Thrown strings have no stack trace. Error objects have a stack trace and can carry structured context.

```ts
// Bad — no stack trace
throw 'User not found'
throw `Invalid status: ${status}`

// Good
throw new NotFoundError(`User not found: ${userId}`)
throw new Error(`Invalid status: ${status}`)
```

## Anti-patterns

- `try/catch` around every single database call in every function — centralise error handling at the request boundary
- `catch (err: any)` — preserves no type information
- Re-wrapping errors with no added context ("Wrapped error: [original message]")
- Throwing in a `finally` block — silently discards the original error
- Different error shapes from similar endpoints (200 `{ user }` vs 404 `{ msg: "not found" }`)
