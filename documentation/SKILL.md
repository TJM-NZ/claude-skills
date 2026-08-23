---
name: documentation
description: Documentation quality audit and writing — README completeness, inline comment quality, API reference docs. Finds gaps in existing docs or writes missing documentation.
when_to_use: User mentions "documentation", "readme", "write docs", "document this", "missing docs", "api docs", "doc quality", "inline comments", "openapi", "swagger docs", "env var docs", "document the API"
allowed-tools: Read Glob Grep Bash Write
---

Dual mode: **audit** existing documentation for gaps and quality issues, or **write** missing documentation. In write mode, present what will be written for approval before touching files.

**Related:** `api-design` for API structure decisions before documenting | `technical-review` for code quality issues including bad comments.

---

## Step 1: Detect stack and find doc tooling

```bash
# README presence and size
find . -maxdepth 2 -iname "readme*" | grep -v node_modules | grep -v .git
wc -l README.md 2>/dev/null || echo "no README.md found"

# Existing documentation structure
find . -maxdepth 3 -type d -name "docs" -o -name ".docs" -o -name "documentation" | grep -v node_modules | grep -v .git
find . -maxdepth 2 -name "openapi.*" -o -name "swagger.*" | grep -v node_modules | grep -v .git

# Project type markers
ls package.json pyproject.toml Cargo.toml go.mod 2>/dev/null
cat package.json 2>/dev/null | grep -E '"name"|"description"|"main"|"scripts"' | head -10

# Route count (for API docs gap estimation)
grep -rn "router\.\|app\.get\|app\.post\|app\.put\|app\.patch\|app\.delete\|@Get\|@Post\|@Put\|@Patch\|@Delete" --include="*.ts" --include="*.py" 2>/dev/null | grep -v "test\|spec" | wc -l

# JSDoc/docstring presence
grep -rn "/\*\*\|\"\"\"" --include="*.ts" --include="*.py" 2>/dev/null | wc -l
```

## Step 2: Determine scope

Ask in one message:

**What should I focus on?**

- **A) Full audit** — README quality, inline docs, API reference, environment variable docs
- **B) README only** — Is this project's README complete and accurate?
- **C) Inline docs** — Are the right things commented? What's missing, what's noise?
- **D) API documentation** — OpenAPI spec quality, endpoint coverage, auth/error docs
- **E) Write mode** — Generate specific documentation (README / JSDoc / OpenAPI spec)
- **F) Custom** — describe scope

---

## Step 3: Load reference files

```
documentation/references/docs-readme.md      — README completeness and quality
documentation/references/docs-inline.md      — Inline comments and JSDoc/docstrings
documentation/references/docs-api.md         — API reference docs and OpenAPI
```

Load all three for a full audit. For scoped runs, load only the relevant reference(s):
- README only → `docs-readme.md`
- Inline docs → `docs-inline.md`
- API docs → `docs-api.md`
- Write mode → load the reference for the doc type being written

---

## Step 4: Execute

### Audit mode

Run the grep patterns from each loaded reference. For each area audited:

1. **README** — check presence, completeness (6 required sections), quality (accuracy, env vars, examples)
2. **Inline docs** — find undocumented public APIs, magic values without explanation, TODOs without context, `as any` / `# type: ignore` hiding complexity
3. **API docs** — check OpenAPI spec exists and is current, count undocumented routes, verify auth and error docs

For each finding:
- State the gap clearly — what's missing or wrong
- Explain the impact — who is blocked by this and how long it costs them
- Recommend the fix — specific, not generic ("add a `DATABASE_URL` entry to `.env.example`" not "document env vars")

Group findings by severity:

**Critical** — blocks a new developer from running the project at all (no README, no setup instructions, no env var docs)
**High** — forces a developer to read source code to answer a routine question (no API docs, no auth documentation, undocumented required config)
**Medium** — slows down maintainers and contributors (orphaned TODOs, missing JSDoc on public library functions, no error documentation)
**Low** — quality and future-proofing issues (marketing copy in README, comments that restate the code, no rate limit docs)

### Write mode

Before writing any file:

1. Outline the documentation structure and ask for approval
2. Present draft content for significant files (README, OpenAPI spec) before writing
3. For JSDoc / docstrings: show a summary of what will be added and ask for confirmation

Write files only after approval. Do not add documentation that restates the code — only document the non-obvious.

If writing a README from scratch, read the key project files first:
```bash
cat package.json pyproject.toml 2>/dev/null
find . -maxdepth 2 -name "*.env.example" -o -name "docker-compose.yml" | grep -v node_modules | head -5
ls src/ app/ lib/ 2>/dev/null | head -20
```

---

## Step 5: Report

For **audit mode** — a prioritized list of documentation gaps, grouped by severity, each with a specific recommendation.

For **write mode** — confirmation of what was written, with a summary of the key decisions made (what was documented and what was intentionally left out).

End with: what a new developer would still have to discover by reading source code after these docs exist. If the answer is "nothing routine" — the documentation is complete.
