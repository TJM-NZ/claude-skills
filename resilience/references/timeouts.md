# Timeouts and Deadlines

Every call that crosses a process boundary needs a bound on how long the caller will wait. Without one, a slow or hung dependency ties up the caller's threads, connections and memory until the caller fails too. This is the highest-value check in the skill.

## Search patterns

```bash
# HTTP clients: list call sites, then check each for a timeout option
grep -rnE "fetch\(|axios[.(]|got[.(]|superagent|undici|node-fetch|ky[.(]|requests\.(get|post|put|patch|delete|request)|httpx\.|aiohttp|urllib|http\.(Get|Post|NewRequest|Client)|HttpClient|RestTemplate|WebClient|Faraday|Net::HTTP|reqwest" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.java" --include="*.rb" --include="*.rs" . | grep -vE "test|spec|node_modules" | head -40
# Timeouts that are present
grep -rniE "timeout|deadline|AbortSignal\.timeout|AbortController|context\.With(Timeout|Deadline)|read_timeout|connect_timeout" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.java" --include="*.rb" . | head -40
# Zero/very large values
grep -rnE "timeout\W{0,4}(=|:)\W{0,3}(0|None|null|Infinity|[0-9]{5,})\b|timeout\W*=\W*-1" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.java" . | head
# Database pool and statement settings
grep -rniE "statement_timeout|lock_timeout|idle_in_transaction|connectionTimeout|acquireTimeout|pool_timeout|max_?connections|pool_size|maxPoolSize|connect_timeout|queryTimeout" --include="*" -r . --exclude-dir=node_modules --exclude-dir=.git | head -20
# Queue consumers / jobs: visibility timeout, job timeout
grep -rniE "visibility.?timeout|job.?timeout|lockDuration|stalled|time_limit|soft_time_limit|ack.?deadline|max.?runtime" . --exclude-dir=node_modules --exclude-dir=.git | head
```

## Checks

### Every outbound call has an explicit, bounded timeout
Confirm per client (the shared wrapper first, then raw call sites). Report the **default** if none is set.

Three bounds matter, and many clients expose only some:
- **Connect:** time to establish the connection. Short (a second or two); a dependency that can't accept a connection quickly is down or saturated.
- **Read/response:** time waiting for data. Set per operation to what that call can legitimately take.
- **Total (overall deadline):** wall-clock cap for the whole operation including redirects, retries and body streaming. A read timeout alone doesn't stop a server that trickles bytes forever.

Language notes: `fetch` has none by default (use `AbortSignal.timeout(ms)`); Python `requests` has none by default (always pass `timeout=(connect, read)`); Go's default `http.Client` has none (set `Timeout` or use request contexts); many Java/.NET clients default to very long or infinite values. Verify the installed version.

### Timeouts fit the caller's budget
A timeout isn't just "some number". Work from the top:
- A user request with a 3 s tolerance and three sequential dependency calls can't give each 10 s.
- Sequential calls consume one shared budget; independent calls run in parallel with their own bounds.
- With retries, **the sum of attempts plus delays** must fit inside the caller's deadline (`retries.md`).
- Timeouts nearer the user (load balancer, API gateway, browser) should be *longer* than those further inside; otherwise inner work continues after the caller has already given up. Check the whole chain: browser, CDN/load balancer, app server, app code, client, dependency.

### Deadlines propagate
In multi-service flows, pass the remaining time downstream (a deadline header, gRPC deadline, Go `context`) so a service doesn't keep working on a request the caller abandoned. Look for: `context.Background()` created mid-request, dropped `AbortSignal`s, and background work that outlives the request without a limit.

### Cancel the work, not just the wait
A timeout that stops waiting but leaves the work running (query still executing, upstream request still open) still consumes the dependency. Where supported, cancel: abort the request, cancel the query, close the connection.

### Database
- **Statement timeout** at the database or connection level (for example PostgreSQL `statement_timeout`), plus **lock timeout** and **idle-in-transaction timeout**, so one runaway query or forgotten transaction can't hold locks or connections. Don't assume the ORM sets these.
- **Pool acquisition timeout:** waiting for a pooled connection must fail after a bound, not forever. An unbounded wait makes pool exhaustion look like a hang.
- Pool size matches what the database can serve across all instances (instances x pool size), leaving headroom for admin and migrations.

### Queues, jobs and workers
- Every job has a maximum runtime, and the queue's visibility/lock duration exceeds it (or is extended while running), or a slow job will be redelivered and run twice.
- Stalled-job detection exists, and a job that exceeds its limit is failed visibly.
- A consumer processing a message makes timeouts on its own downstream calls; "background" doesn't mean unbounded.

### Timeouts are configurable and visible
- Values come from configuration with sensible defaults, per dependency, not a literal repeated at each call site.
- A timeout produces a distinguishable, logged error (`dependency=pricing timeout=2s`) and a metric, so it isn't confused with other failures (see `observability`).

### Shutdown and startup
- Graceful shutdown has a bound: stop accepting work, drain in-flight requests for a limited time, then exit. A drain longer than the platform's kill timeout is a force-kill.
- Startup calls to dependencies have bounded waits and either retry within a limit or fail fast (see `errors.md`).

## Anti-patterns

- No timeout, relying on the OS TCP timeout (minutes)
- One huge timeout copied everywhere "to be safe"
- Timeout of 0, `None` or `-1` meaning "forever"
- Inner timeouts longer than the outer deadline
- Timeouts that cancel the wait but not the work
- Pool exhaustion treated as an application hang rather than a pool-wait timeout
- Retrying a timed-out request three more times at the same long timeout
