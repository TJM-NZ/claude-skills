---
name: code-efficiency
description: Deep architectural efficiency analysis — finds systemic patterns, unnecessary layers, data flow waste, and high-leverage abstractions across the whole codebase. Every finding reports scale (how many files affected) and a performance verdict.
when_to_use: User asks about reducing code size, finding inefficiencies, "making the codebase leaner", "smarter ways of working", "find redundant code", "better code structure", or wants an architectural efficiency review
allowed-tools: Read Grep Glob Bash(find *) Bash(wc *) Bash(git log *) Bash(git diff *) Bash(grep *)
---

Goal: find where the codebase is doing more work than necessary — in architecture, data flow, and patterns — and eliminate it without adding runtime cost. Surface-level findings (two similar files, verbose syntax) are low-value. High-value findings explain *how many places* a pattern repeats and what a single abstraction replaces.

**Minimum bar for a finding:** saves 50+ lines, eliminates an architectural layer, or replaces a pattern in 10+ files.

---

## Step 1: Detect the stack

Glob for `package.json`, `requirements.txt`, `pyproject.toml`, `go.mod`, `Cargo.toml` (exclude `node_modules`). Read what's found.

Identify:
- Framework (Next.js? Remix? FastAPI? Express?)
- ORM / query library (Prisma? Drizzle? SQLAlchemy?)
- Validation library (Zod? Pydantic? Yup?)
- Auth approach (next-auth? custom JWT? middleware?)

These determine which patterns to hunt for later.

---

## Step 2: Understand the architecture

Do not skip this step. You cannot find structural inefficiencies without understanding the structure.

**Read the file tree:**
```
find . -type f | grep -v node_modules | grep -v .git | grep -v dist | grep -v __pycache__ | grep -v ".next" | sort
```

**Read key anchor files — not skim, read:**
- Main routing config (`app/`, `pages/`, `src/routes/`, `router.ts`)
- 2–3 representative files from each major section (API routes, components, services, models)
- The primary types / schema file
- Middleware (if any)

**Map the data flow** — write it out explicitly:
`DB → [query layer] → [service layer] → [API route] → [client fetch] → [component]`

Count how many distinct layers sit between data source and UI.

**Map the domain** — list the main entities. These names drive the systemic scan in Step 3.

Summarise the architecture in 4–5 bullet points and ask which areas to focus on, unless the user already specified scope.

---

## Step 3: Systemic pattern scan

You're not looking for pairs. You're looking for patterns that appear 10+ times.

### Cross-cutting concerns as inline boilerplate

Grep for patterns that should be in middleware or a shared wrapper but are copied into individual handlers:

```bash
# Auth checks in route bodies
grep -r "getServerSession\|verifyToken\|checkAuth\|requireAuth" --include="*.ts" -l | wc -l

# Manual try/catch in every handler
grep -rl "try {" --include="*.ts" | wc -l

# Error serialisation inline
grep -r "status(4[0-9][0-9])\|status(5[0-9][0-9])" --include="*.ts" -l | wc -l
```

For each pattern found in 5+ files: read 3 examples. Are they doing the same thing? Could middleware or a shared wrapper handle it once?

**High-value targets:**
- Auth + resource lookup + ownership check copied into every route handler
- Error shape serialised differently per route
- Validation boilerplate before every handler body
- Logging setup repeated in every module

### Schema / type proliferation

In typed stacks, the same shape is often defined at multiple layers:

```bash
grep -r "type.*Entity\|interface.*Entity\|z\.object" --include="*.ts" -l | head -20
```

Substitute each main entity name from Step 2. Count how many files define the same shape. A Prisma model → Zod schema → TypeScript type → API response type chain defines the same shape 4 times. Each layer that *derives* instead of *redefines* (`z.infer<>`, `typeof`, Prisma generated types) eliminates redundant definitions.

### Parallel CRUD across domain entities

For each entity identified in Step 2:
```bash
grep -rn "create|update|delete|find" src/services/ --include="*.ts" -l
```

Read one service per entity. If the CRUD structure is identical and the only difference is the table name / entity type, a generic service factory replaces all of them.

### Framework features not being used

Check which framework capabilities exist that the codebase is manually reimplementing:

**Next.js:**
```bash
# Client-side fetching where RSC data fetching would suffice
grep -rl "useEffect.*fetch\|useEffect.*axios" --include="*.tsx" | wc -l

# Raw img tags instead of next/image
grep -rn "<img " --include="*.tsx" | grep -v "next/image" | wc -l

# Manual API routes for mutations that Server Actions would replace
grep -rl "export async function POST" app/api/ --include="*.ts" | wc -l
```

