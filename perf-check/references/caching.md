# Caching

Caching trades freshness and memory for speed. Every cache finding must state the **TTL or invalidation trigger** and the **staleness the user would see**. If you can't, mark it Suspected.

## When caching is worth it

| Factor | Cache if |
|--------|----------|
| Cost to compute or fetch | High (query, API call, render) |
| Read to write ratio | Reads far outnumber changes |
| Staleness tolerance | Seconds or minutes of old data is acceptable |
| Shared across users | Same answer for many callers |

Per-user or permission-dependent responses must never go into a shared or public cache.

## Layers

| Layer | Examples |
|-------|----------|
| In-process | memoised function, module-level map with a size bound |
| Shared store | Redis or Memcached for query results and computed views |
| HTTP | `Cache-Control`, `ETag`, `Last-Modified`, `stale-while-revalidate` |
| CDN | `s-maxage` on public responses, cached static assets |
| Build time | static generation, precomputed files |

## Findings

**Repeated identical work.** Same query, API call or computation run multiple times per request or on every request with the same inputs. Fix: memoise per request, or cache with a TTL.

**Public, stable responses with no cache headers.** List, config or content endpoints identical for all callers that hit the origin each time. Fix: `Cache-Control: public, max-age/s-maxage`, with `stale-while-revalidate` where brief staleness is fine. Confirm nothing in the response depends on cookies, auth or user ID first.

**Caching disabled and never revisited.** `no-store`, `cache: 'no-cache'`, TTL of 0 or 1 second, left from debugging. Fix: set the TTL to the data's real change rate, or invalidate on write.

**Static assets without long-lived caching.** Fingerprinted JS/CSS/images served with short or no max-age. Fix: long `max-age` plus `immutable` for content-hashed files.

**Conditional requests missing.** Large, rarely changing payloads served in full every time. Fix: `ETag` or `Last-Modified` so clients get `304`.

**Cache misuse (report these as risks):**
- Unbounded in-memory cache or map keyed by user, request or input: a memory leak (`memory.md`).
- Keys missing a parameter that changes the result: wrong data served.
- Stampede: many requests recompute the same expired entry at once. Fix: request coalescing, jittered TTLs, serve stale while refreshing.
- No invalidation path after writes: users see old data after saving.

Cost to behaviour is staleness up to the TTL. State it, e.g. "prices may be up to 5 minutes old".
