# Observability

Audit of whether a team can detect, triage and diagnose production problems. Checks logging, error tracking, metrics and alerting, and tracing and correlation, and states for every finding what would go unseen.

## Modules

| Module | Covers |
|--------|--------|
| `method.md` | Detect/triage/diagnose model, signal map, evidence rules, minimal baseline |
| `logging.md` | Structured events, levels, context, redaction, log-once, volume, retention |
| `errors.md` | Capture on every surface, configuration, user context, grouping, routing |
| `metrics-alerting.md` | RED and USE, cardinality, jobs, SLOs and burn-rate alerts, runbooks |
| `tracing.md` | Request IDs, W3C context propagation, spans, log-trace correlation, sampling |
| `frameworks.md` | Optional notes: OpenTelemetry, Node, Python, Go, JVM, error trackers, Prometheus, hosted platforms |

## How it works

1. Establishes context: what runs where, what "broken" looks like, who is paged.
2. Detects the stack and any existing telemetry, including OpenTelemetry and agents.
3. Builds a **signal map** of entry points and dependencies against log, error, metric, trace and alert.
4. Runs Full, Quick or Targeted scope and reads flagged code to confirm.
5. Reports findings with severity and confidence (Confirmed, Likely, Unknown), plus a "Needs verification" list for things outside the repo.

## Principles

- **Judge outcomes, not tools.** An installed SDK that nobody is paged from fails the "detect" test.
- **Code shows instrumentation, not collection.** Retention, collector config and alert rules are marked Unknown when not visible.
- **Alert on symptoms**, with ratios, duration conditions and runbooks. SLO burn-rate alerting is recommended where it fits; the specific thresholds are flagged to verify against the SRE Workbook.
- **Unbounded metric labels and logged secrets** are treated as serious: they cause outages and breaches.
- **Match depth to architecture.** Tracing is optional for a single-process app.

## Related

`resilience` (timeouts, retries, health probes) | `security-audit` (secrets and PII) | `perf-check` (acting on what telemetry shows) | `testing`
