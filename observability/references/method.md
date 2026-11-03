# Method: Detect, Triage, Diagnose

## The three questions

| Question | Needs | Typical gap |
|----------|-------|-------------|
| **Detect:** do we know users are affected? | An alert on a user-visible symptom (error ratio, latency, failed jobs, missing heartbeat) | Telemetry exists but nobody is paged; alert on CPU rather than failures |
| **Triage:** how bad, for whom, where? | Dimensions on telemetry: route, status, release, tenant/user ID, region, dependency | Errors captured with no user or release; one aggregate error rate |
| **Diagnose:** why? | A request or trace ID linking log lines, errors and spans; enough context to see inputs and the failing dependency | Log lines that can't be tied to a request; swallowed exceptions |

A setup can have plenty of data and still fail all three. Judge by whether an incident would be caught and explained, not by how many tools are installed.

## Build the signal map

For each entry point and outbound dependency, record which signals exist. Entry points: HTTP routes (or route groups), background jobs, queue consumers, cron tasks, webhooks, frontend pages. Dependencies: database, cache, queue, each third-party API.

Read for:
- **Request/job lifecycle:** is there middleware or a wrapper that logs, times and captures errors once for everything, or is each handler on its own?
- **Workers and cron:** often forgotten. A job that fails silently produces no HTTP error. Is there a failure alert or a "did not run" (heartbeat) alert?
- **Outbound calls:** is latency and error rate recorded per dependency, so slowness can be blamed correctly?
- **Frontend:** are client-side errors and failed requests captured?

## Evidence rules

- Code shows instrumentation, not collection. A logger call proves nothing about where logs go, how long they are kept, or whether anyone searches them. Mark those **Unknown** and list under "Needs verification".
- Auto-instrumentation (OpenTelemetry agents, APM agents, Sentry integrations) may supply spans or error capture without visible code. Check for the agent in the start command, Dockerfile or config before reporting its absence as **Confirmed**.
- Alert rules often live outside the repo (the vendor UI, Terraform, a separate ops repo). Search for rule files; if none, say alerts could not be seen rather than saying none exist.
- Infrastructure telemetry (platform logs, load balancer metrics, uptime checks) can cover a gap the code leaves. Ask what exists before calling it Critical.

## Baseline for a service with nothing

If the project has little instrumentation, recommend the smallest set that answers the three questions, in this order:

1. Structured logs with a request ID on every line.
2. Error capture at the request/job boundary, with release and environment.
3. RED metrics (rate, errors, duration) per route plus dependency latency.
4. One symptom alert (error ratio or availability) routed to a person, with a runbook link.
5. A liveness/readiness endpoint (semantics in `resilience`).
6. Tracing, once there is more than one service or a dependency whose slowness is hard to attribute.

## Reporting rules

- State the incident each gap would hide, in one sentence. "A failed nightly export would go unnoticed until a customer reports it" beats "no job monitoring".
- Group identical patterns with a count and one representative location.
- Prefer one boundary fix over many call-site fixes (middleware, a wrapper, a logger hook).
- Don't recommend a vendor. Describe the capability; use `frameworks.md` only to map it to what the project already uses.
