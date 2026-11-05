# Reference Documentation: APIs, Config, CLI, Errors

Reference answers "what exactly does this accept, return and do?". It is for lookup, so it must be complete, accurate and consistently structured. It does not teach or argue.

**Boundary with `api-design`:** this module checks that the contract is documented well. If the contract itself is unclear, inconsistent or unsafe, report it as a design finding and hand it to `api-design`.

## What every documented interface needs

| Element | Content |
|---------|---------|
| Identity | Name, method and path, or command and flags |
| Purpose | One sentence: what it is for |
| Who can use it | Authentication scheme, required scope or role, ownership rule |
| Inputs | Parameters and body fields: type, required or optional, default, constraints, units, formats |
| Outputs | Success status and shape, every field described, which are nullable or optional |
| Errors | Each error a caller must handle: status or code, when it happens, the response shape, whether retrying helps |
| Side effects | What changes, what is sent, what is billed |
| Behaviour under retry | Safe to repeat? Idempotency key? (`api-design/reliability.md`) |
| Limits | Rate limits, page sizes, payload sizes, timeouts, quotas |
| Example | A real request and response that work |
| Stability | Stable, beta or deprecated, with the sunset date and replacement |

## Auditing API docs

Source of truth order: running code's route table, then the schema/spec, then the prose. Find the routes with the project's framework (`frameworks.md`), then:

- **Coverage:** list routes in code not in the spec or docs, and documented routes not in code. Internal or admin routes that appear in public docs are a finding.
- **Spec freshness:** is the spec generated from code in the build, or hand-written and checked? If hand-written, when did it last change relative to the routes? If a linter or diff tool is available and the user approves running it, use it; otherwise compare by reading.
- **Auth:** how to obtain credentials, how to send them, lifetime, refresh, what 401 and 403 mean in this API. Documented once in an overview and referenced from each operation.
- **Errors:** is there an error catalogue (stable codes or problem types with status and cause)? Are error responses in the spec for each operation, not only 200s?
- **Examples:** do they use valid values, match current schemas, and avoid placeholders that don't parse? Are secrets fake and labelled?
- **Pagination, filtering, sorting, rate limits, idempotency, webhooks:** documented where relevant, with the exact parameter names and headers.
- **Versioning and deprecation:** the policy, current versions, deprecated items with dates, migration guides (`guides-and-ops.md`), and a changelog.
- **Schemas:** field descriptions say what a value means and its units, not the type again. Enumerations list every value and say whether new values may appear.
- **Machine-readable spec quality:** `operationId`s present and unique, tags and summaries meaningful, reusable components rather than copy-pasted schemas, servers and security schemes declared.

Typical severities: undocumented required auth or error behaviour is High; a spec that contradicts the code is High; a missing example is Medium.

## Configuration reference

For environment variables, config files and feature flags, one table or schema:

- name, type, default, allowed values, required or not, effect, where it is read, and whether a restart is needed
- which are secrets (never show real values)
- interactions and precedence (file vs environment vs command line)
- dangerous settings called out (disables authentication, deletes data)

Best practice is to make this verifiable: a typed config schema that the app validates at startup, from which the table is generated or against which it is checked (`data-validation` for the validation side).

## CLI reference

Command, arguments, flags (short and long), defaults, exit codes, examples, environment variables read, configuration files, output formats (and whether the output is stable for scripting). `--help` text and the docs should be generated from one place or compared.

## Library API reference

Public symbols only. For each: signature, parameters with constraints, return value, errors raised or returned, thread-safety or async behaviour if relevant, a short example, since/deprecated version. Generated reference (from docstrings or types) is good when the comments are good; check that generated output is built in CI and published, and that the public/private boundary is intentional (exported symbols are the contract).

## Data and schema reference

Database tables, event payloads, message formats and files: fields, types, constraints, meaning, units, ownership, retention, and sample values. Include who consumes them so a change can be reasoned about. Generated from the schema when possible.

## Writing reference

- Same structure for every entry; consistent terminology; no marketing words.
- State facts the code shows. If the meaning of a field is not obvious from code, mark `TODO(verify)` and ask; do not guess.
- Examples are real and tested where possible (`maintenance.md` on snippet tests).
- Link to explanation and how-to docs instead of embedding them.

## Anti-patterns

- Spec generated once and left to drift; docs describing a different API than the code
- Only the success case documented; errors discovered by trial
- Authentication explained only on the login endpoint
- Field descriptions that repeat the field name or type
- Examples with `"YOUR_ID_HERE"` placeholders that fail validation
- Admin or internal endpoints in public docs
- Rate limits and quotas learned from a 429
