# Logging

Logs are for diagnosis: what happened in this request, with what inputs, and why it failed. They are a poor basis for detection (use metrics and alerts) and a poor place for secrets.

## Search patterns

```bash
# Unstructured output in application code
grep -rnE "console\.(log|error|warn)|\bprint\(|fmt\.Print|System\.out\.print|puts " --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.java" --include="*.rb" . | grep -vE "test|spec|node_modules|scripts?/" | head -30
# String-built messages instead of fields
grep -rnE "(logger|log|logging)\.(info|warn|warning|error|debug)\(.*(\\\$\{|\+ |f\"|%s|\.format\()" --include="*.ts" --include="*.js" --include="*.py" --include="*.java" . | head -20
# Sensitive names near log calls
grep -rniE "(log|logger|print|console)[^;]*(password|passwd|token|secret|api[_-]?key|authorization|cookie|ssn|card)" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.java" . | head -20
# Whole objects or bodies logged
grep -rnE "(log|logger|console)[^;]*(req\.body|request\.body|req\.headers|JSON\.stringify\(|\buser\b\s*\)|dict\(|__dict__)" --include="*.ts" --include="*.js" --include="*.py" . | head -20
# Logging inside loops
grep -rnE "(for|while|forEach|\.map)\b" -A4 --include="*.ts" --include="*.js" --include="*.py" . | grep -E "(log|logger|console)\.(info|debug|log)" | head -15
# Log-and-rethrow
grep -rnE "catch|except" -A4 --include="*.ts" --include="*.js" --include="*.py" . | grep -E "(log|logger|console)\.error" -A2 | grep -E "throw|raise" | head -15
```

## Checks

### Structured events, not sentences

A log entry should be a stable event name plus fields, emitted as one JSON object per line (or the platform's native structured format). Message text with values interpolated cannot be filtered or aggregated.

```
Weak:   "User 4821 placed order 77 for 39.90 NZD"
Better: event="order.placed" user_id=4821 order_id=77 total=39.90 currency="NZD"
```

Look for: `console.log` / `print` in production paths, f-strings and template literals inside log calls, multi-line stack traces printed as text (should be one structured field), inconsistent field names for the same thing (`userId`, `user_id`, `uid`).

### Levels mean something

| Level | Use for |
|-------|---------|
| ERROR | An operation failed and someone may need to act. Include the exception and stack |
| WARN | Unexpected but handled: retry, fallback used, degraded mode, deprecated call |
| INFO | Business or lifecycle events worth keeping in production: startup, job start/finish, order placed |
| DEBUG | Diagnostic detail; off in production by default, switchable at runtime if possible |

Misuse to flag: ERROR for expected outcomes (validation failure, not found, user cancelled) which makes error counts meaningless; INFO on every function call; stack traces logged at INFO; no way to change level without a deploy.

### Context on every line

Each entry must be understandable alone, because log search can't join lines by position. Required fields: timestamp (UTC, ISO 8601), level, service name, environment and version/release, and a **request or job ID**. Add user or tenant ID where authenticated, and `trace_id`/`span_id` if tracing exists (see `tracing.md`).

Set per-request context once, in middleware or a context-bound logger, not by hand in each call. Propagate the ID to downstream calls (header) and into background jobs spawned by the request so one ID follows the work.

### What must not be logged

Credentials (passwords, tokens, API keys, session cookies, `Authorization` headers), payment card data, government IDs, health data, and by default full request or response bodies. Personal data (email, phone, address, IP) only when operationally necessary, and subject to the project's privacy obligations (GDPR and similar). Prefer IDs over values.

Look for: whole `user`, `req`, `headers` or `body` objects passed to a logger; ORM objects (include password hashes); error objects that embed request config (HTTP clients often attach headers including auth). Recommend a central redaction list in the logger configuration (field paths such as `*.password`, `req.headers.authorization`) as a safety net, not a substitute for not logging.

Found a secret in existing logs? Report it redacted and recommend rotation (see `security-audit`).

### Log once, where it's handled

Logging at every layer an exception passes through produces duplicate lines and hides the original. Log (and capture) where the error is *handled*: the request boundary, the job runner, the top of a consumer. Intermediate layers add context to the exception or let it propagate. A `catch` that logs and then rethrows is almost always a duplicate.

Distinguish handled-and-expected (log at WARN/INFO or not at all) from unexpected (ERROR, once).

### Volume and cost

- **Hot paths:** one line per request at INFO is normal for an access log; per-item logging inside loops is not. Prefer one summary line (count, duration) per operation.
- **Sampling or level gating** for high-volume debug output.
- **Payload size:** avoid serialising large objects; cap field lengths.
- **Retention:** is there a defined retention period? Keep long enough to investigate an incident noticed days later, short enough to respect privacy and cost. Mark **Unknown** if it can't be seen.

### Logs for the right audience

Application logs are not audit logs. If the product needs a tamper-resistant record of who did what (admin actions, permission changes, data exports), that belongs in a separate audit trail with its own retention, not in debug-level application logs. Flag if only application logs exist for sensitive actions.

## Anti-patterns

- `console.log("here")` and `print(obj)` left in production code
- Entering/leaving logs for every function (that is tracing's job)
- Logging an error and returning a success response
- Different log formats per service, so no shared queries
- Unbounded log files on a single host with no rotation
- Treating a log line as an alert ("grep for ERROR in a cron job")
