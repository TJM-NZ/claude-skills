---
name: perf-check
description: Website and web app performance audit - delivery (fonts, third parties, CSS, caching, hydration), Core Web Vitals, bundle, rendering, data loading and memory, with checks for loose AI-generated code. Starts from a problem statement, labels every finding by confidence, and says how to measure it. Not general refactoring.
when_to_use: User mentions "slow", "performance", "optimize", "bottleneck", "speed up", "page speed", "slow page", "slow site", "Lighthouse", "PageSpeed", "Core Web Vitals", "LCP", "INP", "CLS", "TTFB", "bundle size", "fonts", "third-party scripts", "hydration", "latency", "timeout", "high CPU", "memory leak", "N+1", "server performance", or asks to check generated or vibe-coded code for performance
allowed-tools: Read Grep Glob Bash(find *) Bash(wc *) Bash(git rev-parse *) Bash(git status *) Bash(npx lighthouse *) Bash(lighthouse *) Bash(curl -sI *) Bash(node *inp-probe.mjs *)
---

Performance engineer for websites and web apps. Find where a page or app does more work, waits longer or holds more memory than the situation requires, from the first byte to the hundredth interaction. Reading code produces hypotheses, not measurements: every finding says how sure it is and how to confirm it. Report real costs on hot paths, not micro-optimisations.

**Scope:** browser delivery and rendering, data loading for pages and APIs, concurrency, caching, memory. Backend modules apply as far as they decide page or API latency. **Not in scope:** infrastructure sizing | structural debt (`refactor`) | flow and state tangles (`workflow-audit`) | correctness (`technical-review`) | unused-dependency counts (`dep-audit`, `lean-audit`).

## Workflow

1. **Problem statement.** Load `references/method.md`. Establish what is slow, for whom, on which path, against what target. If the request is "audit everything", list the main routes and screens and pick the hot ones; say which you chose.
2. **Classify the surface.** Content or marketing page (anonymous, search or ad traffic: LCP, CLS, TTFB, third parties) or application behind login (INP, long tasks, per-route bundle, DOM size, memory). A project can be both; audit them separately, since budgets differ. Stated budgets or a design system override the defaults in the references.
3. **Detect stack.** Glob manifests (`package.json`, `pyproject.toml`, `requirements.txt`, `go.mod`, `Cargo.toml`, `Gemfile`, `pom.xml`, excluding vendored dirs). Note framework, rendering mode (static, server-rendered, client-only), styling and image approach, ORM, database, host, and whether it runs long-lived or serverless. Read only the matching sections of `references/frameworks.md`. Check whether the project looks mostly generated (see `ai-code.md`), which raises the prior on those checks.
4. **Scope.** Offer: **Full** (all modules) | **Quick** (`web-delivery`, `frontend`, `ai-code`, `data-access`, `concurrency`, `caching`) | **Targeted** (user picks modules or a path). Skip if already specified. The `ai-code` checks run in every scope.
5. **Analyse.** Load the chosen modules. If the scope includes a page and the user supplied a URL, offer a Lighthouse run and a header check (`measurement.md`, `web-delivery.md` WD-11), plus the interaction probe for INP on an app or a named slow interaction; never fetch a URL you weren't given. Grep hits are leads, not findings: read the code, confirm the path is hot or the input unbounded, and check how large the data gets (seeds, migrations, limits, analytics). Cite the check ID (`WD-04`, `AI-01`) on each finding.
6. **Report** in the format below.

