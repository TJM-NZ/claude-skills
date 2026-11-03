# Retries, Backoff and Idempotency

Retries turn brief faults (a dropped connection, a deploy, a momentary overload) into non-events. Used carelessly they cause the larger outage: they multiply load on a struggling dependency and duplicate side effects. A retry is a bet that spending more of the dependency's capacity will succeed; make it only when the bet is good.

## Search patterns

```bash
# Existing retry logic and libraries
grep -rniE "retry|retries|backoff|attempt|tenacity|axios-retry|p-retry|async-retry|got.*retry|resilience4j|polly|retrying|exponential" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.java" --include="*.cs" --include="*.rb" . | grep -vE "test|spec|node_modules" | head -30
# Loops that retry without a bound
grep -rnE "while\s*\(?\s*(true|1)\b|for\s*\(\s*;;\s*\)|loop\s*\{" -A8 --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.rs" . | grep -iE "retry|catch|except|err" | head -15
# Fixed sleeps in retry paths
grep -rnE "sleep\(|setTimeout\(|time\.Sleep|Thread\.sleep" -B3 --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.java" . | grep -iE "retry|attempt" | head -15
# Side-effecting calls near retries
grep -rniE "(retry|attempt)" -A12 --include="*.ts" --include="*.js" --include="*.py" --include="*.go" . | grep -iE "charge|payment|invoice|send(Mail|Email)|publish|create|insert|POST" | head -15
# Idempotency support
grep -rniE "idempotency|idempotent|dedup|Idempotency-Key|message_?id|on conflict|upsert" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.sql" . | head -15
```

## Checks

### Retry only what is safe and worth retrying
Two tests, both must pass.

**Is the failure transient?** Retry network errors, timeouts, connection resets, and 502/503/504 and 429 (honouring `Retry-After`). Don't retry validation errors, 400/401/403/404/409/422, or deterministic failures: they will fail identically and waste capacity.

**Is the operation safe to repeat?** Reads and naturally idempotent writes (PUT of a full resource, DELETE, upsert on a unique key) are safe. Creating a record, charging, sending an email or publishing a message is **not** safe unless made idempotent (below). A timeout does not mean the request failed; the server may have completed it. Blind retry of such a call duplicates the side effect.

### Backoff with jitter
- **Exponential backoff** (delay doubles each attempt) with a **cap**, so waits stay bounded.
- **Jitter** (random spread of the delay) so many clients don't retry in lockstep. "Full jitter" (random between 0 and the backoff) is a good default; see AWS Builders' Library, "Timeouts, retries and backoff with jitter".
- No immediate tight-loop retries, and no fixed-interval retries from many instances.
- Honour `Retry-After` when the server sends it.

### Bounded attempts and bounded time
- A small maximum number of attempts (commonly 2-4 total, including the first), **and** a total time cap tied to the caller's deadline (`timeouts.md`). Without the time cap, long backoffs plus long timeouts can hold a request for minutes.
- A loop with no exit (`while (true)` retrying forever) belongs only in a background consumer with alerting, a dead-letter path and sensible backoff, not in a request path.
- Check the meaning of "retries" in the library: `max_attempts=3` often means one attempt plus two retries, but not always.

### Retry budgets: stop retries from amplifying an outage
When a dependency is overloaded, every client retrying makes it worse. Limit retries as a share of traffic:
- A **token bucket** or ratio limit per client or dependency: retries are allowed while tokens remain and refill slowly, so during a widespread failure retries throttle themselves. The AWS SDKs use this approach.
- If most calls are failing, retrying is not recovering anything. Combine with a circuit breaker (`isolation.md`).

### One layer retries
Amplification is multiplicative across layers. If the browser, the API gateway, service A, service B and the SDK each make 3 attempts, the bottom dependency can see up to 3^5 = 243 times the original load (the example in the AWS article). For each call chain:
- Identify every layer that retries: the HTTP client, the SDK (many retry by default), the proxy or service mesh, the queue/job runner, the caller's own wrapper.
- Prefer retrying at **one** layer (usually the one closest to the user-visible operation, or the one with the best knowledge of idempotency) and fail fast in the others.
- State that finding explicitly: "SDK retries (default 3) inside a wrapper that also retries 3 times: up to 9 attempts per call."

### Idempotency for side effects
To retry a non-idempotent operation safely, make it idempotent:
- **Idempotency key** sent with the request (`Idempotency-Key` header or the provider's equivalent) so the server returns the first result instead of repeating the action. The key identifies the **logical operation** and is generated **once**, before the first attempt, then reused on every retry. A key built from `Date.now()`, a random value per attempt, or anything that changes between attempts defeats the purpose.
- **Server side:** store key and result (with expiry) atomically with the operation; reject a reused key with different parameters.
- **Consumers (at-least-once delivery):** queues redeliver. Handlers must deduplicate by message or business ID, or be naturally idempotent (upsert, "set state" rather than "increment"). Record processing and effect in the same transaction where possible.
- **Outbox/inbox** patterns where a database write and a message publish must both happen.

### Queue and job retries
- Failed jobs retry with backoff, not immediately.
- A **dead-letter queue** (or failed state) with alerting exists for messages that exhaust retries, so poison messages don't loop forever or vanish.
- Distinguish permanent failures (bad payload) from transient ones: don't retry the former.
- A retry of a job must not repeat completed side effects; see idempotency above.

### Client-facing retries
For APIs the project exposes: document which operations are safe to retry, accept idempotency keys on unsafe ones, and return `Retry-After` on 429/503. Clients that retry on 5xx without backoff will hammer a recovering service.

## Reference implementation (language-neutral)

```
deadline = now + total_budget
for attempt in 1..max_attempts:
    try: return call(timeout = min(per_try_timeout, deadline - now))
    except error:
        if not retryable(error) or attempt == max_attempts: raise
        if not retry_budget.try_acquire(): raise        # budget exhausted
        delay = random(0, min(cap, base * 2^(attempt-1)))   # full jitter
        delay = max(delay, error.retry_after or 0)
        if now + delay >= deadline: raise
        sleep(delay)
```

Prefer the project's existing library or the client's built-in retry policy over adding this by hand.

## Anti-patterns

- Retrying everything on any exception, including 4xx
- Fixed delay or no delay between attempts
- No jitter, so retries synchronise
- Retrying inside a transaction, or retrying a step that already committed
- Retries at every layer (gateway, service, SDK, queue)
- Idempotency key regenerated per attempt
- Treating timeout as proof the operation did not happen
- Infinite retries with no dead-letter or alert
- Retry state kept only in memory for work that must survive a restart
