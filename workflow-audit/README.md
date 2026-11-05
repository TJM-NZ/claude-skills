# Workflow Audit

Journey-first audit of how people and data get from start to finish. Maps the product's key journeys, walks each through navigation, state and backend processes (including back, refresh, expiry, double submit and abandon-and-return), and reports dead ends, lost state, redundant or contradictory paths, split sources of truth and processes that can end half-done.

## Modules

| Module | Covers |
|--------|--------|
| `method.md` | Picking and mapping journeys, unhappy-path checklist, evidence rules, handing off |
| `navigation.md` | Routes, guards and redirect loops, return-to and deep links, back and history, dead ends, redundant entry points, step counts |
| `state-data.md` | Sources of truth, server vs client state, invalidation, staleness, concurrent edits, forms and drafts, session as state |
| `backend-workflows.md` | State machines, half-done states, duplicates and ordering, webhooks, expiry, long-running work visibility, operator steps |
| `frameworks.md` | Optional notes: SPAs, file-routed/SSR frameworks, server-rendered apps, mobile, queues, workflow engines |

## How it works

1. Establishes 3-7 key journeys (inferred from routes, README and tests if not given) and states them for correction.
2. Detects stack and surface (SPA, SSR, mobile, API with workers).
3. Builds a **journey map**: user-visible steps against route, state, data call and backend process.
4. Walks each journey including the unhappy paths, confirming each suspicion in code.
5. Reports findings tagged `DEAD-END`, `LOST-STATE`, `LOOP`, `REDUNDANT`, `STALE`, `SPLIT-TRUTH`, `HALF-DONE` or `HIDDEN`, with severity, confidence, a fix and a way to verify.

## Principles

- **Start from what people are trying to do,** then follow it into the code.
- **Unhappy paths are the audit.** Back, refresh, expiry, double submit and abandon-and-return find most defects.
- **Smallest change that repairs the journey.** Removing a step is flagged as a product decision.
- **Say what works.** Clean journeys get a pass; no findings are invented.
- **Hand off, don't absorb:** performance to `perf-check`, structure and dead code to `refactor`, bugs to `technical-review`, design to `design`, keyboard and focus to `accessibility`, failure mechanics to `resilience`.

## Related

`perf-check` | `refactor` | `technical-review` | `data-validation` | `resilience` | `accessibility` | `testing`
