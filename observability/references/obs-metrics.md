# Metrics and Instrumentation

Metrics answer "is the system healthy right now?" Logs and errors tell you what happened; metrics tell you the current state and trend.

## Grep Patterns

```bash
# Check for metrics/APM SDK
grep -rn "prom-client\|statsd\|datadog\|@opentelemetry\|newrelic\|elastic-apm" package.json 2>/dev/null | head -5
grep -rn "prometheus_client\|statsd\|ddtrace\|opentelemetry\|newrelic" requirements.txt pyproject.toml 2>/dev/null | head -5

# Health check endpoint
grep -rn "health\|healthz\|ping\|readiness\|liveness" --include="*.ts" --include="*.py" | grep -i "router\|route\|app\.\|@app\." | head -10

# Request duration instrumentation
grep -rn "duration\|responseTime\|latency\|histogram\|timer" --include="*.ts" --include="*.py" | head -20

# No /metrics endpoint (if using Prometheus)
grep -rn "/metrics" --include="*.ts" --include="*.py" | head -5
```

## The Four Golden Signals

For any service, measure these four. If you only have time for one thing, instrument these.

| Signal | What it measures | Alert when |
|--------|-----------------|------------|
| **Latency** | How long requests take (p50, p95, p99) | p95 > threshold for N minutes |
| **Traffic** | Requests per second, jobs processed | Sudden drop (possible outage) |
| **Errors** | Error rate (4xx, 5xx, exceptions) | Rate > X% for N minutes |
| **Saturation** | How full is the resource (CPU, memory, queue depth, DB connections) | > 80% for N minutes |

## Checks

### Request latency

Every HTTP route should record latency as a histogram, not just an average. Averages hide tail latency — 99% of requests complete in 50ms while 1% take 10 seconds.

```ts
// Express — prom-client histogram
const httpDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
})

app.use((req, res, next) => {
  const end = httpDuration.startTimer()
  res.on('finish', () => {
    end({ method: req.method, route: req.route?.path ?? 'unknown', status_code: res.statusCode })
  })
  next()
})
```

Query p95: `histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))`

### Error rate

Track error rate as a percentage of traffic, not absolute count. An app with 10x more traffic will have 10x more errors even if nothing changed.

```ts
// Counter for total requests and errors
const requestCounter = new Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
})
```

Alert on: `rate(http_requests_total{status_code=~"5.."}[5m]) / rate(http_requests_total[5m]) > 0.01`

### Queue depth and worker saturation

For background job systems: queue depth is often the leading indicator of problems — it rises before latency and error rate increase.

```ts
// Record queue depth as a gauge (can go up or down)
const queueDepth = new Gauge({
  name: 'job_queue_depth',
  help: 'Number of jobs waiting to be processed',
  labelNames: ['queue_name'],
})

// Update in your queue monitoring loop
queueDepth.set({ queue_name: 'emails' }, await emailQueue.waiting())
```

### Database and external service latency

Slow external services appear as latency in your service. Instrument each separately so you can tell whether slowness is in your code or a dependency.

```ts
const dbDuration = new Histogram({
  name: 'db_query_duration_seconds',
  help: 'Database query duration',
  labelNames: ['operation'],
})
```

### Health check endpoints

Every service needs at minimum two endpoints:

**Liveness** (`/healthz` or `/health/live`): Is the process running? Returns 200 always (if the process is up, it's alive). Used by orchestrators to restart crashed containers.

**Readiness** (`/readyz` or `/health/ready`): Is the service ready to handle traffic? Checks actual dependencies.

```ts
app.get('/health/ready', async (req, res) => {
  try {
    await db.$queryRaw`SELECT 1` // real dependency check
    res.json({ status: 'ok', db: 'ok' })
  } catch (err) {
    res.status(503).json({ status: 'unavailable', db: 'error' })
  }
})
```

A readiness check that always returns 200 (no real dependency check) is useless — it will report healthy when the database is down.

### Business metrics

Technical metrics tell you the system is up. Business metrics tell you it's working.

Instrument the key conversion events for the product:

```ts
// Examples — adapt to actual product
signupsTotal.inc()
subscriptionsCreated.inc({ plan: 'pro' })
ordersCompleted.inc({ currency: 'USD' })
ordersRevenue.observe(order.totalCents / 100)
```

These are the metrics that get noticed in business reviews and justify infrastructure spend.

### Alerting principles

- **Alert on symptoms, not causes** — alert on high error rate, not "Redis is slow" (Redis may be slow with no user impact)
- **Alert must be actionable** — every alert must have a runbook entry or be deleted
- **Avoid alert fatigue** — 10 alerts per night trains people to mute them all. Five meaningful alerts get acted on.
- **SLO-based alerting** — define your error budget (e.g., 99.9% uptime = 43 min/month downtime), alert when burn rate threatens it

## Anti-patterns

- Averaging latency instead of tracking percentiles (p95, p99)
- Absolute count alerts that don't account for traffic variation
- Health check that pings itself (not real dependencies)
- Metrics with too many label values (one label per user = millions of time series → OOM)
- No dashboards — metrics collected but never visualised or acted on
- Separate on-call alert for every possible cause ("CPU high", "memory high", "disk high") instead of "service degraded"
