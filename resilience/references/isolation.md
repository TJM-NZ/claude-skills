# Isolation: Circuit Breakers, Bulkheads and Load Shedding

Timeouts and retries protect a single call. Isolation protects the rest of the system from a failing or slow dependency, and protects a dependency from the system. The aim is a small, contained failure instead of a cascade.

## Search patterns

```bash
# Breakers, bulkheads, rate limiters already in use
grep -rniE "circuit.?breaker|opossum|cockatiel|pybreaker|resilience4j|polly|gobreaker|hystrix|bulkhead|semaphore|rate.?limit|p-limit|p-queue|bottleneck|load.?shed" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.java" --include="*.cs" package.json pyproject.toml requirements*.txt go.mod pom.xml . 2>/dev/null | grep -v node_modules | head -20
# Shared pools and concurrency settings
grep -rniE "pool|max.?(connections|workers|concurrency|threads)|concurrency|worker.?count|numWorkers|threadpool|goroutine" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.java" --include="*.yaml" --include="*.yml" --include="*.env*" . 2>/dev/null | grep -v node_modules | head -25
# Unbounded fan-out
grep -rnE "Promise\.all\(|asyncio\.gather\(|go func|\.parallel\(|Task\.WhenAll" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.cs" . | grep -v node_modules | head -20
# In-memory queues and buffers
grep -rniE "queue\.(push|append|put)|buffer|backlog|channel|make\(chan" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" . | grep -v node_modules | head -15
```

## Checks

### Circuit breaker on dependencies that can fail for a sustained time
A breaker watches recent calls and, when the failure or slow-call rate crosses a threshold, **opens**: calls fail immediately (or use a fallback) instead of waiting on a dependency known to be unhealthy. After a cool-down it goes **half-open**, lets a few trial calls through, and closes if they succeed.

Look for:
- Hard or soft dependencies called on the request path with no breaker where a sustained outage would otherwise pin workers on timeouts. (A short timeout may be enough for one low-volume call; a breaker earns its keep on high-volume or slow dependencies.)
- Thresholds that make sense: a minimum number of calls before judging, a rolling window, failure **and** slow-call criteria, a cool-down measured in seconds, not hours.
- A defined behaviour when open: fallback, cached value, or a fast, clear error (`degradation.md`), not an unhandled exception.
- Per-dependency (ideally per-endpoint) breakers, not one global breaker that trips unrelated features.
- State changes are logged and counted (a breaker that opens silently is invisible; see `observability`).
- Breaker state in each process is acceptable for most services; shared state is rarely needed.

A breaker is not a substitute for a timeout: it needs timeouts to detect slow failures.

### Bulkheads: separate resources for separate work
One slow dependency should not be able to consume every worker, thread or connection.
- **Pools:** separate connection pools (or separate limits) for user-facing requests, background jobs and heavy reports, so a long report can't starve the API.
- **Concurrency limits per dependency:** a semaphore or limiter so at most N calls to the slow partner are in flight; excess fails fast or queues with a bound.
- **Queues:** separate queues and worker pools for fast, slow and low-priority jobs; one slow job type must not block time-critical ones.
- **Process level:** isolate risky work (file conversion, scraping, third-party code) in separate workers or services so a crash or memory spike doesn't take the main process.
- **Event loops and threads:** CPU-heavy or blocking calls on a single event loop or small thread pool stall unrelated requests (see `perf-check`).

### Bound fan-out and queues
- `Promise.all` / `gather` / goroutines over an unbounded collection fire unbounded concurrent calls at a dependency. Use a concurrency limit.
- **Unbounded in-memory queues** turn a slowdown into memory exhaustion. Queues need a maximum size and a policy when full: reject, drop oldest, or apply backpressure to the producer.
- Prefer a durable queue for work that must survive a restart; in-memory buffering loses it.

### Load shedding and rate limiting protect your own service
When demand exceeds capacity, serving everyone slowly serves nobody. A service should reject excess load early and cheaply:
- A **concurrency or queue limit** at the edge returns 429/503 with `Retry-After` quickly, instead of accepting work it can't finish before callers time out.
- **Prioritise**: health checks, authentication and the critical path over batch, search or expensive endpoints.
- **Per-client limits** so one tenant or a buggy retry loop can't consume the capacity of all.
- Don't spend resources on requests whose caller has already given up (check the propagated deadline).

Rate limits that protect against abuse belong to `security-audit`; here the purpose is capacity protection.

### Protect the dependency from you
- Respect third-party rate limits; throttle outgoing calls proactively rather than relying on 429 responses.
- Stagger scheduled jobs (add jitter to cron start times) so many instances don't all fire on the minute.
- **Thundering herd after recovery:** a cache that expires everywhere at once, or all clients reconnecting at once, can knock a recovering system down again. Check for jittered TTLs, single-flight/request coalescing for cache misses, and staggered reconnect.

### Failure containment in deployments
- Deploys and migrations are not a single point of total failure: rolling or canary deployment, health-gated rollout, ability to roll back.
- Multiple instances (and zones where it matters) for critical services; a stateful single instance is a single point of failure to call out explicitly.
- Dependencies that are shared by everything (a single Redis, a single auth provider) listed as such, with a stated behaviour when they fail.

## Anti-patterns

- Breaker around a call with no timeout
- One global breaker (or one pool) for all dependencies
- Breaker that opens and returns a raw exception to users
- `Promise.all(items.map(call))` over thousands of items
- Unbounded in-memory queue between a fast producer and slow consumer
- A single worker pool for user requests and batch jobs
- Accepting all traffic, then timing out everything
- All instances expiring the same cache key at the same instant
