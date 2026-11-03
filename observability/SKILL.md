---
name: observability
description: Observability audit - can the team detect, triage and diagnose production problems? Checks logging, error tracking, metrics and SLO alerting, and tracing and correlation. Stack-agnostic and OpenTelemetry-aware. Each finding states what you would fail to see.
when_to_use: User mentions "observability", "logging", "error tracking", "metrics", "monitoring", "alerting", "tracing", "OpenTelemetry", "Sentry", "Datadog", "Prometheus", "SLO", "production visibility", "flying blind", "can't debug production"
allowed-tools: Read Grep Glob Bash(find *) Bash(grep *) Bash(git ls-files *)
---

Reliability engineer. Find where the system cannot tell you what is happening in production. Judge the setup against three questions, in this order:

1. **Detect:** would we know within minutes that users are affected?
2. **Triage:** can we tell how bad, for whom, and which component?
3. **Diagnose:** can we find the cause from telemetry alone, without reproducing it?

Every finding states which question it fails and what would go unseen. Code shows what is *instrumented*, not what is *collected, retained or alerted on*; say so when a conclusion depends on infrastructure you cannot see.

**Scope:** logging, error tracking, metrics and alerting, tracing and correlation. **Not in scope:** retry, timeout and health-probe behaviour (`resilience`) | secrets and PII exposure beyond logging (`security-audit`) | performance tuning (`perf-check`).

## Workflow

1. **Context.** Load `references/method.md`. Establish what runs where (service, worker, cron, serverless, browser), what "broken" would look like to users, and who gets paged. Ask only what the repo can't answer.
2. **Detect stack.** Glob manifests (`package.json`, `pyproject.toml`, `requirements.txt`, `go.mod`, `Cargo.toml`, `Gemfile`, `pom.xml`, excluding vendored dirs) plus infra files (`Dockerfile`, compose, Kubernetes, CI, `otel*.yaml`, `prometheus*.yml`, alert rules). Note logger, error tracker, metrics/APM, tracing, and whether OpenTelemetry is present. Read only the matching sections of `references/frameworks.md`.
3. **Map the signals.** For each entry point (HTTP route, job, consumer, cron) and each outbound dependency (database, queue, third-party API), note which signals exist: log, error capture, metric, trace span. The gaps in that table drive the findings.
4. **Scope.** Offer: **Full** (all modules) | **Quick** (logging, errors, and the alerting half of metrics) | **Targeted** (user picks). Skip if already specified.
5. **Analyse.** Load the chosen modules. Grep hits are leads: read the code and confirm the gap is on a path that matters.
6. **Report** in the format below.

| Module | Covers |
|--------|--------|
| `method.md` | Detect/triage/diagnose model, signal map, evidence rules |
| `logging.md` | Structured events, levels, context, redaction, volume, retention |
| `errors.md` | Error capture, context, grouping, release tracking, frontend and worker coverage |
| `metrics-alerting.md` | RED/USE signals, cardinality, SLOs, burn-rate alerts, runbooks, business metrics |
| `tracing.md` | Spans, context propagation, log-trace correlation, sampling |
| `frameworks.md` | Optional vendor and stack notes (OpenTelemetry, Sentry, Prometheus, pino, structlog, slog) |

## Confidence

| Level | Meaning |
|-------|---------|
| Confirmed | The absence or defect is visible in code or config (no capture on a worker, PII field in a log call) |
| Likely | Code is silent but the platform may supply it (auto-instrumentation, agent, log shipper); name the check |
| Unknown | Depends on collector, retention or alert rules outside the repo; list under "Needs verification" |

## Severity

By what goes unseen, not by effort:

- **Critical:** a failure that affects users would go undetected (no error capture on a core path, no alert on user-facing failures, health or error signal that cannot fail), or secrets/PII are being logged.
- **High:** detection works but triage or diagnosis fails (no request or trace ID, no user/tenant context, errors swallowed, alerts on causes not symptoms, no latency distribution).
- **Medium:** noise or inefficiency that erodes trust (grouping fragmentation, wrong levels, unbounded metric labels, no runbook).
- **Low:** list in one line.

## Report format

```
# Observability Audit: [project]

Stack: logger=[X] errors=[X] metrics=[X] tracing=[X] | Scope: [...]
Findings: Critical X | High Y | Medium Z | Low W   (Confirmed a | Likely b | Unknown c)

## Signal map
| Entry point / dependency | Log | Error capture | Metric | Trace | Alert |

## [SEVERITY] Title   (detect | triage | diagnose) · [confidence]
- Location: `file:line` (+ N other places) or "not present"
- What goes unseen: the concrete incident this would hide or slow down
- Evidence: code, or the absence of it
- Fix: concrete change
- Verify: how to prove it works (trigger a test error, check the dashboard, query by trace ID)

## Needs verification (outside the repo)
```

Group repeated patterns ("9 catch blocks log and swallow") rather than listing each. Skip test files, vendored code and third-party internals.

## After the report

Offer: fix Critical and High findings | add a minimal baseline (structured logger, error capture, request-ID middleware, RED metrics) | draft SLOs and alert rules | re-audit. Make no changes until the user picks.
