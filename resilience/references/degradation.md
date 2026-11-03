# Graceful Degradation and Fallbacks

When a non-critical part fails, the product should lose that part, not everything. Graceful degradation also means being honest: some failures must stay loud so users and operators know.

## Search patterns

```bash
# Error handling around external calls that returns defaults or rethrows
grep -rnE "catch\s*(\([^)]*\))?\s*\{|except[^:]*:" -A6 --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.java" . | grep -iE "fallback|default|cached|stale|\[\]|\{\}|null|None|return" | head -30
# Caches and stale reads
grep -rniE "stale|swr|stale-while-revalidate|stale-if-error|cache.?control|ttl|lru|memoize" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" . | grep -v node_modules | head -20
# Feature flags / kill switches
grep -rniE "feature.?flag|kill.?switch|killswitch|flipper|launchdarkly|unleash|growthbook|isEnabled" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.rb" . | grep -v node_modules | head -15
# Page-level data fetching that fails as a whole
grep -rnE "Promise\.all\(|asyncio\.gather\(" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.py" . | grep -v node_modules | head -15
```

## Checks

### Classify each dependency (from the dependency map)
For every soft dependency, decide the degraded behaviour *before* writing code:
- **Omit** the feature (hide the recommendations panel).
- **Use stale or cached data** (last known price list, last good config).
- **Use a generic default** (popular items rather than personalised).
- **Defer** (queue the email or webhook and tell the user it's on its way).
- **Fail clearly** (for hard dependencies, a clear error and a retry path).

Good candidates for degradation: recommendations, personalisation, analytics and tracking, avatars and enrichment, search suggestions, social counts, optional notifications. Hard to degrade: authentication, authorisation, payments, primary writes.

### Failure of one part must not fail the whole page or request
- A page assembled from several data sources should render what it has. Use `Promise.allSettled` (or the equivalent) rather than `Promise.all` where parts are independent, and handle each rejection locally. One rejected promise in `Promise.all` discards every other result.
- UI: independent regions have their own error boundaries and loading states (see also `observability/errors.md` for capture).
- Batch work: one bad item should not abort the whole batch silently; record the failure and continue where the semantics allow, then report partial results.

### Fallbacks must be honest and safe
- A fallback that returns an **empty result** for a critical read ("no orders found" when the orders service is down) looks like success and misleads the user. Prefer an explicit error or a visible "unavailable" state.
- Never fall back on **security** decisions: if the permission or auth check can't be completed, **deny** (fail closed). A fallback to "allow" is a vulnerability (also `security-audit`).
- Never fall back on **money or consistency**: don't mark a payment succeeded because the provider timed out. Record it as pending and reconcile.
- Fallbacks are **tested**; an untested fallback often fails when first needed. Add a test with the dependency faked to error and to hang.
- Fallbacks are **observable**: log and count each use (`recommendations.fallback`), so degraded mode isn't silent for days.
- The degraded path is **cheap**: a fallback that calls another slow system or recomputes heavily creates a second failure.

### Stale data
- Serving a recent cached copy when the source is down is often better than an error. Define the maximum acceptable staleness per data type.
- HTTP: `stale-while-revalidate` and `stale-if-error` cache directives let CDNs and browsers do this without application code.
- In-process: serve cached, refresh in the background, single-flight the refresh so a dependency recovering isn't hit by a burst. Add jitter to TTLs.
- Mark stale responses to callers when it matters (a header or field), and never serve stale data for authorisation, balances or inventory that must be exact.

### Defer instead of depend
Operations that don't need to finish inside the request (sending email, writing audit trails, calling webhooks, indexing, analytics) should go through a durable queue or outbox. The request then depends only on the queue write, and downstream outages become backlog rather than user-facing errors. Check the queue has bounded retries and a dead-letter path (`retries.md`).

### Kill switches and feature flags
For risky or expensive features, a runtime switch that disables them without a deploy is the fastest mitigation. Check that a flag service outage has a safe default (the last known value or "off"), and that flag evaluation itself has a timeout and doesn't become a hard dependency.

### Maintenance and partial outages
- A read-only mode (browse allowed, writes disabled) can keep much of a product usable during a database failover or migration.
- A static fallback page or cached shell served by the CDN when the origin is unavailable beats a blank browser error.
- Status communication: users can find out something is degraded (banner, status page) without contacting support.

### Fail loudly where silence is dangerous
Degradation is not a license to hide failure. Surface and alert on:
- data-changing operations that failed or only partly succeeded,
- security and compliance checks,
- repeated use of a fallback (a permanent fallback is a permanent outage hidden from view),
- background jobs that stop producing results.

## Anti-patterns

- `catch { return [] }` on a critical read
- `Promise.all` around independent optional sections
- Fallback to "allow" when a permission check errors
- Marking something as paid/complete after a timeout
- A fallback that calls the same failing dependency again
- Untested fallback paths
- Stale cache with no maximum age
- Feature flag SDK that blocks requests when the flag service is down
