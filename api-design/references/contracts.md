# Contracts: Shapes, Fields, Errors, Pagination

Pick each convention once, write it in "rules the whole API follows", and apply it everywhere. A consistent imperfect convention beats a perfect inconsistent one.

## Response shape

- Return the resource itself for single items; return a list wrapper for collections so metadata (cursor, counts) has somewhere to live later without breaking clients. A bare top-level array cannot grow.
- **Envelope or not:** `{ "data": ..., "meta": ... }` everywhere, or bare resources with metadata in headers; never a mix. Errors use a different shape (below), not an envelope field on a 200.
- **Include the ID and type context** a client needs to act on the item (including links or IDs of related resources). Related objects: embed, or link by ID and allow `?expand=` / `?include=` for the common cases. Say which relations are embedded by default.
- Return the created or updated resource from POST/PUT/PATCH so clients needn't re-fetch (or `204` with `Location`/`ETag`; pick one).
- Responses are built from an explicit response schema, never by serialising a database row (see property-level exposure in `api-security.md`).

## Field conventions

| Concern | Recommended default | Why / pitfalls |
|---------|--------------------|----------------|
| Instants (when something happened) | RFC 3339 / ISO 8601 UTC string, `2026-01-15T10:30:00Z` | Unambiguous and sortable; Unix epoch is smaller but easy to misread as seconds vs milliseconds |
| Calendar dates (birthday, due date) | `YYYY-MM-DD`, no time or zone | Converting a date to an instant shifts it across time zones |
| Future local events (a meeting at 9:00 in Auckland) | Local date-time plus IANA zone name (`Pacific/Auckland`) | A UTC instant breaks when DST rules change |
| Durations | ISO 8601 (`PT15M`) or an explicit unit in the name (`timeout_seconds`) | A bare number has no unit |
| Money | Integer minor units plus ISO 4217 currency code, e.g. `{ "amount": 4999, "currency": "USD" }`; or a decimal string | Floats drift. Minor-unit exponents differ (JPY 0, KWD 3), so don't assume 100; decimal strings avoid that. See `data-validation/finance.md` |
| Large integers | String | JavaScript numbers lose precision above 2^53 |
| Enums | Lowercase or snake_case strings, documented as an **open set** | Clients must tolerate unknown values; adding a value is then not breaking. Say so in the contract |
| Booleans | `true`/`false`, named positively (`is_active`) | Avoid `not_`/`disable_` double negatives |
| Locale, country, language | BCP 47 tags, ISO 3166 codes | Don't invent codes |
| Binary and files | URL to a download (or presigned upload URL), not base64 in JSON, beyond tiny payloads | Size, streaming, caching |

### Null, absent and empty

Decide and document:

- **Absent vs null:** either "omit unknown fields" or "always include with null". Mixing them forces clients to handle both. In **writes**, absent usually means "don't change" and `null` means "clear"; this is exactly what JSON Merge Patch does. Say so per field if it differs.
- **Empty collections** are `[]`, not null or absent.
- **Server-managed fields** (`id`, `created_at`, `updated_at`, computed totals) are read-only: say that sending them is ignored or rejected, and which. Silently ignoring is friendlier; rejecting is safer when a client could think it succeeded.
- **Unknown request fields:** ignore or reject (`strict`). Rejecting catches typos but makes adding a field a client-breaking change on the request side; choose and state it.

## Errors: RFC 9457 problem details

Use one error shape for every endpoint and every failure, including 404s from the router, 405s, 401s from middleware and unhandled 500s from the framework. RFC 9457 (July 2023, obsoletes RFC 7807) defines `application/problem+json`:

```json
{
  "type": "https://api.example.com/problems/validation-error",
  "title": "Request validation failed",
  "status": 422,
  "detail": "2 fields are invalid.",
  "instance": "/orders",
  "errors": [
    { "pointer": "/items/0/quantity", "code": "min", "message": "Must be at least 1" }
  ],
  "request_id": "req_8f3a"
}
```

