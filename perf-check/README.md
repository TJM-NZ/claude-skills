# Perf Check

Website and web app performance audit. Starts from a problem statement (what is slow, for whom, against what target), reads the code and config for real costs on hot paths, and labels each finding by how sure it is and how to measure it. Includes checks for the patterns loose AI-generated code leaves behind.

## What it covers

| Module | Looks at |
|--------|----------|
| `data-access.md` | N+1 queries, missing indexes, over-fetching, pagination, pooling, locks, live-database checks (slow queries, bloat, pooler modes, replicas) |
| `compute.md` | Nested iteration, regex, parsing, objects rebuilt per call |
| `concurrency.md` | Sequential awaits, blocking the event loop, streaming, background work |
| `caching.md` | Memoisation, HTTP and CDN caching, invalidation, stampedes |
| `web-delivery.md` | Fonts, third-party scripts and embeds, resource hints, render-blocking CSS, DOM size, animation, static-asset caching, compression and redirects, rendering strategy and hydration, media (`WD-01`..`WD-17`) |
| `ai-code.md` | Loose generated code: effect-driven fetching and waterfalls, whole-library imports, duplicate libraries, blanket client components, derived-state effects, memoisation by reflex, unbounded lists, missing cleanup, leftovers (`AI-01`..`AI-22`) |
| `frontend.md` | Core Web Vitals (LCP, INP, CLS), bundle, images, rendering, waterfalls, bfcache, speculative loading |
| `measurement.md` | Optional Lighthouse run and INP probe (`scripts/inp-probe.mjs`, Playwright or Puppeteer), field data (CrUX, RUM), CI budgets |
| `memory.md` | Leaks, unbounded growth, large payloads in memory |
| `frameworks.md` | Optional notes: Next.js, serverless, React, ORMs, runtimes |
| `method.md` | Problem statement, targets, measurement recipes, verifying fixes |

## How it works

1. Establishes the problem and target (asks only what the repo can't answer).
2. Classifies the surface (content page vs app behind login) and detects the stack, rendering mode and whether it runs long-lived or serverless.
3. Runs Full, Quick or Targeted scope; the `ai-code` checks run in every scope.
4. Reads flagged code to confirm it is hot or unbounded, and checks how large the data gets.
5. Reports findings with severity, confidence and a "Verify" step. No changes until you choose.

## Principles

- **Code reading gives hypotheses.** Each finding is Measured, Evidenced or Suspected. Timings appear only when measured.
- **Every finding states its cost to UX or behaviour** (none, minimal, moderate, significant), so you decide the trade-off.
- **Severity follows growth and frequency**, not invented milliseconds.
- **A pattern match is not a finding.** Every check has a Signal (lead) and a Confirm step; findings cite the check ID.
- **Smallest fix wins:** remove code, use the platform or an installed dependency, fix the shared cause once; no memoisation or new library without evidence.
- **Defaults are overridable:** thresholds apply by surface kind and yield to a stated budget or design system.
- **Targets come from somewhere real:** Core Web Vitals at p75 for pages, your SLO for APIs.

## Related

`refactor` (structural debt) | `workflow-audit` (data-flow and state) | `dep-audit` (unused dependencies) | `technical-review` (correctness)
