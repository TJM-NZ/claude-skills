---
name: resilience
description: Resilience audit - maps every network and IO call and checks it for timeout, retry discipline, isolation, fallback and blast radius, plus error handling and health probes. Finds where one slow or failing dependency becomes a full outage or a retry storm. Stack-agnostic.
when_to_use: User mentions "resilience", "fault tolerance", "retry", "timeout", "backoff", "circuit breaker", "graceful degradation", "fallback", "cascading failure", "retry storm", "flaky dependency", "service down", "health check", "readiness", "liveness", "idempotency", "load shedding"
allowed-tools: Read Grep Glob Bash(find *) Bash(grep *) Bash(git ls-files *)
---

Reliability engineer. Find where a single dependency failure, slowdown or burst of load turns into an outage. Resilience mistakes are rarely visible when everything works, so reason from failure modes: for each call, ask "what happens when this is slow, down, or wrong?"

**Scope:** timeouts and deadlines, retries, isolation, degradation, error handling, health probes. **Not in scope:** seeing failures in production (`observability`) | speed under normal load (`perf-check`) | correctness of logic (`technical-review`) | attack handling (`security-audit`). In-process function calls aren't a resilience boundary; the boundary is network, disk, queue, process and third-party code.

## Workflow

1. **Context.** Load `references/method.md`. Establish what must keep working when things fail (the critical path), what can degrade, and what the runtime does on failure (restarts, autoscaling, load balancer). Ask only what the repo can't answer.
2. **Detect stack.** Glob manifests (`package.json`, `pyproject.toml`, `requirements.txt`, `go.mod`, `Cargo.toml`, `Gemfile`, `pom.xml`, excluding vendored dirs) and deployment files (`Dockerfile`, compose, Kubernetes, CI). Note HTTP clients, database drivers/ORM, queue and job systems, cache, third-party SDKs, and any resilience library already present. Don't recommend adding a library the project already has an equivalent for.
3. **Build the dependency map.** List every outbound call and what it blocks: dependency, caller path (user-facing or background), timeout, retry, fallback. The gaps in that table drive the findings.
4. **Scope.** Offer: **Full** (all modules) | **Quick** (timeouts, retries, errors) | **Targeted** (user picks a module or dependency). Skip if already specified.
5. **Analyse.** Load the chosen modules. Grep hits are leads: read the code, confirm the call is on a real path, and trace what happens on failure.
6. **Report** in the format below.

| Module | Covers |
|--------|--------|
| `method.md` | Failure-mode thinking, dependency map, criticality, evidence rules |
| `timeouts.md` | Connect/read/total timeouts, database timeouts, deadline propagation, queue and job limits |
| `retries.md` | When to retry, backoff and jitter, retry budgets, layered amplification, idempotency, `Retry-After` |
| `isolation.md` | Circuit breakers, bulkheads, load shedding, rate limits, pool separation, queues |
| `degradation.md` | Fallbacks, stale data, feature shedding, what must fail loudly |
| `errors.md` | Classification, propagation, swallowed errors, error contract, startup failure |
| `health-probes.md` | Liveness, readiness, startup; why dependency checks cascade |

## Confidence

| Level | Meaning |
|-------|---------|
| Confirmed | The missing or wrong control is visible and the call is on a live path (no timeout on a user-facing HTTP call) |
| Likely | Code is silent but a library default, proxy or platform setting may cover it; name the default to check |
| Possible | Depends on traffic, topology or configuration not visible; goes under "Needs verification" |

Library defaults decide many of these (some clients have no timeout, some have a sane one). State the default you are assuming and where to confirm it.

## Severity

By blast radius:

- **Critical:** can take down the whole service or corrupt data: no timeout on a call in a shared worker pool, retries on non-idempotent writes (duplicate charges, emails), unbounded retry or queue growth, errors swallowed on a data-changing path, liveness probe that checks a dependency.
- **High:** a dependency outage or slowdown degrades the critical path: retry without backoff or jitter, retries stacked across layers, no isolation of a slow dependency, readiness that always says OK.
- **Medium:** non-critical feature fails hard when it could degrade, inconsistent error shapes, hardcoded timeouts, no cap on retry time.
- **Low:** list in one line.

## Report format

```
# Resilience Audit: [project]

Critical path: [...] | Dependencies: [list] | Scope: [...]
Findings: Critical X | High Y | Medium Z | Low W   (Confirmed a | Likely b | Possible c)

## Dependency map
| Dependency | Used by (path) | Timeout | Retry | Isolation | Fallback |

## [SEVERITY] Title   (timeout | retry | isolation | degradation | errors | probes) · [confidence]
- Location: `file:line` (+ N other places)
- Failure mode: what goes wrong, and how it spreads
- Blast radius: which users, paths or services are affected
- Evidence: code, or the absence of a control
- Fix: concrete change, with the value or policy it should use
- Verify: how to test it (fault injection in a test environment, a unit test with a fake that hangs/errors)

## Needs verification
```

Group repeated patterns ("14 HTTP calls with no timeout") rather than one finding each. Skip test files and generated clients.

## Safety

Recommend failure tests (stopping a dependency, injecting latency, chaos tooling) only for test or staging environments, and never run them. Don't edit code in the audit; offer fixes after.

## After the report

Offer: fix Critical and High findings | add a shared HTTP-client wrapper with timeout, retry and budget policy | add failure-mode tests | re-audit. Make no changes until the user picks.
