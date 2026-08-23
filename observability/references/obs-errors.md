# Error Tracking

Error tracking answers "what broke, for whom, and how often?" Logs tell you what happened; error tracking tells you what's actionable.

## Grep Patterns

```bash
# No error tracking SDK present
grep -rn "@sentry\|sentry\|datadog\|bugsnag\|rollbar\|honeybadger" package.json 2>/dev/null | head -5
grep -rn "sentry\|datadog\|bugsnag" requirements.txt pyproject.toml 2>/dev/null | head -5

# Errors caught and silently discarded
grep -rn "catch.*{" --include="*.ts" --include="*.py" -A3 | grep -E "^\s*}\s*$|^\s*//|^\s*pass\s*$|^\s*return\s*$" | head -20

# Errors logged but not reported to tracking
grep -rn "catch" --include="*.ts" -A5 | grep "console\.error\|logger\.error" | grep -v "Sentry\|captureException\|captureError\|report\|track" | head -20

# Unhandled promise rejections
grep -rn "\.catch\(\)" --include="*.ts" | head -10
grep -rn "process\.on.*unhandledRejection" --include="*.ts" | head -5

# Missing error boundaries (React)
grep -rn "ErrorBoundary" --include="*.tsx" | head -10
```

## Checks

### Error tracking SDK installed and initialised

Check `package.json` / `requirements.txt` for a tracking SDK. If found, check that:
- It's initialised at the app entry point (before routes / middleware)
- `dsn` / `api_key` comes from environment variables, not hardcoded
- Environment is set correctly (don't report local/test errors)

```ts
// Sentry — initialised early, before routes
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
})
```

### Unhandled errors are captured

The SDK must be configured to capture unhandled exceptions and promise rejections automatically. Verify:

```ts
// Express — Sentry error handler must be last middleware, after all routes
app.use(Sentry.Handlers.requestHandler())
// ... routes ...
app.use(Sentry.Handlers.errorHandler()) // after routes, before custom error handler

// Node.js — catch unhandled rejections
process.on('unhandledRejection', (reason) => {
  Sentry.captureException(reason)
})
```

### User context attached to errors

Errors without user context tell you what broke but not who was affected, how many users it impacted, or whether it's a single bad actor.

```ts
// Set user context after authentication
Sentry.setUser({ id: user.id, email: user.email })

// Or per-request
Sentry.withScope((scope) => {
  scope.setUser({ id: req.user.id })
  scope.setExtra('orderId', order.id)
  Sentry.captureException(error)
})
```

### Errors are grouped meaningfully

Poor grouping creates noise — hundreds of separate issues when there's one underlying cause.

Check:
- Generic error messages produce huge groups ("something went wrong" groups unrelated errors)
- Dynamic values in error messages fragment into thousands of groups ("User 12345 not found", "User 12346 not found" → should be "User not found" with userId as context, not in the message)

```ts
// Bad — userId in message fragments grouping
throw new Error(`User ${userId} not found`) // creates a different Sentry issue per userId

// Good — consistent message, context as extra
const err = new Error('User not found')
Sentry.withScope(scope => { scope.setExtra('userId', userId); Sentry.captureException(err) })
throw err
```

### Error severity/priority triage

Not all errors are equal. Configure severity levels:

| Severity | Example | Response |
|----------|---------|----------|
| Fatal | Process crash, DB connection lost | Page oncall immediately |
| Error | Unhandled exception, payment failure | Alert within 15 minutes |
| Warning | Retry succeeded, degraded performance | Review daily |
| Info | Expected business errors (404, validation) | No alert |

Expected errors (user not found, validation failure, rate limit hit) should not go to error tracking — they're noise that buries real errors. Handle them explicitly and log at INFO/WARN.

### Alerts are actionable, not noisy

Alert on symptoms, not causes:
- **Error rate spike** — `errors per minute > 10× baseline for 5 minutes` (symptom)
- **Not** `error count > 100` (absolute threshold breaks with traffic growth)

Every alert must have a clear owner and a clear action. Alerts with no clear action train people to ignore them.

### React error boundaries

In React apps, unhandled render errors crash the entire tree. Error boundaries catch them and report to tracking.

```tsx
// Wrap major sections
<ErrorBoundary fallback={<ErrorPage />} onError={(err) => Sentry.captureException(err)}>
  <Dashboard />
</ErrorBoundary>
```

At minimum: one boundary at the app root, and additional boundaries around independent sections (sidebar, main content, modal).

## Anti-patterns

- Error tracking in development/test — pollutes production data and burns quota
- Capturing every `console.error` without filtering (catches React warnings, dev noise)
- No alerting configured — errors captured but never acted on
- Alert that fires every time any error occurs — immediately muted by the team
- `captureException` inside a catch that also re-throws — reports the same error twice
