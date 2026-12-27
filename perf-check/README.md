# Perf Check

Application performance audit. Starts from a problem statement (what is slow, for whom, against what target), reads the code for real costs on hot paths, and labels each finding by how sure it is and how to measure it.

## What it covers

| Module | Looks at |
|--------|----------|
| `data-access.md` | N+1 queries, missing indexes, over-fetching, pagination, pooling, locks, live-database checks (slow queries, bloat, pooler modes, replicas) |
| `compute.md` | Nested iteration, regex, parsing, objects rebuilt per call |
| `concurrency.md` | Sequential awaits, blocking the event loop, streaming, background work |
| `caching.md` | Memoisation, HTTP and CDN caching, invalidation, stampedes |
| `frontend.md` | Core Web Vitals (LCP, INP, CLS), bundle, images, rendering, waterfalls, bfcache, speculative loading, field data, CI budgets, optional Lighthouse run |
| `memory.md` | Leaks, unbounded growth, large payloads in memory |
| `frameworks.md` | Optional notes: Next.js, serverless, React, ORMs, runtimes |
| `method.md` | Problem statement, targets, measurement recipes, verifying fixes |

## How it works

1. Establishes the problem and target (asks only what the repo can't answer).
2. Detects the stack and whether it runs long-lived or serverless.
3. Runs Full, Quick or Targeted scope.
4. Reads flagged code to confirm it is hot or unbounded, and checks how large the data gets.
5. Reports findings with severity, confidence and a "Verify" step. No changes until you choose.

## Principles

- **Code reading gives hypotheses.** Each finding is Measured, Evidenced or Suspected. Timings appear only when measured.
- **Every finding states its cost to UX or behaviour** (none, minimal, moderate, significant), so you decide the trade-off.
- **Severity follows growth and frequency**, not invented milliseconds.
- **Targets come from somewhere real:** Core Web Vitals at p75 for pages, your SLO for APIs.

## Related

`refactor` (structural debt) | `workflow-audit` (data-flow and state) | `dep-audit` (unused dependencies) | `technical-review` (correctness)
