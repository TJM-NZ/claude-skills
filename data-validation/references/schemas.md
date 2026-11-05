# Schemas: One Source of Truth

A schema is the contract for the shape and constraints of data. The aim is one definition per concept that other representations (types, database, API docs, forms) derive from, so they can't drift apart.

## Search patterns

```bash
# Where entity shapes are defined (count per entity)
grep -rnE "z\.object|v\.object|Joi\.object|yup\.object|BaseModel|class .*\((Schema|Model)\)|@Entity|model [A-Z][A-Za-z]+ \{|interface [A-Z][A-Za-z]*(Dto|Input|Request|Payload)?\b|type [A-Z][A-Za-z]* = \{" --include="*.ts" --include="*.py" --include="*.prisma" --include="*.go" --include="*.java" . | grep -v node_modules | head -50
# Parallel type + schema definitions
grep -rnE "z\.infer|InferType|TypeOf<|typeof [A-Za-z]+Schema" --include="*.ts" . | head -10
# OpenAPI / JSON Schema / GraphQL / protobuf sources
find . \( -name "openapi*.y*ml" -o -name "openapi*.json" -o -name "swagger*" -o -name "*.schema.json" -o -name "*.graphql" -o -name "*.proto" \) -not -path "*/node_modules/*" | head
# Unknown-key handling
grep -rnE "\.strict\(\)|\.passthrough\(\)|\.strip\(\)|additionalProperties|extra\s*=|extra=|ConfigDict|forbid|deny_unknown_fields|DisallowUnknownFields" --include="*.ts" --include="*.py" --include="*.json" --include="*.go" --include="*.rs" . | grep -v node_modules | head -20
# Coercion
grep -rnE "z\.coerce|coerce|\.transform\(|\.default\(|\.catch\(|preprocess" --include="*.ts" . | head -20
# Swallowed parse failures
grep -rnE "safeParse|try\s*\{[^}]*\.parse\(|catch[^{]*\{\s*(return|continue)?\s*(null|undefined|\{\}|\[\])?\s*\}" --include="*.ts" . | head -15
```

## Checks

### Schema as the source of truth
Types, validators and documentation should come from one definition, or be checked against one:
- **Schema-first:** a runtime schema (Zod, Valibot, Pydantic, JSON Schema) defines the shape; static types are inferred from it (`z.infer`), not written separately.
- **Contract-first:** an OpenAPI/JSON Schema/protobuf/GraphQL file defines the interface; server validators and client types are generated or verified against it in CI.
- **Database-first:** schema/migrations are authoritative; generated types come from them.
Pick one direction per boundary and enforce it. The defect is two hand-written definitions of the same thing (an interface, a validator, an ORM model and a docs page) that diverge.

### Proliferation
Count the definitions of each core entity. Four copies of `User` (ORM model, API type, form type, validator) means four places to forget a new field. Reduce by deriving: pick/omit/partial/extend from a base schema for create, update and public-view variants rather than retyping fields. Distinct *views* are fine; copy-pasted *fields* are the problem.

### Strict where the interface is a contract
Decide how unknown keys are handled and set it deliberately. Defaults differ by library and version, so check, rather than assume:
- **Strip** silently drops extras (Zod's default for objects): tolerant, but typos like `emial` vanish without error.
- **Reject** surfaces mistakes and attempts to set fields the client shouldn't (mass assignment). Prefer at write endpoints (`.strict()` in Zod, `extra='forbid'` in Pydantic, `additionalProperties: false`, `deny_unknown_fields` in serde).
- **Ignore/allow** (Pydantic v2's default is to ignore extras) can mean unknown input is accepted without notice.

For reads of third-party data prefer tolerant (extras allowed) so a provider adding a field doesn't break you, but required fields still strict.

### Create, update and read are different schemas
- Create requires fields; update is usually partial; server-controlled fields (`id`, `createdAt`, `role`, `tenantId`, `price` set by the server) are never accepted from the client.
- A single "all optional" schema reused for create lets required fields go missing.
- Response schemas should exclude secrets and internal fields explicitly (allowlist what is returned).

### Versioning and evolution
Schemas change; consumers lag.
- Additive changes (new optional fields) are safe; removals and tightenings are breaking.
- Stored and queued data may be older than the current schema: migrations for stored data, tolerant readers or versioned messages for queues.
- Make deprecation explicit; keep a schema version in persisted documents and events where data lives long.

### Coercion, defaults and transforms
- Coercion hides missing input (`z.coerce.number()` converts `""` and `null` to `0`); coerce only where the transport requires it (query strings) and bound the result.
- Defaults applied at parse time mask omissions: acceptable for genuinely optional fields, a bug for required ones.
- `catch`/fallback in a schema that substitutes a value on failure hides bad data; log it or fail.
- Transforms (trim, lowercase) are normalisation: apply before uniqueness checks and comparisons, consistently.

### Parse once, keep the result
Parse at the boundary and pass the parsed object, not the raw one. Look for code that validates `body` and then reads `body.x` again, or validates a copy. A parse failure must stop the flow, not be caught and ignored (`safeParse` result checked, `try/catch` around `.parse` that falls back).

### Library fit by stack
| Stack | Common choices |
|-------|----------------|
| TypeScript | Zod, Valibot, ArkType, io-ts; class-validator for decorator-based frameworks |
| Python | Pydantic (FastAPI), marshmallow, attrs/cattrs, jsonschema |
| Go | struct tags with validator libraries, or hand-written `Validate()` methods; JSON strictness via the decoder |
| Java/Kotlin | Bean Validation (Jakarta), records with constructors that validate |
| Rust | serde with `deny_unknown_fields` and newtypes that validate on construction |
| Any | JSON Schema or OpenAPI for cross-service contracts |

Use what the project has. Recommend a library only when there is none and boundaries are unvalidated.

## Anti-patterns

- Interface and validator written by hand and kept in sync by hope
- `JSON.parse` result used as the typed value
- A catch-all "all optional" schema for create and update
- Accepting `role`, `price`, `tenantId` or `id` from the client
- Silent stripping at a write endpoint that hides client bugs
- Parse failure caught, then processing continues with raw data
- Different validation rules for the same field in different endpoints
- Schemas versioned by nothing while old data lives in queues and tables
