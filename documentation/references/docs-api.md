# API Reference Documentation

An API without documentation forces every consumer to read the source code. Good API docs let a developer integrate in an afternoon without filing a support request.

## Grep Patterns

```bash
# Check for OpenAPI/Swagger spec
find . -name "openapi.*" -o -name "swagger.*" | grep -v node_modules | grep -v .git | head -10

# Routes defined but possibly undocumented
grep -rn "router\.\|app\.get\|app\.post\|app\.put\|app\.patch\|app\.delete\|@Get\|@Post\|@Put\|@Patch\|@Delete" --include="*.ts" --include="*.py" | grep -v "test\|spec" | wc -l

# FastAPI / NestJS — check for description/summary annotations
grep -rn "@ApiOperation\|@ApiResponse\|description=\|summary=" --include="*.ts" --include="*.py" | grep -v "test\|spec" | head -20

# JSDoc on route handlers
grep -rn "router\.\|app\.get\|app\.post" --include="*.ts" -B3 | grep "/\*\*\|@param\|@returns" | head -20

# Postman collection
find . -name "*.postman_collection.json" | grep -v node_modules | head -5
```

## What API docs must cover

For each endpoint, a developer needs to know:

| Element | What to document |
|---------|-----------------|
| Method + path | `POST /api/orders` |
| Purpose | One sentence: what this endpoint does |
| Auth | Required? What type? What permission? |
| Request body | Fields, types, which are required, constraints |
| Query parameters | Name, type, default, valid values |
| Success response | Status code, shape with all fields described |
| Error responses | Which status codes, when each fires, the error shape |
| Example | A working request + response pair |

Missing any of these forces the consumer to guess, test, or read source code.

## OpenAPI / Swagger

The standard for REST API documentation. Can be written manually (`openapi.yaml`) or generated from code.

### Check: spec exists and is current

```bash
# Validate spec against actual routes
npx @redocly/cli lint openapi.yaml

# Or if using a generator — does the generated spec match the repo?
git diff HEAD -- openapi.yaml | head -50
```

A spec that was generated once and never updated is worse than no spec — it creates false confidence.

### Minimum viable OpenAPI spec

```yaml
openapi: 3.1.0
info:
  title: My API
  version: 1.0.0
  description: One paragraph about what this API does

servers:
  - url: https://api.example.com/v1
    description: Production
  - url: http://localhost:3000/api
    description: Development

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer

paths:
  /orders:
    post:
      summary: Create an order
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              required: [productId, quantity]
              properties:
                productId:
                  type: string
                  description: ID of the product to order
                quantity:
                  type: integer
                  minimum: 1
                  maximum: 100
            example:
              productId: "prd_abc123"
              quantity: 2
      responses:
        '201':
          description: Order created
          content:
            application/json:
              example:
                id: "ord_xyz789"
                status: "pending"
                total: { amount: 4998, currency: "USD" }
        '400':
          description: Validation error
          content:
            application/json:
              example:
                error: { code: "VALIDATION_ERROR", message: "quantity must be ≥ 1" }
        '401':
          $ref: '#/components/responses/Unauthorized'
```

### Framework-generated docs

| Framework | How |
|-----------|-----|
| FastAPI (Python) | Auto-generates from type hints; add `description=` to parameters and `response_description` to endpoints |
| NestJS | `@nestjs/swagger` + `@ApiOperation`, `@ApiResponse`, `@ApiProperty` decorators |
| tRPC | `trpc-openapi` for REST interop + OpenAPI generation |
| Hono | `hono-openapi` or `@hono/zod-openapi` |
| Express | `swagger-jsdoc` or `tsoa` |

Check: if a generator is used, is the generation step in CI so the spec stays current?

## Authentication documentation

Developers waste the most time on auth. Document it explicitly:

```markdown
## Authentication

All endpoints except `/auth/login` require a Bearer token in the Authorization header:

\`\`\`
Authorization: Bearer <token>
\`\`\`

Tokens are obtained from `POST /auth/login` and expire after 7 days.

For server-to-server integrations, use API keys instead — request one from the dashboard.
API keys are passed with `X-API-Key: <key>`.
\`\`\`

Document: how to get a token, how to pass it, when it expires, how to refresh it, what 401 vs 403 means in this API.
```

## Rate limiting documentation

If rate limits exist, document them explicitly:

```markdown
## Rate limits

| Endpoint | Limit |
|----------|-------|
| All endpoints | 100 requests / 15 minutes per IP |
| `POST /auth/login` | 5 requests / minute per IP |

Exceeded limits return `429 Too Many Requests` with a `Retry-After` header (seconds to wait).
```

## Example requests

A working curl example removes all ambiguity about how to call an endpoint:

```markdown
### Create an order

\`\`\`bash
curl -X POST https://api.example.com/v1/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"productId": "prd_abc123", "quantity": 2}'
\`\`\`

**Response (201)**
\`\`\`json
{
  "id": "ord_xyz789",
  "status": "pending",
  "total": { "amount": 4998, "currency": "USD" }
}
\`\`\`
```

## Changelog / versioning in docs

If the API has versioning, document:
- What changed in each version
- Which versions are deprecated and when they sunset
- Migration guide from deprecated → current version

This is often the most neglected part of API docs and the most important for consumers.

## Anti-patterns

- OpenAPI spec generated once and committed, never regenerated (drifts from actual API)
- Documenting only the happy path (consumers hit errors and have no idea what they mean)
- Authentication documented only in the auth endpoint, not in the overview
- Examples with placeholder values that don't work (`"id": "YOUR_ID_HERE"`)
- Documenting internal/admin endpoints in public API docs
- Rate limits discovered by hitting a 429, not reading docs
