# Graceful Degradation and Timeouts

A system that degrades gracefully under failure is worth more than one that fails completely. Timeouts prevent slow dependencies from blocking your service. Fallbacks keep the core experience working when non-critical parts fail.

## Grep Patterns

```bash
# HTTP calls with no timeout configured
grep -rn "fetch(\|axios\.\|got\.\|httpx\.\|requests\.get\|requests\.post" --include="*.ts" --include="*.py" | grep -v "timeout" | head -20

# DB queries with no timeout
grep -rn "findMany\|findFirst\|findUnique\|\.query\|\.execute" --include="*.ts" | grep -v "timeout\|queryTimeout\|statementTimeout" | head -20

# Missing timeout on queue processing
grep -rn "worker\|Worker\|consumer\|Consumer\|queue\|Queue" --include="*.ts" --include="*.py" | grep -v "timeout\|deadline" | head -10

# No fallback on external service calls
grep -rn "catch" --include="*.ts" -A5 | grep -v "fallback\|default\|cached\|stale\|null\|undefined\|\[\]" | head -20

# Hardcoded timeout values (should be config)
grep -rn "timeout.*[0-9]\{4,\}\|[0-9]\{4,\}.*timeout" --include="*.ts" --include="*.py" | grep -v "//\|#" | head -20
```

## Checks

### Every network call must have a timeout

A call with no timeout hangs indefinitely if the dependency is slow or unresponsive. In a web server, this holds the request thread/connection open until the server runs out of capacity.

**Three timeout types for HTTP:**
- **Connect timeout** — time to establish TCP connection (2–5s)
- **Read timeout** — time to receive the response after connecting (5–30s depending on operation)
- **Total timeout** — wall-clock cap for the entire operation (always set this)

```ts
// Fetch API — no timeout by default; use AbortController
const controller = new AbortController()
const timeoutId = setTimeout(() => controller.abort(), 5000)

try {
  const res = await fetch(url, { signal: controller.signal })
  // ...
} finally {
  clearTimeout(timeoutId)
}

// Axios — set both connect and response timeout
axios.create({
  timeout: 5000, // response timeout
  // no separate connect timeout in axios; use interceptors for total cap
})

// httpx (Python) — explicit timeout object
response = httpx.get(url, timeout=httpx.Timeout(connect=2.0, read=10.0, total=15.0))
```

### Database query timeouts

Long-running queries hold DB connections and block other requests. Set a statement timeout at the connection level.

```ts
// Prisma — per-query timeout
await db.order.findMany({
  where: { status: 'pending' },
  // @ts-ignore — Prisma timeout extension
  timeout: 5000,
})

// Or set globally via DB config
-- PostgreSQL
SET statement_timeout = '5s';

-- Prisma connection string
postgresql://user:pass@host/db?statement_timeout=5000
```

### Timeouts should be configurable, not hardcoded

Hardcoded timeouts become wrong when traffic patterns change. Read from config:

```ts
const PAYMENT_TIMEOUT_MS = parseInt(process.env.PAYMENT_TIMEOUT_MS ?? '10000', 10)
```

This also allows adjustment without a code deploy.

### Fallback values for non-critical dependencies

If a feature depends on an external service that's not core to the product, provide a degraded experience instead of an error.

```ts
async function getUserRecommendations(userId: string): Promise<Recommendation[]> {
  try {
    return await recommendationService.get(userId, { timeout: 500 }) // tight timeout
  } catch (err) {
    logger.warn('recommendations.fallback', { userId, error: err })
    return getFallbackRecommendations() // popular items, no personalisation
  }
}
```

Good candidates for fallback:
- Recommendations / personalisation
- Social proof / engagement counts
- Analytics enrichment
- Non-critical notifications

Bad candidates (can't degrade):
- Auth — if auth is down, users can't log in; no useful fallback
- Core data writes — the operation either succeeds or it doesn't

### Stale-while-revalidate caching

For read-heavy data that can tolerate brief staleness, serve cached data while the real fetch is in flight. Users get a fast response; the cache updates in the background.

```ts
let cachedConfig: Config | null = null
let lastFetch = 0

async function getConfig(): Promise<Config> {
  const now = Date.now()
  if (cachedConfig && now - lastFetch < 60_000) return cachedConfig // serve cache

  // Revalidate in background (don't await)
  fetchConfig().then(config => { cachedConfig = config; lastFetch = Date.now() })
    .catch(err => logger.warn('config.revalidation_failed', { error: err }))

  return cachedConfig ?? fetchConfig() // block only on first load
}
```

### Health checks distinguish liveness from readiness

- **Liveness** (`/healthz`): Is the process alive? Always 200 if the server is up. No dependency checks.
- **Readiness** (`/readyz`): Can the service handle traffic? Check: DB connection, required config, critical dependencies.

When a dependency is down, the readiness check returns 503 → load balancer removes the instance → no traffic → no cascading 500s.

```ts
app.get('/healthz', (req, res) => res.json({ status: 'ok' })) // always 200

app.get('/readyz', async (req, res) => {
  const checks = await Promise.allSettled([
    db.$queryRaw`SELECT 1`,
    redis.ping(),
  ])
  const failed = checks.filter(c => c.status === 'rejected')
  if (failed.length > 0) {
    return res.status(503).json({ status: 'unavailable', failed: failed.length })
  }
  res.json({ status: 'ok' })
})
```

### Bulkhead: isolate failure domains

If one slow dependency can exhaust all threads/connections, it takes down everything else. Bulkheads allocate separate resource pools to different operations.

```ts
// Separate connection pools for different concerns
const reportsPool = new Pool({ max: 5 })   // heavy report queries get max 5 connections
const apiPool = new Pool({ max: 20 })       // API requests get their own pool
// A slow report query can't starve API queries
```

For job queues: separate queues for fast/slow jobs with separate worker pools.

## Anti-patterns

- Timeout of 0 (disabled) or very large value (30+ seconds on a user-facing endpoint)
- Fallback that silently returns empty data for a critical operation (user doesn't know data is missing)
- Readiness check that always returns 200 (hides actual dependency failures)
- One DB connection pool shared by API handlers and background jobs (jobs starve API)
- Timeout configured in code but not surfaced in logs when it fires (can't distinguish timeout from other errors)
