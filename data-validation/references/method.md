# Method: Entry Points, Layers, Failure Behaviour

## Where data enters

Validation is a property of each entry point, not of the codebase. Build the map from this checklist; the commonly missed ones are at the end.

| Entry | Questions |
|-------|-----------|
| HTTP requests (body, query, path, headers, cookies) | Parsed against a schema before use? Types coerced deliberately? |
| Forms and UI | Client checks are UX only; is the same rule enforced server-side? |
| File and CSV/spreadsheet imports | Row-level errors reported, or first bad row aborts / silently skipped? Encoding, delimiters, header drift, huge files? |
| Webhooks and callbacks | Signature checked (`security-audit`), payload parsed against a schema, event versions handled, duplicates tolerated? |
| Queue and stream consumers | Message schema, versioning, poison messages, duplicates, out-of-order delivery? |
| CLI arguments and environment/config | Validated at startup with a clear failure? |
| Scheduled ingests and ETL | Row counts, null rates and ranges checked after load? What happens to rejected rows? |
| **Third-party API responses** | Treated as untrusted input? A field renamed, null, or a new enum value: crash, silent default, or clean error? |
| **Model and LLM output** | Parsed against a schema (not regex over prose), with retry/repair or rejection? |
| **Data from other internal services and the database itself** | Old rows predating a constraint? Writers that bypass the app (scripts, admin tools, migrations)? |

## Validation layers

Each layer has a different job; the same rule often belongs in more than one.

| Layer | Job | Cannot be relied on for |
|-------|-----|------------------------|
| Client/UI | Fast feedback | Anything: it can be bypassed |
| Boundary parser | Structure, types, formats, size limits; produce a typed value | Business meaning |
| Service/domain | Business rules, cross-field and state rules, limits, authorisation | Concurrency (races) |
| Database | Types, NOT NULL, UNIQUE, CHECK, foreign keys, exclusion constraints | Rich messages, cross-system rules |

Rule of thumb: **parse at the boundary into a typed value, then trust the type inside**. Re-validating deep inside code that only receives parsed values is noise; the absence of boundary parsing is the finding. Rules about *shape* of data (NOT NULL, unique, range, referential) should also live in the database, because it is the only layer every writer must pass through.

Allowlist, don't denylist: define what is valid (type, format, range, length, set of values) and reject everything else. Validation is not a substitute for output encoding or parameterised queries; those defend against injection (`security-audit`).

## Two kinds of check

- **Syntactic:** is it well-formed (a date, an integer, an email-shaped string, within length)?
- **Semantic:** does it make sense here (end after start, price within the product's range, a currency the account supports)?

Most code does the first and misses the second. A syntactically valid `2099-01-01` birthdate is still wrong.

## Failure behaviour

For each entry point, decide what happens to bad data and check the code does it:

- **Reject** the whole input with a specific error (default for APIs).
- **Reject the row, keep the batch**, and report which rows and why (imports).
- **Quarantine** for review (pipelines, webhooks you can't refuse).
- **Normalise** deliberately (trim, case-fold, canonicalise) and document it.
- **Default silently** is almost always a bug: `NaN` becomes `0`, parse errors become `null`, unknown enum becomes the first value.

Error messages say which field, what was wrong and what is expected, without echoing internals (column names, stack traces) or secrets. Validation failures are counted and logged at WARN with the field and rule, never the value if it may be sensitive (see `observability`), so drift in producers is noticed.

## Evidence rules

- Read migrations and the schema, not only the code: constraints, defaults, nullable columns, and `ON DELETE` rules are controls.
- Library defaults matter and differ (for example, whether unknown keys are dropped, rejected or kept). State the default you assume and where to confirm it.
- A value validated at the edge but written through a second path (admin script, import, direct SQL, another service) is unvalidated; look for the other writers.
- A guess about live data is Possible, not Confirmed; give the query that settles it.

## Existing-data checks

For each invariant the code relies on, write a read-only query that counts violations:

```sql
-- orphans
SELECT count(*) FROM child c LEFT JOIN parent p ON p.id = c.parent_id WHERE p.id IS NULL;
-- duplicates the code assumes cannot exist
SELECT email, count(*) FROM users GROUP BY email HAVING count(*) > 1;
-- "never null" fields
SELECT count(*) FROM orders WHERE total IS NULL;
-- impossible values / states
SELECT count(*) FROM orders WHERE total < 0 OR (status = 'shipped' AND shipped_at IS NULL);
```

Adding a constraint to a table that already violates it fails or needs a cleanup first; recommend the order (find, fix, add constraint, then validate in code). Large tables: add constraints in a way that doesn't lock (for example `NOT VALID` then `VALIDATE` in PostgreSQL); check the database's documentation.

## Reporting rules

- Name the bad value and where it ends up: "a CSV row with a thousands separator ('1,200') is parsed as 1, and stored as the order total."
- Fix at the lowest layer that every writer passes through; add the friendly check above it.
- Prefer one shared schema or helper over per-call-site checks.
- Don't recommend a library the project already has an equivalent for.
