# Error Handling

Good error handling means a failure is classified, contained, reported once, and shown to the caller in a consistent, safe form. Poor handling hides failures, duplicates them, or leaks them.

Visibility of errors in production (capture, grouping, alert routing) is covered in `observability/errors.md`; this module covers how the code *behaves* when something fails.

## Search patterns

```bash
# Swallowed errors
grep -rnE "catch\s*(\([^)]*\))?\s*\{\s*(//.*)?\s*\}|except[^:]*:\s*(pass|continue)\s*$|_\s*=\s*err|if err != nil \{\s*\}" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" . | head -20
grep -rnE "\.catch\(\s*\(\)\s*=>\s*(\{\s*\}|null|undefined)\s*\)|rescue\s*(=>\s*\w+)?\s*$" --include="*.ts" --include="*.js" --include="*.rb" . | head
# Catch returning a success-looking value
grep -rnE "catch|except" -A3 --include="*.ts" --include="*.js" --include="*.py" . | grep -E "return (null|false|undefined|None|\[\]|\{\}|true)" | head -20
# Throwing non-errors
grep -rnE "throw\s+['\"\`]|throw\s+\{|raise\s+['\"]" --include="*.ts" --include="*.js" --include="*.py" . | head
# Broad catches
grep -rnE "catch\s*\(\s*\w+\s*(:\s*(any|unknown))?\s*\)|except\s*(Exception|BaseException)?\s*(as \w+)?:|rescue\s+(Exception|StandardError)" --include="*.ts" --include="*.js" --include="*.py" --include="*.rb" . | head -25
# Floating promises / tasks
grep -rnE "^\s*(await\s+)?[a-zA-Z_.]+\([^)]*\)\.then\(|^\s*[a-zA-Z_.]+Async\(" --include="*.ts" --include="*.js" . | grep -v catch | head -15
# Missing global handlers
grep -rnE "unhandledRejection|uncaughtException|setErrorHandler|errorHandler|app\.use\(\(err|@app\.errorhandler|ExceptionHandler|ControllerAdvice|recover\(\)" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.java" . | head
```

## Checks

### Classify errors, then act on the class
| Class | Examples | Handling |
|-------|----------|----------|
| **Expected / caller's fault** | Validation, not found, conflict, unauthenticated, rate limited | Return a structured 4xx; no alert; no retry |
| **Transient** | Timeout, connection reset, 503, deadlock, serialisation failure | Retry per `retries.md` if safe; surface after the budget |
| **Permanent / ours** | Bug, bad config, corrupted data, missing migration | Fail fast, capture with context, alert; don't retry |

Typed errors (classes, error codes, sentinel errors) make the class explicit; string matching on messages is brittle. Avoid a single generic `catch (e)` that treats all of them the same.

### Never swallow
An empty catch, `catch { return null }`, `except: pass`, or an ignored Go `err` removes the failure from every signal: users see success, operators see nothing.
- If ignoring is deliberate (best-effort cleanup), say why in a comment and still log at WARN.
- A function that converts failure into `null`, `false` or `[]` forces every caller to guess; prefer throwing, a result type, or an explicit error return.
- Floating promises and fire-and-forget tasks need a `.catch`/error handler; otherwise failures vanish or crash the process, depending on the runtime.

### Handle at the boundary; add context in the middle
- Catch where you can actually do something: retry, fall back, translate to a response, or stop the process.
- Intermediate layers either let the error propagate or wrap it **with added context and the original cause preserved** (`cause`, `raise ... from`, `%w`). Don't catch only to rethrow unchanged.
- Report (log and capture) **once**, at the boundary that handles it. Logging at each layer duplicates entries (`observability/logging.md`).
- Request boundary: one error-handling middleware or exception handler that maps error classes to responses. Job boundary: the runner decides retry, dead-letter or discard.

### Cleanup and partial failure
- `finally` / `defer` / context managers release resources (connections, locks, files, temp data) on every path. Throwing from `finally` replaces the original error.
- Multi-step operations that change state in more than one place need an explicit plan for partial failure: a transaction, compensating actions, or an outbox. "Step 2 failed after step 1 committed" is the common data-corruption path.
- Database transactions are kept short, never held across network calls, and rolled back on error.

### The error contract to callers
- One consistent error shape across every endpoint (machine-readable code, human-safe message, optional field details, a request ID the user can quote). Mixed shapes (`{message}`, `{error}`, plain text) force client special-casing. RFC 9457 (Problem Details) is a ready-made standard.
- Correct status codes: 4xx for caller errors, 5xx for ours, 429/503 with `Retry-After` for overload. A 200 containing an error body breaks clients, caches and monitoring.
- **No internals in responses:** no stack traces, SQL, file paths or dependency names. Log them; return a generic message and request ID.
- Don't expose whether sensitive things exist in ways that leak data (also `security-audit`).

### Fail fast at startup, stay up at runtime
- Missing or invalid configuration, secrets, or failed migrations: crash immediately with a clear message, so the orchestrator surfaces it, instead of starting a half-working service.
- A dependency unavailable at startup: retry with a bounded wait, then exit (let the platform restart). Don't loop forever silently, and don't start serving traffic before required dependencies are reachable (that is readiness, `health-probes.md`).
- At runtime, a single bad request must not kill the process; an unrecoverable state (corruption, out of memory) should exit rather than limp. For uncaught exceptions: capture, flush, exit, and let the supervisor restart.

### Cancellation and shutdown
- Honour cancellation (aborted requests, closed connections) so work stops when nobody is waiting.
- On shutdown signals, stop taking work, finish or hand back in-flight work within a bound, close connections, then exit.

## Anti-patterns

- `catch (e) {}` and `.catch(() => {})`
- Returning `false`/`null` on failure with no error
- `catch (e: any)` blanket handling that treats bugs and expected errors alike
- Catch, log, rethrow at every layer
- Throwing strings or plain objects (no stack, no type)
- Stack traces or SQL in API responses
- Different error shapes from similar endpoints
- Error handling that depends on matching message text
- A global "something went wrong" with no request ID
- Starting up "degraded" because config was missing
