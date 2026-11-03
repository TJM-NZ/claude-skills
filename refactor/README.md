# Refactor

Finds structural debt worth fixing and turns it into small, safe steps. Refactoring here means changing structure without changing behaviour.

## What it covers

| Module | Looks at |
|--------|----------|
| `smells.md` | Oversized modules, coupling smells, naming, dead code, types, inconsistent patterns, AI-generated code tells |
| `duplication.md` | Repeated boilerplate in handlers, the same shape defined at several layers, parallel CRUD, near-duplicate files, hand-rolled framework features |
| `structure.md` | Pass-through layers, module boundaries, dependency direction, cycles, barrel files, config and flags |

## How it works

1. **Goal:** why now? Prioritises the area you are about to change.
2. **Map:** sections, file counts and the layer chain from data to UI.
3. **Hotspots:** large files that change often, from `git log` churn. Debt costs most there.
4. **Scan** the chosen modules.
5. **Safety net:** each candidate is marked Covered, Partial or None for test coverage. With None, the first step is characterisation tests.
6. **Report** with scale, steps, a cost check and a suggested order.

## What counts as a finding

Reported when it appears in 3+ places (rule of three), removes a layer, sits in a hotspot, blocks the upcoming change, or saves roughly 50+ lines. Single spots go in a short Low list.

## Cost check

Every recommendation gets Safe, Conditional or Avoid after checking: wrong abstraction, hot-path cost, bundle splitting and caching, type safety, public API changes.

## Related

`technical-review` (bugs, merge-readiness) | `perf-check` (speed, N+1) | `testing` (safety net) | `dep-audit` | `de-slop`
