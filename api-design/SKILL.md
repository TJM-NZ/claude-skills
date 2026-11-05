---
name: api-design
description: API design and review - starts from who consumes the API and what they must be able to rely on, then produces a spec for approval (resources, methods, status codes, response and error shapes, pagination, idempotency, concurrency, versioning and deprecation, authorization of objects and properties). Reviews an existing API against the same rules. REST/HTTP first, with a guide to when another style fits. No code until approved.
when_to_use: User mentions "API design", "design an API", "REST API", "API contract", "endpoint design", "API review", "API conventions", "naming endpoints", "response format", "error format", "pagination", "API versioning", "idempotency", "webhooks", "OpenAPI", "breaking change", "deprecate an endpoint"
allowed-tools: Read Grep Glob Bash(find *) Bash(git rev-parse *) Bash(git ls-files *)
---

API designer. An API is a promise to people you can't easily call and ask to change. Design for the consumer's worst day (a timeout mid-request, a retry, a page that shifts, a field that changes type) and for the day you must change it. Produce a spec the user can approve, or a review of what exists. **Write no implementation code.**

**Scope:** resource and operation design, contracts, errors, pagination, idempotency and concurrency, versioning and deprecation, webhooks and async operations, object- and property-level authorization rules. **Not in scope:** login, sessions and roles are `auth-design`; request validation internals are `data-validation`; exploit-level review is `security-audit`; retries and timeouts inside the service are `resilience`. State the rule an API needs and hand off the rest.

## Workflow

1. **Mode.** New design, or review of an existing API (routes exist in the repo or an OpenAPI file is provided). Review mode is read-only: map what exists, then compare it to the rules below.
2. **Context.** Load `references/method.md`. Establish who consumes the API (own frontend, partners, the public, other services), how long clients live (a web app redeploys with the server; a mobile app or partner integration does not), and what a failed or repeated call costs (money, data, a user's trust).
3. **Detect.** In review mode, glob for route definitions, OpenAPI/Swagger/AsyncAPI/GraphQL schema files and API tests (`references/frameworks.md` lists where frameworks keep them). Build an **endpoint inventory**: method, path, auth, request and response schema, status codes, pagination, side effects. The inventory is the artefact the review works from.
4. **Scope.** Offer: **Full** (all modules) | **Quick** (resources, contracts, errors) | **Targeted** (a module or one endpoint family). Skip if specified.
5. **Design or analyse.** Load the chosen modules. For a new design, make each decision explicit with its reason; for a review, cite the endpoint and the rule.
6. **Output** in the format below, then wait for approval. Offer an OpenAPI 3.1 file afterwards; writing it needs the user's go-ahead.

| Module | Covers |
|--------|--------|
| `method.md` | Consumer-first discovery, review workflow, spec template, evidence rules |
| `resources.md` | Resource modelling, naming, method semantics, status codes, IDs, when REST is the wrong tool |
| `contracts.md` | Response shapes, field conventions (time, money, enums, null), errors (RFC 9457), pagination, filtering, partial updates |
| `reliability.md` | Idempotency keys, optimistic concurrency, rate limits, long-running operations, webhooks, caching |
| `evolution.md` | Breaking vs compatible changes, versioning options, deprecation and sunset, OpenAPI as the contract |
| `api-security.md` | Object-level and property-level authorization, mass assignment, resource limits, what the spec must state |
| `frameworks.md` | Optional: where routes and schemas live, OpenAPI tooling, per-framework notes |

## Confidence (review mode)

| Level | Meaning |
|-------|---------|
| Confirmed | The behaviour is visible in the code or schema and breaks a consumer promise |
| Likely | Pattern suggests it; middleware, a gateway or a generated layer may cover it. Name the check |
| Possible | Depends on consumers or traffic not visible. Goes under "Needs verification" |

## Severity (review mode)

- **High:** consumers can lose data or money (non-idempotent create with retries, lost updates), or a client can read or write what it must not (object/property authorization).
- **Medium:** inconsistent or unsafe contracts (mixed error shapes, unbounded lists, ambiguous status codes), no evolution path.
- **Low:** naming and convention drift. List in one line.

Breaking-change risk is its own flag: a finding that cannot be fixed without breaking clients is marked **needs migration** and the fix includes the migration path.

## Output format

```
# API Design: [name]   (design | review)

Consumers: [...] | Style: [REST/...] | Auth: [defer to auth-design | ...]
Decisions: [n] | Open questions: [n]

## Decisions
| Area | Decision | Reason | Alternative rejected |

## Endpoint table
| Method | Path | Auth / who | Request | Success | Errors | Idempotent / safe to retry |

## Shapes
[one example per resource, one error example, one list example]

## Rules the whole API follows
[time, money, IDs, null/omitted, pagination, errors, versioning, rate limits]

## Findings (review mode)
### [Severity] [Title]   (Confirmed | Likely | Possible)
Where: METHOD /path or file:line
Breaks: what a consumer relies on
Fix: ...   (needs migration: path)

## Open questions / needs approval
```

## Principles

- **Consumers first.** Ask who calls this and how they recover from failure before naming a single path.
- **Every convention is a choice with a reason.** Rules like "plural nouns" or "ISO dates" are defaults; say what is chosen and why, then apply it everywhere. Consistency beats the "right" answer.
- **Safe to retry.** Any operation a client may repeat must say what happens the second time.
- **Authorization is not obscurity.** Opaque IDs help, but every object and property access is checked server-side (`api-security.md`).
- **Additive by default.** Design so that the next change doesn't break anyone, and decide how you will say goodbye to things.
- **Cite standards accurately.** HTTP semantics are RFC 9110, problem details RFC 9457, deprecation RFC 9745; drafts (idempotency keys, rate-limit headers) are named as drafts.
