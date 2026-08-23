# Code Efficiency

Deep architectural efficiency analysis — finds systemic patterns, unnecessary layers, data flow waste, and high-leverage abstractions. Every finding reports scale (how many files affected) and a performance verdict.

## What It Does

Works through four levels of analysis, from architectural down to line-level:

**Systemic patterns** — things repeated 10+ times that a single abstraction replaces:
- Cross-cutting concerns (auth, error handling, validation, logging) copied as inline boilerplate instead of living in middleware
- Schema / type proliferation — the same shape defined at every layer (DB model → Zod schema → TypeScript type → API response type)
- Parallel CRUD implementations across domain entities that a generic service factory would replace
- Framework features not being used while the codebase manually reimplements them

**Data layer** — where large codebases hide expensive waste:
- Sequential `await` calls that could be `Promise.all` (waterfall queries)
- Missing `select:` causing over-fetching on every query
- N+1 patterns — loops containing queries
- Unnecessary transformation chains as data moves through layers

**Layer efficiency** — structural overhead:
- Pass-through services that call the layer below with the same arguments and no logic
- Module boundaries drawn wrong, forcing the same utility to be defined in multiple places

**Compression** (scale-filtered) — traditional size wins, but only when the pattern appears 5+ times:
- Long if/else chains → object maps (also O(1) vs O(n))
- Manual loops doing what `.map`, `.filter`, `.reduce` do
- Near-identical files differing only by entity name

## Key Principle

Surface-level findings (two similar files, one verbose function) are noise in a large codebase. Every finding must state how many files are affected. The minimum bar is 50+ lines saved, an architectural layer eliminated, or a pattern appearing in 10+ files.

Size reduction is never worth a performance cost. Before recommending consolidation, the skill checks:
- Are these files lazy-loaded / code-split? (merging collapses chunks)
- Does the abstraction add runtime overhead on a hot path?
- Does it reduce caching granularity?
- Does it break tree-shaking?

## Output Format

```
Total source lines scanned: X
Architecture layers: N
Findings: N systemic | N data layer | N layer efficiency | N compression
```

Each finding:
```
**[PRIORITY] Title**
- Scale: affects N files / ~N lines across the codebase
- Location: representative example at path/to/file.ext:line
- Pattern: what the codebase is doing now
- Opportunity: what replaces it and how
- Performance verdict: Safe | Conditional — [what to verify] | Avoid — [reason]
```

## When to Use

- Large codebases where surface-level lint-style checks aren't surfacing real wins
- After rapid prototyping or AI-assisted development (structural sprawl)
- When the codebase feels larger than the product it delivers
- Before a major refactor — reduce the architectural surface area first

## Usage

```
/code-efficiency
```

Optionally scope to a directory or feature area.
