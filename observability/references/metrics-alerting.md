# Metrics and Alerting

Metrics answer "is it healthy now, and is it trending wrong?" Alerts turn that into a page. Most gaps are in the alerts, not the metrics.

## Search patterns

```bash
# Metrics libraries and endpoints
grep -rniE "prom-client|prometheus_client|micrometer|statsd|datadog|opentelemetry|expvar|promhttp|newrelic" package.json pyproject.toml requirements*.txt go.mod pom.xml 2>/dev/null | head
grep -rnE "/metrics|promhttp\.Handler|start_http_server|metrics_path" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.yaml" --include="*.yml" . | head
# Instrument definitions (look at labels)
grep -rnE "new (Counter|Histogram|Gauge|Summary)|Counter\(|Histogram\(|Gauge\(|labelNames|labels?=" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" . | head -30
# High-cardinality label risk
grep -rniE "label[^)]*(user|email|id|url|path|ip|session|trace|uuid)" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" . | head -15
# Alert and dashboard definitions in the repo
find . -type f \( -iname "*alert*" -o -iname "*rules*.y*ml" -o -iname "*dashboard*.json" -o -iname "*.tf" \) -not -path "*/node_modules/*" 2>/dev/null | head -20
# Jobs: success/failure/heartbeat reporting
grep -rniE "heartbeat|healthchecks\.io|cronitor|dead.?man|last_success|check.?in" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.sh" . | head
```

## Which signals to cover

### Services: RED
Per route (use the route *template* such as `/orders/:id`, never the raw URL):
- **Rate:** requests per second.
- **Errors:** failed requests as a ratio of total (5xx, and 4xx only when they indicate your fault).
- **Duration:** a **histogram**, so p50/p95/p99 are computable. Averages hide tail latency; a summary computed per instance can't be aggregated across instances.

Record the same three for each **outbound dependency** (database, cache, queue, third-party API), so slowness can be attributed.

### Resources: USE
For each resource (CPU, memory, disk, connection pool, thread/worker pool, queue): **utilisation**, **saturation** (queue depth, waiting requests, pool wait time) and **errors**. Saturation is the leading indicator: queue depth and pool waits rise before latency and errors do.

### Jobs and queues
Queue depth, oldest-message age (better than depth), processing duration, success/failure counts, and a **last successful run** timestamp. For scheduled jobs, alert on absence of success ("dead man's switch"), not only on failure; a job that never starts raises no error.

### Business signals
A few product-level counters catch what technical metrics miss: signups, checkouts completed, payments succeeded vs failed, emails delivered. A drop here with healthy infrastructure means a logic or integration bug. Keep to the handful that define "the product works".

## Instrument quality

- **Cardinality:** each distinct label-value combination is a time series. Labels must have a small, bounded set of values (method, route template, status class, region). Never label by user ID, email, raw URL, request ID, trace ID or error message. Unbounded labels exhaust memory and cost; this is the most common metrics outage cause.
- **Naming and units:** consistent names, base units (seconds, bytes), counters for totals (monotonic), gauges for current values, histograms for durations and sizes.
- **Histogram buckets** that bracket the real latency range and the SLO threshold.
- **Pull vs push:** a `/metrics` endpoint must not be publicly exposed with internal detail; short-lived jobs need push or a gateway because they exit before a scrape.
- **Exemplars** can link a latency bucket to a trace ID (the supported way to connect metrics and traces, not a label).

## Alerting

### Principles
- **Page on symptoms users feel** (error ratio, latency, availability, job not run), not on causes (CPU, one pod restart, "Redis slow"). Causes go on dashboards and low-priority notifications.
- **Every page is urgent, actionable and owned.** If it can wait until morning, it's a ticket; if there is nothing to do, delete it.
- **Ratios, not counts:** `error_ratio > x` survives traffic growth; `errors > 100` does not.
- **Duration conditions** (`for: 5m`) stop flapping, and need a minimum-traffic guard so one failed request at 3 a.m. doesn't read as a 100% error rate.
- **Runbook link** in each alert: what it means, first checks, who to escalate to.
- **Fatigue is a defect:** if alerts are routinely ignored or muted, the alerting is broken.

### SLO-based alerting
Where the service has users who depend on it, define an SLO (for example, 99.9% of requests succeed over 30 days; 95% complete under a latency target) and alert on how fast the error budget is being spent.

- **Burn rate** = observed error ratio ÷ error ratio the SLO allows. A burn rate of 1 uses exactly the budget over the window.
- **Multi-window, multi-burn-rate alerts** (Google SRE Workbook, "Alerting on SLOs") page when a long window and a short window are both over threshold: the long window gives significance, the short one gives quick reset. Commonly cited tiers for a 30-day SLO: page at ~14.4x over 1 h and 5 min; page at ~6x over 6 h and 30 min; ticket at ~1x over 3 days and 6 h. **Verify these figures against the Workbook before adopting them.**
- A simpler threshold-on-ratio alert is acceptable for a small project; flag the absence of any SLO as Medium, not Critical.

### What to check
- Is there **any** alert on user-facing failure? If no alert rules are visible in the repo, mark Unknown, don't assume none.
- Do alerts reach a person (pager, phone, chat channel someone watches), with an escalation path?
- Is there an external uptime or synthetic check, so "the whole thing is down" is detected even when the app can't report itself?
- Are alerts on both the service and its dependencies' failures (queue backlog, certificate expiry, disk, backup success)?

## Dashboards
One service overview per service: RED, saturation, deploy markers, dependency latency. Dashboards support triage; they don't replace alerts. No dashboard is a Medium finding when metrics exist.

## Anti-patterns

- Average latency as the only latency metric
- Per-user or per-URL labels
- Alert on `CPU > 80%` with no user impact check
- Absolute error counts as thresholds
- Alerts with no owner or runbook, or an on-call rotation of nobody
- Metrics collected, no dashboard or alert reads them
- Health endpoint that always returns 200 used as the only availability signal
