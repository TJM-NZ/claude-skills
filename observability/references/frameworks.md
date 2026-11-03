# Stack and Vendor Notes

Read only the sections matching what the project uses. These map the generic checks to specific tools; verify option names against the tool's current documentation, since APIs change.

## OpenTelemetry (any language)
- Three signals share one SDK and a **Collector** (receive, process, export). Applications export OTLP to a collector or agent; the collector holds vendor credentials and can redact, sample and route.
- Set `OTEL_SERVICE_NAME`, `OTEL_RESOURCE_ATTRIBUTES` (version, environment) and `OTEL_EXPORTER_OTLP_ENDPOINT` through environment, not code.
- Auto-instrumentation exists for the common runtimes (Node, Python, Java, .NET, Go via libraries or eBPF); it must be loaded *before* the instrumented libraries.
- Log correlation: enable the logging bridge or the logger's OpenTelemetry instrumentation so `trace_id` and `span_id` appear on records; check the emitted JSON.
- Sampling: `OTEL_TRACES_SAMPLER` (for example `parentbased_traceidratio`) with `OTEL_TRACES_SAMPLER_ARG`. Tail sampling needs a collector.
- Semantic conventions standardise attribute names (`http.request.method`, `http.route`, `db.system`); use them rather than inventing names.

## Node.js / TypeScript
- Loggers: **pino** (JSON by default, `redact` option, `pino-http` for request logs, child loggers for context) or winston. `AsyncLocalStorage` carries request context without threading a logger through calls.
- Express/Fastify/Koa: error-handling middleware goes after routes; use it to capture once.
- Next.js: `instrumentation.ts` registers OpenTelemetry/Sentry on the server; `error.tsx` and `global-error.tsx` are the render-error boundaries; route handlers and server actions need their own capture; edge runtime has SDK limits. Client and server need separate error-tracker init.
- Metrics: `prom-client` (default metrics plus custom histograms). Serverless functions can't be scraped; push or use platform metrics.
- Process-level: handle `unhandledRejection` and `uncaughtException` by capturing, flushing, and exiting (do not continue in an unknown state).

## Python
- Loggers: `structlog` (processors, context binding via `contextvars`) or stdlib `logging` with a JSON formatter. Configure once at startup; library loggers inherit.
- Django/Flask/FastAPI: middleware for request ID and timing; framework integrations for Sentry/OpenTelemetry; Celery needs its own integration and task-failure signal; request context must be passed to tasks explicitly.
- Metrics: `prometheus_client`; multiprocess servers (gunicorn) need multiprocess mode or a per-worker strategy, a common source of wrong numbers.
- `print()` in workers can be lost or unbuffered; use the logger.

## Go
- `log/slog` (stdlib, structured, `With` for context, handlers for JSON); zap/zerolog for performance-sensitive paths.
- Pass `context.Context` everywhere; trace and request ID ride in it. Dropping the context (using `context.Background()` mid-call) breaks the trace.
- Metrics: `prometheus/client_golang`; HTTP middleware wraps handlers. Recover from panics at the request boundary and capture.

## JVM / .NET / Ruby (brief)
- JVM: Micrometer for metrics, SLF4J with MDC for request context, OpenTelemetry Java agent for zero-code tracing.
- .NET: `ILogger` message templates (structured parameters, not interpolated strings), OpenTelemetry .NET SDK; check the logger is wired into the OpenTelemetry provider or trace IDs won't appear.
- Ruby/Rails: Lograge or semantic logger for structured request logs; tagged logging for request ID.

## Error trackers (Sentry, Bugsnag, Rollbar, others)
- Initialise first; set `environment` and `release`; upload source maps or symbols; configure data scrubbing and `beforeSend`-style filters to drop expected errors and sensitive fields.
- Sampling settings for tracing (`tracesSampleRate` or sampler) are separate from error capture, which is usually 100%.
- Self-hosted or open-source alternatives (GlitchTip, others) accept the Sentry SDKs; the checks are the same.

## Prometheus and Grafana
- Recording rules for expensive queries; alert rules in the repo or in Alertmanager config; route by severity with receivers that reach a person.
- Use `rate()` over counters, `histogram_quantile` over `sum by (le)` of bucket rates; never average quantiles across instances.
- Check `up` for scrape health and alert on targets disappearing.

## Hosted platforms (Datadog, New Relic, Honeycomb, Grafana Cloud, cloud-native)
- Agent or integration presence is usually visible in the Dockerfile, sidecar or platform config rather than application code.
- Cost drivers are log volume, custom-metric cardinality and trace volume; the same cardinality and sampling checks apply.
- Monitors/alerts are often defined in the vendor UI or Terraform; look for the Terraform before reporting none.

## Serverless and containers
- Functions: flush telemetry before the invocation ends; cold starts and timeouts need a metric; platform logs capture stdout, so structured JSON to stdout is the right default.
- Containers: log to stdout/stderr, not files; one process per container for clean signals; set the service name from environment.
