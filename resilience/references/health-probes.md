# Health Probes

Health endpoints tell the platform (orchestrator, load balancer, process manager) what to do with an instance: restart it, route traffic to it, or wait for it. Used well they heal faults automatically; used badly they turn a dependency blip into a full outage.

Monitoring health from the outside (uptime checks, alerting on probe failure) belongs to `observability`. This module owns what the probes check and how they are configured.

## Search patterns

```bash
# Health endpoints in code
grep -rniE "/health|/healthz|/livez|/readyz|/ready|/live|/ping|/status|/_health|actuator/health" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.java" --include="*.rb" . | grep -v node_modules | head -20
# Probe and healthcheck configuration
grep -rniE "livenessProbe|readinessProbe|startupProbe|HEALTHCHECK|healthcheck:|health_check|healthCheckPath|health-check" --include="*.yaml" --include="*.yml" --include="Dockerfile*" --include="*.tf" --include="*.json" --include="*.toml" . 2>/dev/null | grep -v node_modules | head -20
# Dependency calls inside health handlers (open the handler and look)
grep -rniE "(health|ready|live)" -A12 --include="*.ts" --include="*.js" --include="*.py" --include="*.go" . | grep -iE "db\.|query|ping|redis|http|fetch|axios|connect|SELECT 1" | head -20
```

## The three probe types

| Probe | Question | On failure | Should check |
|-------|----------|-----------|--------------|
| **Liveness** | Is this process stuck beyond recovery? | Restart it | The process itself: event loop responsive, not deadlocked. **No dependencies.** |
| **Readiness** | Should this instance receive traffic right now? | Stop routing to it (no restart) | Instance can serve: finished warm-up, config loaded, local resources available; critical dependencies *with care* (below) |
| **Startup** | Has it finished starting? | Keep waiting, restart if it never starts | Same endpoint as liveness, with a generous failure threshold for slow starts |

Kubernetes documents these semantics ([Liveness, Readiness, and Startup Probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/)); other platforms (Docker, ECS, load balancers) have equivalents with the same logic.

## Checks

### Liveness must not depend on anything external
If liveness checks the database and the database goes down, **every instance fails liveness at once and is restarted in a loop**, adding connection storms and cold-start load to an already failing system. The Kubernetes docs call out incorrect liveness probes as a cause of cascading failure.
- Liveness should be trivial: return 200 if the process can respond. If it can answer at all, it isn't deadlocked.
- A liveness probe that is slow, does I/O, or shares a thread pool with request handling can time out under load and cause restarts exactly when capacity is scarce. Keep it cheap and independent.
- Often no liveness probe is better than a harmful one. Flag a dependency check in liveness as **Critical**.

### Readiness is for taking instances out of rotation, with care
Readiness answers "can this instance usefully serve right now?" Checking a dependency here is reasonable **if removing the instance helps**. It doesn't help when:
- the dependency is **shared by every instance** (one database, one cache): all instances go unready together, the service returns 503 to everyone, and a partial degradation becomes total unavailability even though some features (cached pages, health, static content) could still work;
- the dependency is **soft** (analytics, recommendations): a failure there shouldn't remove the instance at all.

Guidance:
- Include only dependencies *without which the instance can do nothing useful*, and make the check tolerant: a few consecutive failures (`failureThreshold`), a timeout shorter than the probe period, and a short cache (a second or two) of the result so probes don't hammer the dependency.
- Don't include optional dependencies.
- If all instances would go unready together, prefer serving degraded responses over failing readiness (`degradation.md`).
- A readiness endpoint that **always returns 200** regardless of state is useless: it routes traffic to instances that haven't finished starting or have lost their pool. Report as High.
- Readiness should flip to failing **during graceful shutdown** so the load balancer drains the instance before it stops accepting connections.

### Startup
- Slow initialisation (migrations, cache warm-up, model load) needs a startup probe or a long initial delay so liveness doesn't kill a still-starting process. If normal startup time exceeds `initialDelaySeconds + failureThreshold x periodSeconds` of the liveness probe, the instance will be restarted forever.
- Startup should not be signalled "ready" before required dependencies and config are usable.

### Probe configuration
- `timeoutSeconds` is realistic (the default 1 s is too low for some handlers; but a long timeout hides hangs).
- `periodSeconds` and `failureThreshold` give tolerance to transient blips without taking minutes to detect real failure.
- Probes hit a dedicated lightweight endpoint, not the home page or an authenticated route.
- The health endpoint is unauthenticated for the platform but not leaking detail (versions, dependency hostnames, error text) to the public internet; keep detailed status on an internal path or behind auth (`security-audit`).
- One endpoint per probe type where semantics differ; the legacy single `/health` that does everything is the usual cause of the mistakes above.

### Non-HTTP and background processes
- Workers and consumers have no port: use a command probe, a heartbeat file/timestamp updated by the main loop, or a supervisor. A process that is running but not consuming (stuck consumer) passes a naive "process exists" check.
- Cron and one-off jobs: detect "did not run" externally (a heartbeat/dead-man's switch; see `observability/metrics-alerting.md`).

### Dependency checks as diagnostics, not probes
A deep status page that tests every dependency is valuable for humans and dashboards. Keep it separate from the probe endpoints, rate-limited and access-controlled, so diagnostics don't drive restart or routing decisions.

## Anti-patterns

- Database or cache ping inside liveness
- Readiness that always returns 200, or checks only that the process is up
- Readiness depending on a soft dependency
- All instances going unready because of one shared backend
- Probe on an expensive or authenticated endpoint
- Startup slower than liveness tolerance, causing restart loops
- Public health endpoint listing versions and hostnames
- No graceful-shutdown signal to readiness, so requests hit a dying instance
