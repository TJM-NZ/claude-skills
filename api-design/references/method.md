# Method: Consumer-First Design and Review

## 1. Discovery

Ask in one message, and skip what the repo already answers:

1. **Consumers.** Own frontend only | other internal services | partners | the public. Can you ship server and client together, or do clients lag for months (mobile, partners)? This single answer decides versioning, deprecation effort and how strict you must be.
2. **Resources and workflows.** The nouns and the three to five things consumers must accomplish (not "CRUD for each table"). Operations that don't fit a noun (`cancel`, `refund`, `publish`) get named now.
3. **Failure tolerance.** What happens if a request is sent twice, arrives late, or fails after the server did the work? Money, inventory, emails and external side effects raise the bar.
4. **Auth model** or defer to `auth-design`. At least: who is the caller (user, tenant, service), and what scopes the data they can see.
5. **Constraints.** Existing API to stay compatible with, mandatory OpenAPI, rate limits, latency or payload limits, regulated data, clients that can't handle certain features (very old HTTP clients, no PATCH, no custom headers).
6. **Style.** REST/HTTP by default. If real-time, heavy aggregation across many clients, or service-to-service streaming is central, see "When REST is the wrong tool" in `resources.md`.

## 2. Design order

Decide in this order; later decisions depend on earlier ones.

1. Resources and relationships
2. Operations, methods and status codes (`resources.md`)
3. Shapes, field rules and errors (`contracts.md`)
4. Reliability: idempotency, concurrency, async (`reliability.md`)
5. Authorization of objects and properties (`api-security.md`)
6. Evolution: versioning, deprecation (`evolution.md`)

Write the **rules the whole API follows** (time format, money, IDs, null handling, pagination, error shape) once, before the endpoint table, and make each endpoint conform.

## 3. Review workflow (existing API)

Read-only. Build the endpoint inventory, then check.

- **Sources of truth, in order of trust:** the running code's route table, then the OpenAPI/GraphQL schema, then docs. Report drift between them; it is a finding (consumers read the docs, the server obeys the code).
- **Inventory columns:** method, path, auth required and who, request schema, response schema, status codes returned, pagination, side effects, idempotent or not, tests present.
- **Cross-endpoint checks** (the highest-yield part of a review): do the same concepts use the same names, ID format, time format, error shape and pagination everywhere? Pick the dominant convention and flag outliers rather than imposing a new one.
- **Per-endpoint checks:** method matches semantics, status codes distinguish cases a client must treat differently, list endpoints are bounded, writes say what a repeat does, object and property authorization is enforced for the caller.
- **Evidence:** cite `METHOD /path` and `file:line`. A rule violated in one endpoint is a bug; violated in most, the convention may simply be different. Say which.

Hand off: suspected exploitable access flaws to `security-audit` with the endpoint named; validation internals to `data-validation`.

## 4. Spec template

Use the output format in `SKILL.md`. For each endpoint the spec states:

- Purpose in one line (the workflow it serves)
- Method and path; who may call it (role or ownership rule)
- Request: parameters, body fields, which are required, limits
- Success: status, body, headers (`Location`, `ETag`)
- Errors: each status a client must handle differently, with the problem `type`
- Retry behaviour: safe, idempotent, or needs an idempotency key
- Side effects beyond the response (emails, events, webhooks)

Keep the table scannable; put full shapes below it, once per resource.

## 5. Evidence and honesty

- Separate **standard** (RFC text), **widely used convention** and **taste**. Say which when it matters to a decision.
- Mark drafts as drafts. Where a claim comes from a vendor's style guide rather than a standard, don't present it as universal.
- Don't invent consumer behaviour. If you don't know whether clients tolerate a change, list it as a question.

## 6. Finishing

Present the spec, list open questions, and ask for approval. Do not write handlers, clients or migrations. After approval, offer the OpenAPI 3.1 document (writing a file needs the user's consent), and suggest contract tests (`testing`) against it.
