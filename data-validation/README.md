# Data Validation

Audit of how data enters, is checked and stays consistent. Maps every entry point (requests, imports, third-party responses, queues, model output), checks it is parsed into a typed value or rejected clearly, then checks business rules, database constraints and stored-data integrity. Optional finance and ML packs.

## Modules

| Module | Covers |
|--------|--------|
| `method.md` | Entry-point map, validation layers, failure behaviour, existing-data checks |
| `boundaries.md` | Parsing and constraints for requests, imports, files, third-party and model output; time, units, text |
| `schemas.md` | One source of truth, strict vs lenient parsing, create/update/read schemas, coercion traps |
| `business-rules.md` | Cross-field rules, state transitions, uniqueness, limits, where rules live |
| `integrity.md` | Database constraints, transactions, races, idempotency, deletes and orphans, derived data |
| `finance.md` | Pack: money representation, rounding, currency, duplicate payments, audit trail, reconciliation |
| `ml-data.md` | Pack: training data, serving validation, skew, leakage, drift, embeddings |

## How it works

1. Establishes what the data is and what a wrong value costs.
2. Detects stack, validation library, database and domain.
3. Builds an **entry-point map**: parser, constraints, failure behaviour, storage, and whether the database enforces it.
4. Runs Full, Quick or Targeted scope; reads the code and the schema and migrations.
5. Reports findings with severity and confidence (Confirmed, Likely, Possible), plus read-only queries for checking existing data.

## Principles

- **Parse at the boundary, trust the type inside.** Missing boundary parsing is the finding; re-validation deep inside is noise.
- **The database is the last line.** Invariants belong there as constraints, with friendly checks above.
- **Fail loudly, specifically.** Silent defaults (`NaN` to `0`, parse error to `null`) are bugs.
- **Third-party and model output is untrusted input.**
- **Existing data is checked only with consent,** using read-only queries, on a safe copy, reporting counts rather than rows.
- Injection and exploitation belong to `security-audit`; this skill owns correctness and consistency.

## Related

`security-audit` | `resilience` | `api-design` | `testing` | `observability`
