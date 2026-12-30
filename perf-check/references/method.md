# Method: Problem, Targets, Measurement

Follows the order Brendan Gregg recommends: problem statement first, then resource analysis, then drill-down. Fix the largest share of the problem first; a 50% gain on 2% of the request time is worth nothing.

## 1. Problem statement

Answer these before auditing; ask only for what the repo can't tell you.

| Question | Why |
|----------|-----|
| What is slow or expensive? (page, endpoint, job, build, bill) | Sets the path to audit |
| For whom, and since when? | A regression points at a recent change; `git log` the area |
| What metric and target? | Without a target, "faster" has no end |
| Baseline numbers, if any | Needed to prove a fix worked |
| Environment: production, staging, local, data size | Local with 10 rows hides scale problems |

## 2. Targets

Don't invent targets. Use these where they exist:

| Area | Target |
|------|--------|
| Web pages | Core Web Vitals "good" at the 75th percentile of real visits: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. Same thresholds on mobile and desktop. Source: web.dev/defining-core-web-vitals-thresholds |
| APIs | The team's SLO. If none exists, ask. Report p50, p95 and p99, never only the average. |
| Jobs and pipelines | Throughput or deadline from the business need |
| Cost | Compute, memory or invocations per unit of work |

## 3. Resource lens (USE)

For each resource, ask about **utilisation** (how busy), **saturation** (work waiting) and **errors**: CPU, memory, disk and network I/O, database connections, threads or workers, locks. High utilisation on I/O resources (roughly 70%+) and any queueing usually mean a bottleneck. Tag each finding with its resource.

## 4. How to measure

Code reading can't replace these. Name the one that fits in each finding's "Verify" line.

| Layer | Examples |
|-------|----------|
| Database | `EXPLAIN (ANALYZE)`, slow query log, `pg_stat_statements`, query counts per request |
| CPU | Node `--cpu-prof` or clinic, Python `cProfile` or py-spy, Go `pprof`, flame graphs |
| Memory | Heap snapshots (diff two), `tracemalloc`, Go heap profile, RSS over time under load |
| Frontend (lab) | Lighthouse (how to run: `measurement.md`), browser Performance panel |
| Frontend (field) | Real-user monitoring or CrUX (setup and reading: `measurement.md`). Lab data diagnoses; field data is the truth. |
| Bundle | Bundle analyzer or source-map explorer for your build tool |
| Load | k6, wrk, Locust, or a repeatable script against a realistic data set |

## 5. Verifying a fix

Same measurement, same conditions, before and after, repeated runs. Compare p95 as well as the mean. Check the fix didn't move cost to another resource (CPU saved by caching, paid in memory).

## 6. Before recommending a fix

- **Does the fix itself sit on a hot path?** An abstraction or wrapper adds a call per request or render.
- **Caching:** what invalidates it, and how stale may the data be? If you can't answer, don't recommend it yet.
- **Memoisation and `React.memo`-style fixes:** only where a profile or clear repeated cost justifies the added complexity.
- **Merging or lazy-loading files:** merging collapses separate chunks and cacheable units; check before consolidating.
- **Parallelising:** unbounded concurrency creates a new bottleneck. Apply a limit.
- **Type safety and readability:** note it if the fix gives up compile-time checks or clarity.
