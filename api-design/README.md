# API Design

Design or review an HTTP API. Starts from who consumes it and what they must be able to rely on (retries, concurrent edits, change over time), then produces a spec for approval: resources, methods, status codes, shapes, errors, pagination, idempotency, versioning and deprecation, and object- and property-level authorization rules. In review mode it reads the existing routes read-only and reports gaps against the same rules. REST/HTTP first, with a guide to when GraphQL, RPC, events or streaming fit better. No implementation code.

## Modules

| Module | Covers |
|--------|--------|
| `method.md` | Consumer-first discovery, design order, review workflow, spec template |
| `resources.md` | Resource modelling, names, method semantics (RFC 9110), status codes, identifiers, when REST is the wrong tool |
| `contracts.md` | Response shapes, time/money/null/enum conventions, RFC 9457 errors, pagination, filtering, partial updates |
| `reliability.md` | Idempotency keys, optimistic concurrency, rate limits, long-running operations, webhooks, caching |
| `evolution.md` | Breaking vs compatible changes, versioning options, deprecation and sunset headers, OpenAPI as the contract |
| `api-security.md` | BOLA, property-level exposure and mass assignment, resource limits, what the spec must state |
| `frameworks.md` | Optional: where routes live per stack, OpenAPI tooling, serverless/mobile/public API notes |

## How it works

1. Chooses design or review mode; asks about consumers, workflows, failure tolerance, auth and constraints.
2. In review mode builds an **endpoint inventory** from the route table and any OpenAPI file.
3. Decides in order: resources, operations and codes, shapes and errors, reliability, authorization, evolution, writing shared rules once.
4. Outputs a decision table, endpoint table, example shapes and open questions (or findings with severity and confidence), then waits for approval.
5. Offers an OpenAPI 3.1 document after approval; writing it needs consent.

## Principles

- **Consumers first.** The same conventions suit a bundled frontend and a partner ecosystem differently.
- **Retry-safe by design.** Every repeatable operation says what a repeat does.
- **Authorization on objects and properties,** never on obscure IDs.
- **Additive by default,** with a written compatibility policy and a way to deprecate.
- **Standards cited accurately.** Drafts (idempotency keys, rate-limit headers) are labelled as drafts.

## Related

`auth-design` | `data-validation` | `security-audit` | `resilience` | `testing` | `documentation`