**Prisma / ORM:**
```bash
# Missing select (fetches all columns)
grep -rn "findMany()\|findFirst()" --include="*.ts" | grep -v "select:" | wc -l
```

For each framework feature not being used, count how many manual implementations exist. Each is a High finding if the count is 10+.

---

## Step 4: Data layer analysis

Large codebases hide expensive waste here.

### Waterfall queries (sequential awaits)

```bash
grep -A1 "await " --include="*.ts" -r | grep -B1 "await " | grep "await " | head -30
```

Look for sequential `await` calls in the same function body where the second doesn't depend on the first. These become `Promise.all([...])` — the most reliable performance win available.

### Over-fetching

```bash
# Prisma calls without select
grep -rn "\.findMany\|\.findFirst\|\.findUnique" --include="*.ts" | grep -v "select:" | wc -l

# SQL without column specification
grep -rn "SELECT \*" --include="*.ts" --include="*.sql" | wc -l
```

Read 3 examples. What does the consumer actually use from the result? If it's 3–5 fields from a 20-column row, every call is wasting bandwidth and memory.

### Transformation chains

Pick one main entity and trace it end-to-end: DB result → service → API response → client state → component prop. Count the transformation steps. Look for mappings that undo or repeat what a previous step just did.

### N+1 patterns

```bash
grep -rn "for.*{" --include="*.ts" -A5 | grep "await " | head -20
grep -rn "\.map.*async\|\.forEach.*async" --include="*.ts" | head -20
```

A loop containing a query is an N+1. Each is a candidate for batch loading or a joined query with `include:`.

---

## Step 5: Layer efficiency

### Pass-through layers

Read each service / repository / adapter file. A method that does nothing except call the layer below with the same arguments is a pass-through:

```ts
async getUser(id: string) {
  return this.repo.getUser(id)  // no transformation, validation, or logic
}
```

Pass-throughs add import surface, indirection, and test burden. If an entire service file is pass-throughs, the layer can be eliminated — callers use the layer below directly.

### Module boundary problems

If similar logic exists in multiple places because the module boundary prevents sharing:
```bash
# Same utility defined in multiple modules
grep -rn "export function formatDate\|export function parseDate" --include="*.ts" | head -10
grep -rn "export function formatCurrency\|export function formatPrice" --include="*.ts" | head -10
```

Duplicated utilities are a symptom of boundaries that are drawn wrong.

---

## Step 6: Traditional compression (scale-filtered)

Only report these if the pattern appears in **5+ files**. Single-instance verbose code is not worth the noise in a large codebase.

- **Long if/else / switch chains** (5+ branches) keyed on a string → object map (also O(1) vs O(n))
- **Manual loops** doing what `.map`, `.filter`, `.reduce` do
- **Near-duplicate files** — only if structure is identical except entity name, appearing 3+ times

For any consolidation candidate: check dynamic imports first. Merging lazy-loaded files collapses separate chunks — this is a real bundle cost, always flag it.

---

## Step 7: Performance check before every finding

Before writing up any finding, run through:

1. **Bundle splitting** — are candidate files lazy-loaded? Merging collapses the chunk.
2. **Hot path cost** — does the abstraction add a function call, conditional, or async boundary on a path that runs on every request/render?
3. **Caching granularity** — does merging route handlers remove independent cacheability?
4. **Tree-shaking** — does consolidating exports into one barrel prevent dead-code elimination?
5. **Type safety** — does making something generic lose narrowing that catches bugs at compile time?

If any apply: **Conditional** verdict with the specific check named, not Safe.

---

## Step 8: Report

Scale is everything. Lead each finding with how many files are affected.

```
Total source lines scanned: X
Architecture layers: N
Findings: N systemic | N data layer | N layer efficiency | N compression
```

Each finding:

```
**[PRIORITY] Title**
- Scale: affects N files / ~N lines across the codebase
- Location: representative example at `path/to/file.ext:line`
- Pattern: what the codebase is doing now
- Opportunity: what replaces it and how
- Performance verdict: Safe | Conditional — [what to verify] | Avoid — [reason]
```

**Priority:**
- **High** — pattern in 10+ files, eliminates an architectural layer, or fixes a data access inefficiency
- **Medium** — pattern in 5–9 files, or saves 100+ lines in one place
- **Low** — isolated savings <50 lines (list only; don't elaborate)

Five high-confidence findings beat twenty guesses. If a finding needs verification before it can be prioritised, say so and name the verification step.

---

## Step 9: Ask for approval

End with: "Which of these do you want to tackle?" Name the High findings as the natural starting point. Make no changes until the user responds.

If the user picks a Conditional finding, run the specific check (grep for dynamic imports, trace the data access path, count bundle impact) before starting the change.