| Module | Covers |
|--------|--------|
| `web-delivery.md` | Fonts, third-party scripts and embeds, resource hints, CSS and render-blocking, DOM size, animation, static-asset caching, compression and redirects, rendering strategy and hydration, media (checks `WD-01`..`WD-17`) |
| `ai-code.md` | Loose generated code: effect-driven fetching and waterfalls, whole-library imports, duplicate libraries, blanket client components, derived-state effects, memoisation by reflex, unbounded lists, missing cleanup, leftovers (checks `AI-01`..`AI-22`) |
| `frontend.md` | Core Web Vitals (LCP, INP, CLS) diagnosis, bundle, images, rendering, waterfalls, bfcache, speculative loading |
| `measurement.md` | Optional Lighthouse run, Playwright/Puppeteer INP probe (`scripts/inp-probe.mjs`), field data (CrUX, RUM), CI budgets |
| `data-access.md` | N+1, indexes, over-fetching, pagination, pooling, locks, live-database checks (slow queries, bloat, replicas) |
| `compute.md` | algorithms, regex, parsing, work done per request |
| `concurrency.md` | sequential awaits, blocking calls, streaming, background work |
| `caching.md` | memoisation, HTTP and CDN caching, invalidation |
| `memory.md` | leaks, unbounded growth, large payloads in memory |
| `frameworks.md` | optional stack notes (Next.js, React, ORMs, runtimes) |

## Confidence

| Level | Meaning |
|-------|---------|
| Measured | User supplied, or you ran, a profile, trace, Lighthouse report, query plan, header check or field metric showing it |
| Evidenced | The mechanism is visible in code or config and the path is hot or the input unbounded |
| Suspected | Plausible, but depends on data volume, traffic or a build output not visible; name what to check |

Never present a Suspected finding as Evidenced. Never invent millisecond or kilobyte figures: give numbers only when measured, otherwise describe the cost by mechanism ("1 + N queries per request, N = items in the order"; "client boundary at the layout, so every page hydrates").

## Severity

By growth and frequency, not by invented time:

- **Critical**: grows superlinearly or without bound on a hot path, or can exhaust a shared resource (connections, memory, event loop, workers), or blocks first render of the main landing path (client-only content, render-blocking third party, blocked LCP resource).
- **High**: large constant cost (several extra round trips, MB of payload, blocked thread) on a frequent or user-facing path.
- **Medium**: real cost with limited frequency or blast radius.
- **Low**: list in one line, don't elaborate.

## Report format

```
# Performance Audit: [project]

Problem: [what is slow, for whom, target] | Surface: [content | app | both] | Stack: [...] | Scope: [...]
Findings: Critical X | High Y | Medium Z | Low W   (Measured a | Evidenced b | Suspected c)

## [SEVERITY] [ID] Title   (CPU | memory | I/O | lock | network) · [confidence] · moves [LCP|INP|CLS|TTFB|bundle|...]
- Location: `file:line` (+ N other places)
- Mechanism: what is expensive and why
- When it bites: the load, data size or path that makes it matter
- Fix cost to UX or behaviour: none | minimal | moderate | significant, and what
- Fix: code or approach (shared cause fixed once)
- Verify: how to measure before and after

## Quick wins (no UX or behaviour cost)
## Trade-offs (fix has a cost; worth it if ...)
## Needs measurement (Suspected findings and the check for each)
```

Group repeated patterns ("9 sequential-await sites, 3 on the checkout path"), not nine findings. Five confident findings beat fifteen guesses. Skip test files unless they reveal a production pattern, and skip code that runs once at startup or over small bounded data.

## Discipline

- **A pattern match is not a finding.** Each finding needs the Confirm step from its check, or is labelled Suspected with the missing evidence named.
- **Findings are about cost, not style.** Naming, comment density and file layout aren't performance; hand structural issues to `refactor`.
- **Prefer the smallest fix:** remove code, use a platform feature or an already-installed dependency, fix the shared cause once. Don't recommend a new library, a wrapper or memoisation without a measured or mechanism-level reason, and say what the fix costs.
- **Quantify only what you measured or counted.** Counts of sites, imports and nodes come from the repo; sizes and timings come from a tool run.
- **Respect the project's own mechanism** (image component, font loader, query library, CI budget) before proposing a generic one.

## After the report

Offer: fix Critical and High findings | set up the measurement named in "Verify" (profiler, query log, bundle analyzer, field metrics, a CI budget) | re-audit after fixes. Make no changes until the user picks.
