---
name: resilience
description: Resilience audit — finds brittle error handling, missing retry/backoff logic, absent timeouts, and no graceful degradation. For services that need to survive dependency failures without cascading.
when_to_use: User mentions "resilience", "fault tolerance", "retry", "timeout", "circuit breaker", "graceful degradation", "fallback", "cascading failure", "flaky dependency", "service down"
allowed-tools: Read Grep Glob Bash(find *) Bash(grep *)
---

Find where a single dependency failure becomes a full outage. Every finding states what the failure mode is and what the blast radius would be.

**Related:** `observability` for monitoring these failures once they happen | `perf-check` for performance issues caused by slow dependencies.

## Step 1: Detect stack

Glob `package.json`, `requirements.txt`, `pyproject.toml` (exclude `node_modules`). Read what's found.

Identify:
- HTTP client: fetch, axios, got, httpx, requests
- DB/ORM: Prisma, Drizzle, SQLAlchemy, Mongoose
- Queue/job system: BullMQ, Celery, Sidekiq, SQS
- External services: payment, email, storage APIs

These determine which timeout and retry patterns to hunt for.

## Step 2: Discover sub-references

Glob `res-*.md` in `${CLAUDE_SKILL_DIR}/references/`. Available references:

1. **Errors** — error classification, propagation strategy, consistent error shapes, fail-fast
2. **Retries** — exponential backoff with jitter, idempotency keys, circuit breakers, max attempts
3. **Degradation** — timeouts on every network call, fallback values, stale cache, health checks, bulkheads

## Step 3: Determine scope

User-specified → proceed. Else offer:

1. **Full audit** — all three references
2. **Quick scan** — errors + retries (catches the most common brittle patterns)
3. **External service audit** — retries + degradation (for apps with many third-party dependencies)
4. **Custom** — user picks

## Step 4: Load references

Read chosen `res-*.md` files from `${CLAUDE_SKILL_DIR}/references/`. Follow the grep patterns and checks in each.

## Step 5: Execute

For each reference:
1. Run the grep patterns
2. Read flagged files — confirm real issues, not false positives
3. For each external service call found: check for timeout, retry, and fallback
4. For each error handler found: check classification, propagation, and logging
5. Group identical patterns ("14 fetch calls with no timeout" not 14 findings)

## Step 6: Report

```
Resilience Audit | Stack: [detected] | External services: [list detected]
Scope: [references run] | Findings: Critical X | High Y | Medium Z | Low W
```

Each finding:

```
**[SEVERITY] Title**
- Area: [errors/retries/degradation]
- Location: `file:line`
- Failure mode: [what breaks and how it cascades]
- Evidence: [code snippet]
- Fix: [concrete change with code example]
```

## Severity

- **Critical** — silent error swallowing, no timeout on user-facing external call, no idempotency on retried payment
- **High** — retry with no backoff (thundering herd), no circuit breaker on critical dependency, hardcoded timeout of 0
- **Medium** — inconsistent error shapes, missing fallback on non-critical dependency, readiness check always 200
- **Low** — timeout not configurable, minor error message improvements

## Step 7: Offer next steps

Fix Critical/High? | Add circuit breaker library? | Set up timeout configuration? | Review health checks?

## Skip

- Internal function calls (resilience patterns apply at network/IO boundaries, not in-process)
- Test files
- Error handling in generated code (Prisma client, protobuf)
