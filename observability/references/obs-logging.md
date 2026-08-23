# Structured Logging

Logs are the first thing you reach for when something goes wrong in production. Unstructured logs make that search slow. Missing context makes it impossible.

## Grep Patterns

```bash
# Unstructured string concatenation instead of structured fields
grep -rn "console\.log\|logger\.info\|logger\.error\|logging\." --include="*.ts" --include="*.py" | grep '`\|+.*\+\|%s\|\.format(' | head -20

# Logging in tight loops (high volume, poor signal)
grep -rn "for.*{" --include="*.ts" -A5 | grep "console\.log\|logger\." | head -20
grep -rn "\.map\|\.forEach" --include="*.ts" -A3 | grep "console\.log\|logger\." | head -20

# Potential PII or secrets in logs
grep -rn "log.*password\|log.*token\|log.*secret\|log.*credit\|log.*ssn\|log.*email" --include="*.ts" --include="*.py" -i | head -20

# console.log left in production code (not test files)
grep -rn "console\.log" --include="*.ts" --include="*.tsx" | grep -v "\.test\.\|\.spec\.\|__tests__" | head -20

# Missing request context in logs
grep -rn "logger\.\|log\." --include="*.ts" | grep -v "req\.\|request\.\|requestId\|traceId\|userId\|correlationId" | grep "error\|warn\|info" | head -20
```

## Checks

### Structured over string-concatenated

Every log entry should be a structured object, not a message string. Structured logs are searchable, filterable, and parseable by log aggregators.

```ts
// Bad — unstructured, unsearchable
logger.info(`User ${userId} placed order ${orderId} for $${total}`)

// Good — structured fields
logger.info('order.placed', { userId, orderId, total, currency: 'USD' })
```

```python
# Bad
logger.info(f"Processing payment for user {user_id}, amount: {amount}")

# Good
logger.info("payment.processing", extra={"user_id": user_id, "amount": amount, "currency": "USD"})
```

### Log levels — used correctly

| Level | When to use |
|-------|------------|
| `DEBUG` | Detailed diagnostic info — disabled in production by default |
| `INFO` | Normal business events (order placed, user signed up, job started) |
| `WARN` | Unexpected but handled — degraded state, retry triggered, config fallback used |
| `ERROR` | Operation failed, needs attention — include the error object/stack |
| `FATAL` / `CRITICAL` | Process must exit or service is down |

Common misuse to look for:
- `ERROR` for expected failures (404, validation errors) — use `WARN` or `INFO`
- `INFO` for every function call — only log events that matter for operations
- No `DEBUG` level at all — makes local debugging hard

### Context enrichment

Every log entry should include enough context to understand it in isolation. Log aggregators can't join entries across requests.

Minimum context per entry:
- **Request ID / Trace ID** — correlates all logs from one request
- **User ID** — who triggered this (if authenticated)
- **Service name** — which service emitted the log (in multi-service setups)

Set this once at the start of each request, not in every log call:

```ts
// Express middleware — sets context once
app.use((req, res, next) => {
  req.logger = logger.child({
    requestId: req.headers['x-request-id'] ?? crypto.randomUUID(),
    userId: req.session?.userId,
    path: req.path,
    method: req.method,
  })
  next()
})

// Handler — just logs the event
req.logger.info('order.placed', { orderId, total })
```

### What NOT to log

- **Passwords, tokens, API keys, secrets** — even hashed forms
- **Full credit card numbers** — PCI DSS violation
- **PII beyond what's operationally necessary** — email, phone, address, SSN (GDPR implications)
- **Full request/response bodies** — may contain any of the above; log only relevant fields
- **Stack traces at INFO level** — reserve for ERROR/FATAL

```ts
// Bad — logs entire user object including sensitive fields
logger.info('user.created', { user })

// Good — log only what's needed for operations
logger.info('user.created', { userId: user.id, plan: user.plan })
```

### Log volume control

High-volume paths (per-request middleware, loops, websocket messages) can generate millions of log entries per hour. This makes logs expensive and the signal-to-noise ratio terrible.

```ts
// Bad — logs every request at INFO (high volume, low signal)
app.use((req, res, next) => {
  logger.info('request.received', { path: req.path }) // fires on every request
  next()
})

// Good — log slow requests, errors, and important events; use sampling for high volume
app.use((req, res, next) => {
  res.on('finish', () => {
    if (res.statusCode >= 400 || res.locals.durationMs > 1000) {
      req.logger.warn('request.slow_or_failed', { status: res.statusCode, durationMs: res.locals.durationMs })
    }
  })
  next()
})
```

### Framework recommendations

| Stack | Library |
|-------|---------|
| Node.js | pino (fastest, structured by default) |
| TypeScript/Express | pino + pino-http |
| Python | structlog (structured), or logging + python-json-logger |
| Go | zap or slog (stdlib, Go 1.21+) |

Avoid `console.log` in production code — no levels, no structured output, no context, hard to disable.

## Anti-patterns

- Logging before and after every function call ("entering getUser", "exiting getUser") — traces belong in tracing, not logs
- Logging the same error at multiple levels in a call stack (log once where it's handled)
- Catching an error, logging it, and re-throwing it — the upper handler will log it again
- `JSON.stringify(bigObject)` in a log call — slow, may include sensitive fields
