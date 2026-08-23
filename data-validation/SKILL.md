---
name: data-validation
description: Data validation audit — finds missing validation at system boundaries, schema proliferation, business rule gaps, integrity issues, and domain-specific concerns (finance, AI/ML). Loads modular sub-references per scope.
when_to_use: User mentions "data validation", "validate data", "data quality", "input validation", "schema validation", "data integrity", "validate input", "check data quality"
allowed-tools: Read Grep Glob Bash(git rev-parse *) Bash(git status *)
---

Find where the system accepts data it shouldn't, trusts data it can't, or fails silently when data is wrong.

## Step 1: Detect stack and domain

Glob for `package.json`, `requirements.txt`, `pyproject.toml`, `go.mod` (exclude `node_modules`). Read what's found.

Identify:
- Validation library in use: Zod, Pydantic, Joi, Yup, go-validator, or none
- Domain signals: finance keywords (`payment`, `invoice`, `amount`, `ledger`), AI keywords (`model`, `inference`, `predict`, `train`, `feature`)
- Input sources: REST API, forms, file uploads, queues, CLI

Domain shapes which sub-references to prioritise.

## Step 2: Discover sub-references

Glob `validation-*.md` in `${CLAUDE_SKILL_DIR}/references/`. Read the first heading of each to extract its title. Build a numbered list.

Available references:
1. **Input** — type/format/sanitization at system entry points
2. **Schema** — schema-first design, library patterns, anti-proliferation
3. **Business Rules** — cross-field constraints, state machines, domain limits
4. **Integrity** — referential integrity, transactions, idempotency, race conditions
5. **Finance** — monetary precision, compliance, audit trails, duplicate detection
6. **AI/ML** — feature ranges, missing values, label validation, drift monitoring

## Step 3: Determine scope

User-specified → proceed. Else offer:

1. **Full audit** — all references
2. **Quick scan** — input + schema + business-rules (universal, all apps)
3. **Finance audit** — input + schema + business-rules + finance
4. **AI/ML audit** — input + schema + ai
5. **Custom** — user picks from the numbered list

## Step 4: Load references

Read chosen `validation-*.md` files from `${CLAUDE_SKILL_DIR}/references/`. Follow each file's grep patterns and checks to audit the codebase.

## Step 5: Execute

Per reference:
1. Run the grep patterns from the reference
2. Read matching files to confirm real issues (not false positives)
3. Check error handling — does invalid data produce a clear error or silently default?
4. Verify fail-fast: is invalid data rejected before processing, or discovered downstream?
5. Group identical patterns ("4 routes with no input schema" not 4 separate findings)

## Step 6: Report

```
Data Validation Audit | Domain: [Finance/AI/General] | Scope: [references run]
Findings: Critical X | High Y | Medium Z | Low W
```

Each finding:

```
**[SEVERITY] Title**
- Type: [input/schema/business-rule/integrity/finance/ai]
- Location: `file:line`
- Risk: [data corruption / security / compliance / model failure / user error]
- Current: [code or description of the gap]
- Missing: [what validation is absent]
- Fix: [implementation approach]
```

Group by severity (Critical first), then by validation type.

## Severity

- **Critical** — missing validation that causes data corruption, security breach, compliance violation, or financial error
- **High** — insufficient validation causing data quality issues, model failures, or repeated user errors
- **Medium** — weak validation reducing reliability or user experience
- **Low** — edge case handling, error message quality

## Step 7: Offer next steps

Fix Critical/High? | Add validation library? | Create shared validation utilities? | Add tests for edge cases?

## Principles

1. Validate at system boundaries — API input, file upload, queue consumer, CLI args
2. Fail fast — reject invalid data immediately with a clear error
3. Be specific — "Email must contain @ and domain" not "Invalid input"
4. Trust the type system inside — don't re-validate data the type system guarantees
5. Log validation failures — monitoring and debugging depend on it

## Skip

- Re-validating inside functions that only receive already-validated data
- Validation that exactly duplicates a DB constraint with no better error message
- Dead code paths that can never receive user input
