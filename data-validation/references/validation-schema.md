# Schema Validation

Enforce structural contracts at runtime using schema libraries. Catch shape mismatches before data reaches business logic.

## Libraries by stack

| Stack | Library | Notes |
|-------|---------|-------|
| TypeScript | Zod | Preferred — infer types from schema |
| TypeScript | Valibot | Smaller bundle; same pattern |
| Python | Pydantic | Model-first, strict mode |
| Python | Marshmallow | More explicit serialization control |
| Go | go-validator | Tag-based |
| Any | JSON Schema | Language-agnostic; good for cross-service contracts |

## Grep Patterns

```bash
# Count schema definitions per entity — look for proliferation
grep -rn "z\.object\|BaseModel\|@Schema" --include="*.ts" --include="*.py" -l | head -20

# Find places that parse without schema
grep -rn "JSON\.parse\|json\.loads" --include="*.ts" --include="*.py" | grep -v "schema\|parse\|validate\|z\." | head -20

# Look for parallel type + schema definitions for the same entity
grep -rn "interface.*Schema\|type.*Schema\|class.*Schema" --include="*.ts" | head -20
```

## Checks

### Schema-first design
The schema should be the single source of truth. Types derive from the schema — not the other way around.

```typescript
// Good — one definition, type inferred
const UserSchema = z.object({ id: z.string(), email: z.string().email() })
type User = z.infer<typeof UserSchema>

// Bad — schema and type defined separately, can drift
interface User { id: string; email: string }
const UserSchema = z.object({ id: z.string(), email: z.string() }) // email not validated
```

### Schema proliferation
Count how many files define the same entity's shape. A User defined as a Prisma model, Zod schema, TypeScript interface, and API response type is defined 4 times. Each layer that *derives* eliminates redundancy:
- `z.infer<typeof Schema>` replaces the TS type
- `z.object({ ... }).partial()` replaces a separate "update" schema
- Prisma generated types can be the base for select-shape schemas

### Strict vs strip mode
- **Zod default**: strips unknown keys. Use `.strict()` at API boundaries where extra fields indicate a versioning mismatch.
- **Pydantic v2**: extra fields forbidden by default with `model_config = ConfigDict(extra='forbid')` — enable at API boundaries.

### Schema composition
```typescript
// Good — extend base schema
const CreateUserSchema = BaseUserSchema.extend({ password: z.string().min(8) })
const UpdateUserSchema = BaseUserSchema.partial()

// Bad — duplicate fields in separate schemas
const UpdateUserSchema = z.object({ name: z.string(), email: z.string().email() }) // copy-paste of BaseUserSchema
```

### Validate at boundaries, trust inside
Schema validation belongs at the entry point (API handler, file upload processor, queue consumer). Do not re-validate inside service functions that only receive already-validated data — redundant and noisy.

### Coercion pitfalls
`z.coerce.number()` converts `""` to `0` and `null` to `0`. If `0` is not a valid value for this field, the coercion masks a missing input. Prefer explicit parsing with error handling.

## Anti-patterns

- `JSON.parse(body)` without schema validation — accepts any shape
- Schemas defined per-endpoint rather than per-entity — same shape validated differently in different places
- Partial schemas (all optional) used where a required-fields schema is correct
- Runtime `as SomeType` cast bypassing schema validation
- Schema in `try/catch` that discards the parse error and falls back to an untyped value
