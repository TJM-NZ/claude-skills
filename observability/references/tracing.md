# Tracing and Correlation

A trace follows one request across functions, services and queues. Correlation IDs connect the three signals: the same ID appears on log lines, error events and spans, so you can jump from a failed request to its logs and its slow dependency.

Tracing is the least necessary signal for a single-process app and the most useful once requests cross services or the slowness is hard to attribute. Match the recommendation to the architecture.

## Search patterns

```bash
# Tracing libraries and agents
grep -rniE "opentelemetry|@opentelemetry|otel|jaeger|zipkin|dd-trace|ddtrace|newrelic|elastic-apm|sentry.*tracing|tracesSampleRate" package.json pyproject.toml requirements*.txt go.mod pom.xml Dockerfile* *.yaml *.yml 2>/dev/null | head
# Request ID / trace ID generation and propagation
grep -rniE "x-request-id|request[_-]?id|correlation[_-]?id|traceparent|trace[_-]?id|span[_-]?id" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.java" . | head -20
# Outbound calls: is context forwarded?
grep -rnE "fetch\(|axios\.|requests\.|httpx\.|http\.NewRequest|got\(" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" . | head -20
# Async hand-off (context lost here)
grep -rniE "queue\.add|\.publish\(|\.send\(|enqueue|delay\(|apply_async|setTimeout|Promise\.all|go func" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" . | head -20
```

## Checks

### A correlation ID exists and is propagated
- Every inbound request gets an ID (accept a sane inbound `X-Request-ID` or W3C `traceparent`; generate one otherwise) and returns it in the response so support can quote it.
- The ID is bound to the logging context so every line carries it automatically (`logging.md`), and to the error tracker scope (`errors.md`).
- It is forwarded on **outbound** HTTP calls and placed in **queue message metadata**, and restored in the consumer. Otherwise the trace stops at the first async boundary, which is exactly where debugging gets hard.
- Don't trust an inbound ID blindly in security-sensitive logs (length-limit it, validate the format).

### Standard context propagation
Prefer the W3C Trace Context headers (`traceparent`, `tracestate`) so different languages and vendors interoperate. Mixed ID schemes across services (one uses `X-Request-ID`, another a vendor header) break the chain; flag where services disagree.

### Spans are placed where time and failure live
Auto-instrumentation usually covers inbound HTTP, outbound HTTP and common database drivers. Check what it does not cover and add manual spans for:
- queue publish and consume,
- calls to third-party SDKs that use their own transport,
- expensive internal steps (rendering, parsing, model inference, batch loops),
- retries (one span per attempt, with the attempt number).

Span names are low-cardinality operation names (`GET /orders/:id`, `db.query orders`), never raw URLs or IDs. Put IDs in attributes. Record errors on the span (status, exception).

### Log-trace correlation
Log records should carry `trace_id` and `span_id` of the active span. With OpenTelemetry's logging bridge or a logger hook this is automatic once configured; verify by checking that emitted log JSON contains the fields. Without it, a trace and its logs can only be joined by timestamp guesswork.

Metrics link to traces through **exemplars** or shared resource attributes, not by labelling metrics with trace IDs (cardinality).

### Resource attributes
`service.name`, `service.version` and `deployment.environment` set on all telemetry. Missing `service.name` makes traces unusable across services. Follow OpenTelemetry semantic conventions for attribute names so dashboards work across services.

### Sampling and cost
- Tracing every request in production is rarely affordable. Check there is a sampling policy: head sampling at a fixed rate (for example 5-10%), or tail sampling that keeps errors and slow traces.
- Don't sample away errors. Errors and slow requests should be retained at a far higher rate than the baseline.
- A sample rate of 100% in production, or 0% so tracing is effectively off, are both worth reporting.
- Sensitive data in span attributes (SQL with literal values, URLs with tokens, headers) is subject to the same redaction rules as logs.

### Where to send it
An exporter or collector endpoint is configured and set by environment, not hardcoded. A local-only default (`localhost:4318`) in production config means traces are dropped. Mark **Unknown** if the collector is outside the repo.

## When to skip tracing findings
- A single-process app or a monolith with one database and few third-party calls: request-ID logging plus dependency latency metrics usually suffice. Report tracing as an optional improvement, not a gap.
- Static sites and pure frontends: use browser error and performance monitoring instead.

## Anti-patterns

- IDs generated at every service, so nothing ties one user action together
- Context lost at queues, schedulers, thread pools and `setTimeout` boundaries
- Raw URLs or user IDs as span names
- Tracing at 100% with no retention plan, then disabled during the first cost review
- Trace IDs as metric labels
