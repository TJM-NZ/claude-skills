# Code Efficiency

Scans a codebase for opportunities to reduce its size — fewer lines, fewer files — without sacrificing runtime performance or load times. Every finding comes with a pros/cons breakdown and a verdict.

## What It Does

Finds two classes of opportunity:

**Consolidation** — near-duplicate files that can be merged into one dynamic/parameterised version:
- Components that differ only by the entity they render (`UserCard`, `ProductCard` → one `EntityCard`)
- API/DB handlers doing the same CRUD shape on different tables
- Parallel test files with identical fixture/assertion structure

**Compression** — verbose logic that can be expressed in fewer lines:
- Long if/else or switch chains → object lookup maps (also faster)
- Manual loops doing what `.map`, `.filter`, `.reduce` do natively
- Repeated boilerplate across similar functions → shared wrapper
- Defensive null checks on values that cannot be null
- Wrapper functions that add a layer and call one thing underneath

## Key Principle

Size reduction is never worth a performance cost. Before recommending consolidation, the skill checks:
- Are these files lazy-loaded / code-split? (merging collapses chunks)
- Does the consolidation add runtime overhead on a hot path?
- Does it reduce caching granularity (server routes)?
- Does it break tree-shaking?

Findings that carry risk are marked **Conditional** with a specific check to run before proceeding.

## Output Format

Opens with headline numbers:
```
Total source lines scanned: X
Potential reduction: ~Y lines across Z files
Safe wins: N  |  Conditional: N  |  Avoid: N
```

Each finding:
```
**[PRIORITY] Title**
- Location: file(s) and line ranges
- Opportunity: what to change, estimated lines saved
- Pros: what you gain
- Cons / Risks: what you might lose
- Verdict: Safe | Conditional — [what to verify] | Avoid — [reason]
```

## When to Use

- After rapid prototyping / AI-assisted development (code sprawl)
- When similar features have been added independently by different contributors
- Before a major refactor — reduce the surface area first
- When the codebase feels larger than the product it delivers

## Usage

```
/code-efficiency
```

Optionally scope to a directory or feature area.
