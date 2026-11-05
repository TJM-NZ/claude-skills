# Boundaries: Parsing and Constraints at Entry Points

Every value that crosses into the system should be parsed into a typed, constrained value, or rejected with a specific error, before it touches storage or logic.

## Search patterns

```bash
# Raw request data used directly
grep -rnE "req\.(body|query|params|headers|cookies)\b|request\.(json|form|args|data|GET|POST)|ctx\.(request|params|query)|c\.(Query|Param|PostForm|BindJSON)|@(Body|Query|Param)\(" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.java" --include="*.rb" . | grep -vE "test|spec|node_modules" | head -40
# Parsing without a schema
grep -rnE "JSON\.parse\(|json\.loads\(|json\.Unmarshal|yaml\.(load|safe_load)|csv\.(reader|DictReader)|parse(Int|Float)\(|Number\(|int\(|float\(" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" . | grep -vE "test|spec|node_modules" | head -40
# Validation present (to compare)
grep -rniE "zod|valibot|yup|joi|ajv|superstruct|class-validator|pydantic|marshmallow|cerberus|voluptuous|validator\.|jsonschema|bean.?validation|@Valid\b" package.json pyproject.toml requirements*.txt go.mod pom.xml 2>/dev/null | head
# Type escape hatches at boundaries
grep -rnE "as (unknown as )?[A-Z][A-Za-z]+(\[\])?\b|: any\b|<any>|cast\(|# type: ignore" --include="*.ts" --include="*.py" . | grep -E "req|body|response|data|json|payload" | head -20
# Third-party responses used directly
grep -rnE "await (fetch|axios|got|requests|httpx)[^;]*\)\s*(\.json\(\))?|response\.(data|json)\b|res\.data\b" --include="*.ts" --include="*.js" --include="*.py" . | head -20
# Imports / uploads
grep -rniE "csv|xlsx|upload|multipart|formidable|multer|multipart/form-data|read_csv|ingest|bulk.?import" --include="*.ts" --include="*.js" --include="*.py" --include="*.go" . | grep -v node_modules | head -20
```

## Checks

### Parse into a type at the boundary
Each entry point converts raw input into a typed value using a schema or parser, and handlers work only with the result. Look for handlers that read `req.body.x` directly, cast with `as Type`, or pass the whole body to the database or an ORM `create`/`update` (also a mass-assignment risk, `security-audit`). A cast is not validation: it tells the compiler to stop checking.

### Types and coercion
- Path, query, header and form values arrive as strings; confirm explicit parsing, and that failed parses are errors, not `NaN`, `0` or `null`.
- Beware coercion that turns missing input into a valid-looking value (empty string to `0`, `null` to `0`, `"false"` to `true`).
- Reject `NaN`, `Infinity` and out-of-range numbers; integers in JSON beyond the safe integer range lose precision in JavaScript (use strings or big integers for large IDs and money).
- Distinguish **absent**, **null** and **empty**: decide per field and enforce consistently, including for PATCH (absent means unchanged, null may mean clear).
- Unknown fields: decide whether to reject, ignore or preserve, and confirm which the library does by default.

### Constraints on every field
- **Strings:** maximum length (always), minimum where meaningful, allowed characters or format, trimmed and normalised where appropriate.
- **Numbers:** minimum, maximum, integer vs decimal, step.
- **Enums and identifiers:** an allowlist, or a type check plus existence check (does the referenced record exist and does the caller have access?).
- **Collections:** maximum item count, uniqueness where required, depth limits for nested input.
- **Bodies:** maximum request size at the server or proxy, not only per-field.
- **Dates and times:** parsed to a real date type, validated range (not 1900 or 2999 unless meant), timezone stated (below).

### Formats: use a parser, not a clever regex
- **Email:** check for a reasonable shape and confirm ownership by sending mail; strict RFC regexes reject real addresses and don't prove deliverability.
- **URL:** parse with a URL parser; allowlist schemes (`https`, not `javascript:`); for server-side fetching see SSRF in `security-audit`.
- **UUID:** use the library's validator; a regex for v4 only rejects other valid versions.
- **Phone:** normalise to E.164 with a phone library; don't hand-roll country rules.
- **Postal codes, national IDs, tax numbers:** validate per country with a maintained library, and don't reject real values because of local format assumptions.
- **Names and addresses:** be permissive. Don't require a last name, restrict to ASCII, or cap length at an unrealistic value.

### Time, units and text (frequent silent corruption)
- **Time zones:** store instants in UTC (or with offset); store the user's zone separately when local time matters. Naive datetimes crossing systems are a defect. Date-only values (birthdays, due dates) are not instants and must not shift with the zone.
- **Units and currency:** a bare number has no unit. Field names or types carry it (`weight_kg`, `amount_minor` + `currency`), and conversions are explicit.
- **Text:** normalise Unicode (NFC) before comparing or enforcing uniqueness; decide case-sensitivity (emails, usernames); watch for invisible and look-alike characters in identifiers; confirm database collation and encoding (UTF-8 end to end); limits count characters or bytes consistently.
- **Locale:** decimal commas and thousands separators in imported numbers (`1.234,56`); parse with the locale stated, not the server default.

### File and CSV imports
- Detect and state the encoding and delimiter; handle a byte-order mark; don't guess silently.
- Validate the **header** (required columns, no unexpected renames) before processing rows.
- Validate **each row** with the same rules as the API, and report every error with row and column, not just the first. Decide: reject all, or accept valid rows and return a rejects file. Never silently skip.
- Make imports **idempotent** (re-uploading the same file doesn't duplicate) and atomic or resumable.
- Limit size and row count; stream large files instead of loading them whole.
- Spreadsheet formulas in exported cells (CSV injection) are a security point; flag for `security-audit`.
- Record provenance (source, import ID, timestamp) so bad batches can be found and reversed.

### Third-party and internal service responses
Treat them as untrusted, evolving input:
- Parse against a schema; unknown extra fields tolerated, missing required fields an error with context.
- New enum values, nulls and renamed fields shouldn't crash or silently default (a new status mapped to the first case).
- Pagination terminates; arrays are bounded; sizes limited.
- When parsing fails, log which field and which provider (no payloads that hold personal data), so contract drift is visible.
- Don't forward an upstream error body to users.

### Model and LLM output
Anything a model returns is untrusted text. When code needs structure, request a schema (structured output or tool call) and **validate the result**; handle refusals, truncation and wrong types with a bounded retry or a clean failure. Validate values (ranges, enums, ids that exist) and never use model output as a query, command, path or URL without the controls in `security-audit/ai-apps.md`.

### Errors the caller can act on
Return all field errors together where practical, each with field, rule and expectation: `end_date: must be after start_date`. Use the project's error contract (`api-design`). Don't leak internal names, queries or stack traces. Count and log failures by field and rule.

## Anti-patterns

- Client-side validation as the only validation
- `as Type` / `any` on request or response data
- `parseInt(x)` with no check for `NaN`, or `Number("")` becoming `0`
- Catching a parse error and continuing with a default
- Unbounded strings, arrays and request bodies
- Naive datetimes; money or measurements as bare numbers
- First bad row aborts the import with no row number, or bad rows silently skipped
- Trusting a partner's API response because it is "our integration"
- Rejecting valid names, addresses or emails because of a strict regex
