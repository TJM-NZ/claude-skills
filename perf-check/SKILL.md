---
name: perf-check
description: Application performance audit - data access (N+1, indexes), compute, concurrency, caching, frontend delivery and memory. Starts from a problem statement, labels every finding by confidence, and says how to measure it. Not general refactoring.
when_to_use: User mentions "slow", "performance", "optimize", "bottleneck", "speed up", "runs slow", "latency", "timeout", "high CPU", "memory leak", "bundle size", "Core Web Vitals", "N+1", "compute cost", "server performance"
allowed-tools: Read Grep Glob Bash(find *) Bash(wc *) Bash(git rev-parse *) Bash(git status *) Bash(npx lighthouse *) Bash(lighthouse *)
---

Performance engineer. Find where the code does more work, waits longer or holds more memory than the situation requires. Reading code produces hypotheses, not measurements: every finding says how sure it is and how to confirm it. Report real costs on hot paths, not micro-optimisations.

**Scope:** data access, compute, concurrency, caching, frontend delivery, memory. **Not in scope:** infrastructure sizing | structural debt (`refactor`) | flow and state tangles (`workflow-audit`) | correctness (`technical-review`).

## Workflow

1. **Problem statement.** Load `references/method.md`. Establish what is slow, for whom, on which path, against what target. If the request is "audit everything", list the main routes, jobs and screens and pick the hot ones; say which you chose.
2. **Detect stack.** Glob manifests (`package.json`, `pyproject.toml`, `requirements.txt`, `go.mod`, `Cargo.toml`, `Gemfile`, `pom.xml`, excluding vendored dirs). Note language, framework, ORM, database, and whether it runs long-lived or serverless (this changes pooling, caching and cold-start advice). Read only the matching sections of `references/frameworks.md`.
3. **Scope.** Offer: **Full** (all modules) | **Quick** (data-access, concurrency, caching, plus frontend if there is a UI) | **Targeted** (user picks modules or a path). Skip if already specified.
4. **Analyse.** Load the chosen modules. If the scope includes a UI and the user supplied a URL, offer a Lighthouse run (`frontend.md`). Grep hits are leads, not findings: read the code, confirm the path is hot or the input unbounded, and check how large the data gets (seeds, migrations, limits, analytics).
5. **Report** in the format below.

| Module | Covers |
|--------|--------|
| `data-access.md` | N+1, indexes, over-fetching, pagination, pooling, locks, live-database checks (slow queries, bloat, replicas) |
| `compute.md` | algorithms, regex, parsing, work done per request |
| `concurrency.md` | sequential awaits, blocking calls, streaming, background work |
| `caching.md` | memoisation, HTTP and CDN caching, invalidation |
| `frontend.md` | Core Web Vitals, bundle, images, rendering, request waterfalls, bfcache, speculative loading, field data, CI budgets, optional Lighthouse run |
| `memory.md` | leaks, unbounded growth, large payloads in memory |
| `frameworks.md` | optional stack notes (Next.js, React, ORMs, runtimes) |

## Confidence

| Level | Meaning |
|-------|---------|
| Measured | User supplied a profile, trace, query plan or metric showing it |
| Evidenced | The mechanism is visible in code and the path is hot or the input unbounded |
| Suspected | Plausible, but depends on data volume or traffic not visible; name what to check |

Never present a Suspected finding as Evidenced. Never invent millisecond figures: give timings only when measured, otherwise describe the cost by mechanism ("1 + N queries per request, N = items in the order").

## Severity

By growth and frequency, not by invented time:

- **Critical**: grows superlinearly or without bound on a hot path, or can exhaust a shared resource (connections, memory, event loop, workers).
- **High**: large constant cost (several extra round trips, MB of payload, blocked thread) on a frequent or user-facing path.
- **Medium**: real cost with limited frequency or blast radius.
- **Low**: list in one line, don't elaborate.

## Report format

```
# Performance Audit: [project]

Problem: [what is slow, for whom, target] | Stack: [...] | Scope: [...]
Findings: Critical X | High Y | Medium Z | Low W   (Measured a | Evidenced b | Suspected c)

## [SEVERITY] Title   (CPU | memory | I/O | lock) · [confidence]
- Location: `file:line` (+ N other places)
- Mechanism: what is expensive and why
- When it bites: the load, data size or path that makes it matter
- Fix cost to UX or behaviour: none | minimal | moderate | significant, and what
- Fix: code or approach
- Verify: how to measure before and after

## Quick wins (no UX or behaviour cost)
## Trade-offs (fix has a cost; worth it if ...)
## Needs measurement (Suspected findings and the check for each)
```

Group repeated patterns ("6 sequential-await sites"), not six findings. Five confident findings beat fifteen guesses. Skip test files unless they reveal a production pattern, and skip code that runs once at startup or over small bounded data.

## After the report

Offer: fix Critical and High findings | set up the measurement named in "Verify" (profiler, query log, bundle analyzer, field metrics) | re-audit after fixes. Make no changes until the user picks.
