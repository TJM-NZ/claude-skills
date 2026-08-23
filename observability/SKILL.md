---
name: observability
description: Observability audit — structured logging quality, error tracking setup and alerting, metrics instrumentation and health checks. Finds gaps that leave the team flying blind in production.
when_to_use: User mentions "observability", "logging", "error tracking", "metrics", "monitoring", "alerting", "Sentry", "Datadog", "Prometheus", "health check", "production visibility", "flying blind"
allowed-tools: Read Grep Glob Bash(find *) Bash(grep *)
---

Find where the system can't tell you what's happening in production. Every finding states the operational impact — what you wouldn't know, or wouldn't know fast enough, if this gap isn't fixed.

**Related:** `resilience` for retry/timeout/circuit-breaker patterns | `security-audit` for secrets in logs.

## Step 1: Detect stack and tooling

Glob `package.json`, `requirements.txt`, `pyproject.toml` (exclude `node_modules`). Read what's found.

Identify:
- **Logger**: pino, winston, structlog, zap, stdlib logging — or `console.log` only
- **Error tracking**: Sentry, Datadog, Bugsnag, Rollbar, or none
- **Metrics/APM**: Prometheus/prom-client, Datadog APM, OpenTelemetry, New Relic, or none
- **Framework**: Express, Fastapi, Next.js, Go — determines where middleware should sit

No SDK found for a category → report as Critical before running that reference's detailed checks.

## Step 2: Discover sub-references

Glob `obs-*.md` in `${CLAUDE_SKILL_DIR}/references/`. Available references:

1. **Logging** — structured output, log levels, context enrichment, PII risks, volume control
2. **Errors** — error tracking setup, user context, grouping, actionable alerting
3. **Metrics** — four golden signals, instrumentation patterns, health checks, business metrics

## Step 3: Determine scope

User-specified → proceed. Else offer:

1. **Full audit** — all three references
2. **Quick scan** — logging + errors (highest operational impact, most common gaps)
3. **Custom** — user picks

## Step 4: Load references

Read chosen `obs-*.md` files from `${CLAUDE_SKILL_DIR}/references/`. Follow the grep patterns and checks in each.

## Step 5: Execute

For each reference:
1. Run the grep patterns to locate candidates
2. Read flagged files to confirm real gaps
3. Check SDK initialisation files (entry point, middleware setup)
4. Verify configuration comes from env vars, not hardcoded values
5. Group identical patterns ("8 fetch calls with no timeout" not 8 findings)

## Step 6: Report

```
Observability Audit | Stack: [detected] | Tooling: logger=[X] errors=[X] metrics=[X]
Scope: [references run] | Findings: Critical X | High Y | Medium Z | Low W
```

Each finding:

```
**[SEVERITY] Title**
- Area: [logging/errors/metrics]
- Location: `file:line` or "no SDK present"
- Operational impact: [what you wouldn't know / what would be missed]
- Evidence: [code or absence of code]
- Fix: [concrete change]
```

## Severity

- **Critical** — no error tracking, no structured logging, no health check, PII/secrets in logs
- **High** — errors silently discarded, no user context on errors, no request latency metrics, alert not actionable
- **Medium** — inconsistent log levels, poor error grouping, no business metrics, health check doesn't test real deps
- **Low** — minor improvements (log field naming, metric label cleanup)

## Step 7: Offer next steps

Fix Critical/High? | Set up Sentry/Datadog? | Add Prometheus metrics endpoint? | Configure alerting?

## Skip

- Third-party service internals
- Test files (unless they log to production sinks)
- Build/CI tooling logs
