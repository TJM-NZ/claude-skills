# Resilience

Audit of how a system behaves when a dependency is slow, down, overloaded or wrong. Maps every network and IO call, checks each for timeout, retry discipline, isolation and fallback, and states the failure mode and blast radius for every finding.

## Modules

| Module | Covers |
|--------|--------|
| `method.md` | Failure modes, dependency map, criticality tiers, evidence rules |
| `timeouts.md` | Connect/read/total timeouts, fit to caller budget, deadline propagation, database and job limits |
| `retries.md` | Transient vs permanent, backoff and jitter, retry budgets, one-layer retrying, idempotency keys, dead letters |
| `isolation.md` | Circuit breakers, bulkheads, bounded fan-out and queues, load shedding, thundering herds |
| `degradation.md` | Soft vs hard dependencies, honest fallbacks, stale data, deferring work, kill switches |
| `errors.md` | Classification, swallowed errors, boundary handling, error contract, fail fast at startup |
| `health-probes.md` | Liveness, readiness and startup semantics; why dependency checks in liveness cascade |

## How it works

1. Establishes the critical path and what may degrade.
2. Detects the stack, existing resilience libraries, and platform behaviour.
3. Builds a **dependency map** of each outbound call: timeout, retry, isolation, fallback.
4. Runs Full, Quick or Targeted scope and traces what happens on failure.
5. Reports findings with severity, confidence (Confirmed, Likely, Possible), blast radius and a way to verify.

## Principles

- **Reason from failure modes.** Slow and hung dependencies are more dangerous than ones that are cleanly down.
- **Library defaults decide outcomes.** The skill names the default it assumes and where to confirm it.
- **Retries are a budget, not a reflex:** idempotent, jittered, capped, and ideally done in one layer only.
- **Fallbacks must be honest, safe and observable.** Fail closed on security; never fake success on money.
- **Health probes can cause outages.** No dependency checks in liveness; readiness with care.
- **Failure testing only in test environments.** The audit changes nothing.
- Hands off to `observability` for seeing failures once they happen.

## Related

`observability` | `perf-check` | `security-audit` | `technical-review` | `testing`