- Standard members: `type` (a URI identifying the problem kind; the stable key clients branch on), `title` (short, same for every occurrence), `status`, `detail` (this occurrence), `instance`. Extension members (`errors`, `request_id`, `retry_after`) are allowed and expected.
- **Clients branch on `type` (or a stable code), never on `message` text.** Messages may change and be localised.
- Give field errors a machine-readable location (JSON Pointer like `/items/0/quantity`, or a parameter name) plus a code and message.
- Include a **request/correlation ID** in the body and as a response header so support and `observability` can find the trace.
- Document each `type` in a table: status, when it occurs, whether retry can help.
- **No internals:** no stack traces, SQL, file paths, library names or, for auth failures, anything revealing whether an account exists (`api-security.md`). Detailed context goes to logs.
- Validation errors should list **all** problems found, not just the first, where practical.
- If you choose a custom envelope instead (`{ "error": { "code", "message" } }`), the same rules apply; RFC 9457 simply gives tooling and clients a standard to rely on.

## Pagination

Every endpoint returning a collection that can grow is paginated, with a **default and a maximum page size** enforced by the server. Unbounded lists are both a performance and a resource-exhaustion problem.

| Style | How | Good for | Problems |
|-------|-----|----------|----------|
| Offset/limit (`?offset=40&limit=20`) or page number | Skip N rows | Small, mostly static data; jump-to-page UIs; simple | Rows are skipped or repeated when data changes between requests; deep offsets get slow; `total` counts can be expensive |
| Cursor / keyset (`?after=<cursor>&limit=20`) | Continue after the last item seen | Feeds, large or frequently changing data, exports | No random page jumps; needs a stable, **unique** sort (add the ID as a tiebreaker) |

- Cursors are **opaque** to clients (encode and, if they could be tampered with in ways that matter, sign). Don't document the contents, so you can change them.
- The response says whether more exists (`next_cursor` null at the end, or `has_more`). Don't make clients guess from a short page.
- A `total` count is a feature to opt into (`?include_total=true`) when it is costly; approximate counts are acceptable if stated.
- Pagination links via the `Link` header (RFC 8288, `rel="next"`) or body fields; choose one.
- Pagination must not change authorization: the cursor can't be used to read beyond the caller's scope.

## Filtering, sorting, searching, selection

- **Filtering:** simple equality as query parameters (`?status=pending&customer_id=...`); ranges as `created_after`/`created_before` or `created[gte]`. Pick one grammar. Whitelist filterable fields; an arbitrary filter language lets callers run expensive or sensitive queries.
- **Sorting:** `?sort=-created_at,name` (prefix for descending). Whitelist sortable fields that have indexes; default sort is documented and stable.
- **Search:** `?q=` with documented behaviour (fields, matching, ranking).
- **Sparse fields / expansion:** `?fields=id,status` and `?expand=customer` reduce payloads. Only add if consumers need them; each is a contract to maintain and a path for exposing properties (`api-security.md`).
- Repeated parameters vs comma lists: choose one and state how to escape.
- Unknown query parameters: ignore or 400 (state which). Typos silently ignored return unfiltered data, which can look like a security bug.

## Partial updates

See `resources.md` for PUT vs PATCH. Whatever is chosen, define:

- What happens to omitted fields, `null`, empty strings and empty arrays.
- Whether nested objects merge or replace (Merge Patch merges objects but replaces arrays wholesale).
- Which fields are immutable (return an error naming the field, not a silent no-op).
- Concurrency control for updates (`If-Match`; `reliability.md`).

## Content negotiation and formats

- JSON (`application/json`, problem bodies as `application/problem+json`) with UTF-8. Return `Content-Type` accurately; clients and security tooling rely on it.
- Reject unsupported request content types with 415; never guess a body's format.
- Set `X-Content-Type-Options: nosniff` and correct types for any file you serve.
- Compression, ETags and `Cache-Control` are in `reliability.md`.

## Anti-patterns

- 200 for errors; different error shapes by endpoint or by layer (router vs handler)
- Clients forced to parse message strings
- Floats for money; dates as ambiguous strings (`01/02/2026`) or mixed formats
- Bare array responses; lists without a maximum page size
- Integer IDs in JSON for 64-bit values
- Enums treated as closed, so adding a value breaks clients
- Returning the database row; documenting only the happy path
- Echoing raw internal errors to clients
