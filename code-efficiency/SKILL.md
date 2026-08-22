---
name: code-efficiency
description: Find opportunities to reduce codebase size through compression and consolidation. Every finding includes performance tradeoffs and a verdict — no recommendation sacrifices load time or runtime efficiency without flagging it.
when_to_use: User asks about reducing code size, eliminating duplication, consolidating similar files, merging near-identical components, "can we make this leaner", "what can we merge", "find redundant code", "reduce codebase size"
allowed-tools: Read Grep Glob Bash(find *) Bash(wc *) Bash(git log *) Bash(git diff *)
---

Goal: a smaller codebase that does the same work at the same speed. Size reduction is never a reason to add runtime overhead, break lazy loading, or hurt caching granularity. Every finding must earn its recommendation.

## Step 1: Detect the stack

Glob for `package.json`, `requirements.txt`, `pyproject.toml`, `go.mod`, `Cargo.toml` (exclude `node_modules`). Read what's found.

Note framework-specific concerns that affect consolidation safety:
- **Next.js / React**: dynamic imports, RSC vs client boundaries, bundle splitting, `"use client"` placement
- **Python**: module import cost, circular import risk
- **Go**: interface bloat from over-generalisation

## Step 2: Map the codebase

```
find . -type f | grep -v node_modules | grep -v .git | grep -v dist | grep -v __pycache__ | grep -v ".next" | grep -v venv | sort
```

Then get line counts for every source file:
```
find . -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.py" -o -name "*.go" \) | grep -v node_modules | grep -v .git | xargs wc -l | sort -rn | head -40
```

Identify:
- The largest files by line count
- Clusters of similarly-named files in the same directory (e.g. `UserCard`, `ProductCard`, `OrderCard`)
- Directories that contain many small files doing similar things

Present a short summary and ask which areas to scan, unless the user already specified scope.

## Step 3: Hunt for opportunities

Work through three categories. For each candidate, note the files involved and estimate the line delta before assigning a verdict.

### A. Near-duplicate files (consolidation)

These are the highest-value targets. Look for:

**Similar names, similar sizes, same directory**
- Grep for repeated patterns across files with matching names: `UserX.tsx / ProductX.tsx / OrderX.tsx`
- Read both files. If the structure is identical and the only difference is the entity name or a config object, they are consolidation candidates.
- Ask: could a single parameterised component/function/route handle both with a config prop or generic type?

**Parallel API / DB handlers**
- Grep for route handlers or repository functions doing the same CRUD operations on different tables
- Pattern: `createUser` / `createProduct` / `createOrder` — if the shape is the same, a generic factory handles all three

**Parallel test files**
- Test files that set up the same fixtures, run the same assertion patterns — extractable to shared helpers

**Performance check**: Before recommending consolidation of files, check whether they are dynamically imported (`import()`, `dynamic()`, `React.lazy()`). Merging dynamically-split files collapses separate chunks into one — this is a real bundle cost that must be flagged.

### B. Verbose logic (compression)

Lines that can be expressed more concisely without adding runtime cost:

**Long if/else or switch chains keyed on a string/enum → object lookup map**
- Grep: `else if|case .*:` in chains of 5+
- An object map is not just shorter — it is O(1) vs O(n) for long chains. This is a safe win.

**Manual loops doing what array methods do**
- `for` loops that accumulate into a new array → `.map()`
- `for` loops with a conditional push → `.filter()`
- `for` loops that aggregate → `.reduce()`
- These are compression wins with no runtime penalty.

**Repeated boilerplate across similar functions**
- Auth check → resource lookup → ownership check appearing in 5+ action files
- Extract to a shared wrapper. Check for performance: if the wrapper adds an async layer or extra await, note it.

**Defensive null checks on values that cannot be null**
- Null checks on values that are guaranteed by types or control flow above them
- These are dead lines. Removing them has no tradeoff.

**Wrapper functions that add a layer and call one thing**
- A function whose entire body is `return otherFunction(arg)`
- These add indirection with no value. Safe to eliminate if the callers can use the underlying function directly.

**Verbose conditionals that are just boolean returns**
- `if (x) { return true } else { return false }` → `return x`

### C. Redundant abstractions

**Utility files with one function used in one place**
- `find . -name "utils.ts" -o -name "helpers.ts"` → read them, grep for each export's usage count
- A utility used exactly once belongs inline at the call site

**Re-export files that add a layer without changing the interface**
- `export { foo } from './foo'` chains that exist only to shorten import paths
- These add module graph depth. Evaluate whether the import path convenience justifies it.

**Types or schemas defined twice**
- Grep for type names that appear in multiple definition files
- One definition, referenced everywhere. No tradeoff.

## Step 4: Assess performance impact for each finding

Before writing up a finding, run through this checklist:

1. **Bundle splitting**: Are any of the candidate files lazy-loaded or code-split? Merging them collapses the chunk.
2. **Runtime dynamism cost**: Does the consolidation add a runtime lookup, conditional branch, or function call on a hot path that wasn't there before?
3. **Caching granularity**: In server contexts — does merging route handlers or API functions reduce the ability to cache responses independently?
4. **Tree-shaking**: Does consolidating exports into one file prevent unused exports from being excluded by the bundler?
5. **Type safety**: Does making something generic lose useful type narrowing that catches bugs at compile time?

If any of these apply, the finding is **Conditional**, not **Safe**.

## Step 5: Report

Open with the headline numbers:

```
Total source lines scanned: X
Potential reduction: ~Y lines across Z files (estimated)
Safe wins: N  |  Conditional: N  |  Avoid: N
```

Then group findings by priority:

```
**[PRIORITY] Title**
- Location: `path/to/file.ext` (and `path/to/other.ext`)
- Opportunity: What to change. Estimated lines saved: ~N
- Pros: What you gain (line reduction, single source of truth, reduced maintenance surface)
- Cons / Risks: What you might lose or need to verify (bundle chunk, runtime overhead, type narrowing, caching)
- Verdict: Safe | Conditional — [specific condition to verify before proceeding] | Avoid — [reason]
```

**Priority:**
- **High** — saves 50+ lines or eliminates a whole file, verdict is Safe or Conditional with a clear check
- **Medium** — saves 10–50 lines, limited blast radius
- **Low** — saves <10 lines, naming or minor cleanup

Five confident findings beat fifteen guesses. If the tradeoff analysis is unclear, mark it Conditional and say what needs verifying — don't guess the verdict.

## Step 6: Ask for approval

End with: "Which of these do you want to tackle?" Flag the Safe / High findings by name as the natural starting point. Make no changes until the user responds.

If the user picks a Conditional finding, run the specific performance check (bundle analysis, grep for dynamic imports, etc.) before starting the change.
