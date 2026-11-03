# Method: Failure Modes and the Dependency Map

## How dependencies fail

A dependency rarely fails by returning a clean error. Rank the failure modes by how dangerous they are:

| Failure | Looks like | Why it is dangerous |
|---------|-----------|--------------------|
| **Slow** | Responses take 30 s instead of 30 ms | Callers wait, hold threads, connections and memory; capacity drains; the *caller* goes down |
| **Hung** | Connection accepted, no reply | Same as slow, with no error ever surfacing |
| **Overloaded** | Intermittent 429/503, rising latency | Retries add load and keep it overloaded |
| **Down** | Connection refused, DNS failure | Fast failure; usually the easiest case, if handled |
| **Wrong** | 200 with malformed, partial or stale data | Passes through every check; corrupts downstream state |
| **Partial** | Some instances, some regions, some endpoints | Health checks and retries behave unevenly |

A call with no timeout turns "slow" into "everything is down". Most findings come from that chain: slow dependency, no timeout, resources exhausted, unrelated features fail.

## The dependency map

For each outbound call, record:

| Field | Question |
|-------|----------|
| Dependency | Database, cache, queue, internal service, third-party API, filesystem, DNS |
| Path | User-facing request, background job, startup, cron? |
| Criticality | Can the feature work without it? Can the whole service? |
| Timeout | Set explicitly? Value vs. what the caller can afford? |
| Retry | Is it retried? By whom (this code, SDK, proxy, queue)? Safe to repeat? |
| Isolation | Does it share a pool, thread or worker set with unrelated work? |
| Fallback | What does the user see if it fails? |

Check **who else retries**. The HTTP client, the SDK, the service mesh/proxy and the queue may each retry independently, and the multiplication is invisible from any one file.

## Criticality tiers

- **Hard dependency on the critical path:** the primary database, authentication. When it fails, the request fails. The goal is to fail fast and clearly, protect the rest of the system, and recover automatically.
- **Soft dependency:** recommendations, analytics, notifications, enrichment. The feature should degrade or be skipped, never block or error the page.
- **Deferred dependency:** work that can happen later (email, webhooks out, indexing). Put it behind a durable queue so the user path doesn't depend on it at all.

## Evidence rules

- Know the library default before reporting. Examples worth confirming per version: some HTTP clients have **no** default timeout; some database drivers wait indefinitely for a pool connection; some SDKs retry by default; many ORMs do not enforce a statement timeout. Check the installed version's documentation rather than assuming.
- Config can live outside code (proxy, ingress, service mesh, database `statement_timeout`, client defaults set once in a shared wrapper). Search for the shared wrapper before reporting each call site.
- A control that exists but is wrong (a 120 s timeout on a 2 s user request, a retry on a 4xx) is a finding; report the value.
- Distinguish a pattern that is unsafe in theory from one that is on a live path. Name the path.

## Reporting rules

- State the failure mode and the spread in one sentence: "If the pricing API hangs, every checkout request holds a worker until the platform timeout, so one slow dependency blocks all checkouts."
- Recommend a **value or policy**, not just "add a timeout". Derive timeouts from the caller's own budget: a user-facing request with a 5 s budget can't wait 30 s on a dependency, and a call sequence must fit inside the total.
- Prefer one shared client or wrapper with policy over per-call-site fixes.
- Don't recommend a library the project doesn't need. Often a config setting is enough.
