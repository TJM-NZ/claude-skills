# Evolution: Versioning, Deprecation, the Contract

The question is not "which version scheme" but "how will clients that never update keep working, and how will we ever remove anything?" Answer that from the consumer profile in `method.md`.

## Breaking vs compatible

**Compatible (additive) changes**, safe if the contract told clients to expect them:
- New endpoints, new optional request fields, new response fields, new optional query parameters
- New enum values **if** the contract says enums are open and clients must tolerate unknowns
- Relaxing validation (accepting more), raising limits, adding new problem `type`s for new situations
- New webhook event types (consumers ignore unknown types) and new fields on existing events

**Breaking changes**, clients may stop working:
- Removing or renaming an endpoint, field, parameter, enum value or event
- Changing a field's type, format, units, meaning or nullability (including "now sometimes null")
- Making an optional request field required; tightening validation; lowering limits
- Changing status codes or problem `type`s that clients branch on; changing error shapes
- Changing default sort order, default page size, pagination style, auth requirements, rate limits significantly
- Changing behaviour in ways that alter outcomes (idempotency, side effects, ordering guarantees)

Compatibility is defined by what the contract promised and what clients actually depend on. The tolerance rules ("ignore unknown fields", "enums are open") must be **written in the contract on day one**; they are the cheapest evolution tool you have. A strict `unknown field → reject` request policy makes new optional fields safe only for responses.

## Versioning options

| Option | Example | Strengths | Costs |
|--------|---------|-----------|-------|
| None, additive only | no version | Simplest; fine when you control all clients and deploy together | First breaking change forces a coordinated release |
| URL path | `/v1/orders` | Visible, easy to route, cache and log; clients can pin | Whole-API granularity; duplicates routes; URLs aren't "stable resources" purists dislike |
| Header or media type | `Accept: application/vnd.example.v2+json`, `API-Version: 2026-01-15` | Clean URLs; date-based versions allow fine-grained, per-account pinning | Harder to try in a browser, to cache correctly (needs `Vary`), and to see in logs |
| Query parameter | `?version=2` | Easy to test | Easily dropped; interacts badly with caches |
| Per-field or per-feature opt-in | `?expand=`, feature flags | Granular | Combinatorial testing |

Guidance:

- **External consumers you can't force to upgrade:** version explicitly from the start, and keep old versions alive for a published period. Retrofitting a version onto an unversioned API means the unversioned behaviour becomes "v1" forever.
- **Own client, deployed together:** additive changes plus a short deprecation window (or none) is usually enough. Don't add `v1` out of habit.
- **Date-based versions pinned per account** (the API behaves as of the date the account first used it, upgraded deliberately) let you ship many small breaking changes; the price is a compatibility layer in the server. Worth it for large partner ecosystems.
- Keep the number of live versions small and the lifetime of each documented; every live version multiplies testing and security-patching work.
- Prefer evolving within a version via **new fields and new endpoints** and keep the old ones until a sunset.
- Version the **error and event** formats too, not only resources.

## Deprecation and sunset

A removal needs: an announcement, a signal in the API itself, a migration path, a date, and measurement.

1. **Decide** what is deprecated, the replacement, and the sunset date. Give a window that matches how fast consumers can move (months for partners and mobile apps; shorter for internal). A published window is a promise.
2. **Signal in responses:** the `Deprecation` response header (RFC 9745, published March 2025; its value is the date from which the resource is deprecated), the `Sunset` header (RFC 8594, the date it will stop working), and a `Link` header with `rel="deprecation"` / `rel="successor-version"` pointing to docs or the replacement. Verify the exact value formats against the RFCs when implementing.
3. **Tell people:** changelog, email to registered API owners (you need a contact per API key/app), docs banner, dashboard warnings.
4. **Measure usage** per version/endpoint/client: you can't remove what is still used, and you can't contact clients you can't identify. Require an API key or `User-Agent`/client ID convention to make this possible.
5. **Brown-outs:** short scheduled periods of failure before the sunset to surface forgotten clients.
6. **Remove** with `410 Gone` (and a problem `type` pointing at the migration guide) rather than 404, for a while.

## The contract as an artefact

- Keep a machine-readable description: **OpenAPI 3.1** for HTTP APIs (JSON Schema 2020-12 compatible), AsyncAPI for events/webhooks, a schema file for GraphQL/Protobuf. Decide which is the **source of truth**: generated from code (stays accurate, but design drifts into whatever the code does) or written first and checked against code (design-led, needs enforcement). Either is fine; unchecked drift is not.
- In CI: lint the spec (style rules), **diff against the last released spec to catch breaking changes**, and run contract tests (`testing`) so the server and the document can't diverge. Tools exist for spec linting and diffing; name the project's rather than recommending one.
- Examples in the spec should be real, valid responses; they become the first thing consumers copy.
- Include in the spec: auth schemes, scopes per operation, problem types, pagination, rate-limit headers, idempotency requirements, deprecation markers (`deprecated: true`).
- Generated SDKs/clients are part of the contract's surface: breaking changes in generated names break compiled consumers even if the wire format is unchanged.

## Changelog and communication

Maintain a consumer-facing changelog (added, changed, deprecated, removed, security), dated, with migration notes for anything not purely additive. Keep it in the repo near the spec so reviewers see API changes with code changes (`documentation`).

## Review checks

- Is there a stated compatibility policy (what counts as breaking, tolerance rules)?
- Is there a version identifier consumers can see and pin, appropriate to the consumer profile?
- Can the team list every client that still calls a deprecated endpoint?
- Does CI detect breaking spec changes?
- Are removals announced with a date and a replacement, and signalled in headers?

## Anti-patterns

- "We'll add versioning later" on an external API
- Silent semantic changes under the same field name and type
- Removing things with no usage data
- Strict unknown-field rejection on requests without a plan for adding fields
- Many live versions with no end date
- Spec and server drifting apart, with consumers trusting the spec
