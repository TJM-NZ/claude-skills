# Retries, Backoff, and Circuit Breakers

Transient failures — network blips, brief overloads, rolling deployments — are normal in distributed systems. Without retry logic, every transient failure becomes a user-visible error. With naive retry logic, you amplify failures and take down already-struggling services.

## Grep Patterns

```bash
# Fetch/HTTP calls with no retry logic
grep -rn "fetch(\|axios\.\|got\.\|httpx\.\|requests\." --include="*.ts" --include="*.py" | grep -v "retry\|Retry\|attempt\|backoff" | head -20

# Retry with no backoff (hammers the failing service)
grep -rn "retry\|attempt" --include="*.ts" --include="*.py" -A10 | grep -v "sleep\|delay\|backoff\|wait\|timeout" | head -20

# Missing idempotency on retried operations
grep -rn "retry\|attempt" --include="*.ts" --include="*.py" -B5 | grep "POST\|create\|insert\|charge\|payment" | head -20

# Circuit breaker pattern
grep -rn "circuit.breaker\|CircuitBreaker\|opossum\|pybreaker\|circuitbreaker" --include="*.ts" --include="*.py" package.json requirements.txt 2>/dev/null | head -10

# Infinite retry loops
grep -rn "while.*true\|while.*retry\|for.*retry" --include="*.ts" --include="*.py" | grep -v "break\|maxAttempts\|maxRetries\|limit" | head -10
```

## Checks

### Only retry idempotent operations

Retrying a non-idempotent operation (a POST that creates a record, a charge) causes duplicates. Never retry blindly.

| Safe to retry | Not safe without idempotency key |
|--------------|----------------------------------|
| GET requests | POST creating a resource |
| Idempotent PUT | Payments / charges |
| DB reads | Sending emails |
| Idempotent writes (upsert) | Queue message publishing |

Before adding retry logic to any operation, ask: "if this runs twice, is the result the same?" If not, add an idempotency key first.

### Exponential backoff with jitter

Retry immediately → retry in 1s → retry in 2s → retry in 4s → retry in 8s → give up.

Without jitter, all retrying clients synchronize and slam the recovering service at the same moment.

```ts
async function withRetry<T>(
  fn: () => Promise<T>,
  { maxAttempts = 3, baseDelayMs = 100 }: { maxAttempts?: number; baseDelayMs?: number } = {}
): Promise<T> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn()
    } catch (err) {
      if (attempt === maxAttempts || !isRetryable(err)) throw err
      const delay = baseDelayMs * 2 ** (attempt - 1) + Math.random() * baseDelayMs
      await sleep(delay)
    }
  }
  throw new Error('unreachable')
}

// Only retry transient errors
function isRetryable(err: unknown): boolean {
  if (err instanceof NetworkError) return true
  if (err instanceof HttpError && err.status >= 500) return true
  if (err instanceof HttpError && err.status === 429) return true // rate limit
  return false
}
```

### Max attempts and total timeout

Retries must have a ceiling — both max attempts and a total elapsed time cap.

```ts
// Cap both attempts and total time
const MAX_ATTEMPTS = 3
const MAX_TOTAL_MS = 10_000

async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  const start = Date.now()
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    if (Date.now() - start > MAX_TOTAL_MS) throw new TimeoutError('Retry budget exceeded')
    try {
      return await fn()
    } catch (err) {
      if (attempt === MAX_ATTEMPTS || !isRetryable(err)) throw err
      await sleep(backoff(attempt))
    }
  }
}
```

Without a total time cap, a string of max-delay retries can block a request for minutes.

### Idempotency keys

For operations that must not duplicate (payments, email sends, order creation), generate a stable idempotency key and pass it with every attempt.

```ts
// Generate once before the first attempt
const idempotencyKey = `${userId}:${orderId}:${action}:${Date.now()}`

const result = await withRetry(() =>
  stripeClient.paymentIntents.create(
    { amount, currency },
    { idempotencyKey } // Stripe deduplicates on this key
  )
)
```

For your own APIs, accept an `Idempotency-Key` header and store the result keyed on it. Return the stored result for duplicate requests.

### Circuit breaker

A circuit breaker stops calling a failing dependency when it's clearly down, rather than queuing up retries that all fail. Without it, a slow/down dependency causes request pileup that can cascade to bring down your service.

States: **Closed** (normal) → **Open** (dependency failing, fast-fail all calls) → **Half-open** (test a request → if success, close; if fail, stay open).

```ts
// Using opossum (Node.js)
import CircuitBreaker from 'opossum'

const breaker = new CircuitBreaker(callPaymentService, {
  timeout: 3000,          // fail if longer than 3s
  errorThresholdPercentage: 50, // open if >50% fail
  resetTimeout: 30000,    // try again after 30s
})

breaker.on('open', () => logger.warn('payment.circuit_open'))
breaker.on('close', () => logger.info('payment.circuit_closed'))

// Falls back immediately when circuit is open
breaker.fallback(() => ({ status: 'queued', message: 'Payment processing delayed' }))
```

### Retry-After headers

When a dependency returns 429 (rate limited) or 503 with a `Retry-After` header, respect it. Ignoring it and retrying on a fixed schedule prolongs your block.

```ts
if (err.status === 429) {
  const retryAfter = parseInt(err.headers['retry-after'] ?? '60', 10)
  await sleep(retryAfter * 1000)
}
```

## Anti-patterns

- Retry on 4xx errors (400, 401, 403, 404 are permanent; retrying wastes time and quota)
- No jitter — synchronized retries amplify thundering herds
- Infinite retry loop with no max — holds a request open indefinitely
- Retrying inside a loop without propagating failure up to the caller
- Circuit breaker not monitored — opens and stays open because nobody checks
