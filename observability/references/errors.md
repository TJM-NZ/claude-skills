# Error Tracking

Error tracking answers "what broke, for whom, in which release, and how often?" Logs record events; error tracking groups failures into issues a person can own.

## Search patterns

```bash
# Error tracker present?
grep -rniE "sentry|bugsnag|rollbar|honeybadger|datadog|newrelic|appsignal|raygun|glitchtip|opentelemetry" package.json pyproject.toml requirements*.txt go.mod Gemfile pom.xml Cargo.toml 2>/dev/null | head
# Initialisation
grep -rnE "Sentry\.init|sentry_sdk\.init|Bugsnag\.(start|configure)|Rollbar\.init|init\(\{[^}]*dsn" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.rb" . | head
# Swallowed errors
grep -rnE "catch\s*(\([^)]*\))?\s*\{\s*\}|except[^:]*:\s*(pass|continue)\s*$" --include="*.ts" --include="*.js" --include="*.py" . | head -20
grep -rnE "\.catch\(\s*\(\)\s*=>\s*(\{\s*\})?\s*\)|\.catch\(console\.(log|error)\)" --include="*.ts" --include="*.js" . | head
# Process-level handlers
grep -rnE "unhandledRejection|uncaughtException|sys\.excepthook|recover\(\)" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" . | head
# React / UI boundaries
grep -rnE "ErrorBoundary|componentDidCatch|error\.(tsx|js)|global-error|onerror|onunhandledrejection" --include="*.tsx" --include="*.jsx" --include="*.ts" --include="*.js" . | head
# Fire-and-forget async
grep -rnE "^\s*[a-zA-Z_.]+\([^)]*\)\.then\(" --include="*.ts" --include="*.js" . | grep -v "catch" | head -15
```

## Checks

### Capture exists on every execution surface

For each surface in the signal map, confirm unexpected errors reach the tracker:

| Surface | Look for |
|---------|----------|
| HTTP handlers | A framework error hook or middleware that captures before returning 500 |
| Background jobs / queue consumers | Capture in the runner or a failure callback, not just a log line |
| Cron and scripts | Capture on exit, plus a "did not run" check (see `metrics-alerting.md`) |
| Frontend | Global `error` and `unhandledrejection` handlers and framework boundaries (React error boundaries, Next.js `error.tsx` / `global-error.tsx`) |
| Mobile / desktop / serverless | SDK init in the entry point, and flush before the process or function freezes |

Common gap: the web path is covered and everything else (workers, cron, webhooks) is not, which is where silent failures live.

### Configuration

- Initialised **before** other code runs, and from environment configuration, not a hardcoded key. (A DSN is not a secret, but hardcoding stops per-environment routing.)
- `environment` and `release` set (git SHA or version). Without release you can't tell whether a deploy caused a regression; without environment, staging noise mixes with production.
- Source maps / debug symbols uploaded for minified or compiled code, or stack traces are unreadable.
- Disabled or routed away in local development and tests.
- Flush on shutdown for short-lived processes.
- Sampling and rate limits set so a loop of one error can't exhaust quota or hide others.

### Context: who and what

An exception with a stack trace and nothing else answers "what" but not "for whom".
- **User or tenant identifier** (an ID, not email or name unless justified), attached once after authentication.
- **Request/job ID** and `trace_id` matching logs.
- **Tags for triage**: route, tenant plan, feature flag, region.
- **Breadcrumbs** or recent events when the SDK supports them.
- Scrub request bodies, headers and cookies before sending: error SDKs send these by default on many platforms. Check data-scrubbing config (see also `logging.md` redaction).

### Grouping

- **Dynamic values in messages split one bug into thousands of issues** (`User 4821 not found`). Keep the message constant and put values in fields or tags.
- **Generic messages merge unrelated bugs** (`Something went wrong`, `Error`). Use specific error types.
- Wrapping errors with a new generic error hides the original; preserve the cause chain.
- Custom fingerprints only where default grouping fails.

### Capture the right errors, once

- **Expected outcomes are not errors:** validation failures, 404s, auth failures, user cancellations, rate limits. Handle them, return the right status, count them in metrics if useful. Sending them to the tracker buries real bugs and burns quota.
- **Capture where handled, once.** Capturing in a `catch` that then rethrows reports the same failure twice.
- **Never swallow.** An empty catch, `.catch(() => {})`, or `except: pass` makes the failure invisible to every signal. If ignoring is deliberate, say why in a comment and still count or log it at WARN.
- **Promises and tasks:** an un-awaited promise or fire-and-forget task with no `.catch` fails silently or crashes the process depending on runtime.
- **Return values:** functions that return `null`/`false` on failure turn errors into missing data downstream.

### From issue to action

Capture is worthless without routing:
- Alerts on **new issue**, **regression** (resolved issue returns) and **spike**, sent to a channel someone watches.
- Ownership rules (by path or service) so issues land with a person.
- A severity policy: process crash or data loss pages; a handled degraded path is reviewed daily; expected errors don't alert.
- Release health (crash-free sessions/users) for client apps.

Don't alert on an absolute error count that ignores traffic; use rate or ratio (see `metrics-alerting.md`).

## Anti-patterns

- Tracker installed, no alert routing: "we have Sentry" but nobody looks
- Every `console.error` forwarded as an exception
- One DSN/project shared by all services and environments
- Catching `Error`/`Exception` broadly around large blocks, then returning a generic response
- User email or full request bodies attached to every event
- Error boundaries only at the app root, so one widget crashes the page, or none so the page goes blank
