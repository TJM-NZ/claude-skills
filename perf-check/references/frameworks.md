# Framework Notes

Read only the sections for the stack you detected. Behaviour changes between versions: check the installed version's documentation before asserting a default.

## Next.js (App Router)

- **Static vs dynamic rendering.** A route silently becomes dynamic (rendered per request) when it uses `cookies()`, `headers()`, `searchParams`, `noStore()`/`unstable_noStore`, `export const dynamic = 'force-dynamic'`, or an uncached `fetch`. For each, ask whether the output really differs per request. Fix: static or ISR (`revalidate`), `generateStaticParams` for finite param sets, move auth checks to middleware, fetch personalised data client-side after a static shell.
- **`fetch` caching defaults differ by Next.js version.** Set explicit intent (`next: { revalidate: N }` or `cache: 'force-cache' | 'no-store'`) rather than relying on defaults.
- **`revalidate` values** left at 0 or 1 from debugging; prefer on-demand revalidation (`revalidatePath`, `revalidateTag`) for event-driven freshness.
- **Client boundaries.** `"use client"` on components with no interactivity ships their JS for nothing; data fetching in `useEffect` where a Server Component could fetch.
- **Assets.** `next/image` for images, `next/dynamic` for heavy client components, `next/font`. Check `optimizePackageImports` for barrel-heavy libraries.
- **Route handlers.** Public GET handlers with no `Cache-Control`.

## Vercel and similar serverless platforms

- Every uncached request is a function invocation: caching on stable public responses cuts cost directly. Check cache-status headers on responses.
- Per-invocation database connections: use pooling.
- Cold starts grow with bundle size and heavy module-level initialisation; keep top-level imports lean.
- Memory setting also changes CPU allocation.

## React (any framework)

- `useMemo`, `useCallback` and `React.memo` help only when a profiled re-render or computation is expensive. Their cost is complexity and the comparison itself.
- Common real causes: state too high, one fast-changing context for everything, missing or unstable `key`s, derived data recomputed in render.
- Effects: missing cleanup (`memory.md`), fetch-in-effect waterfalls.

## ORMs

| ORM | Watch for |
|-----|-----------|
| Prisma | `findMany` without `take`/`select`; `include` inside loops; relation loading per item |
| Drizzle | Missing column selection; relation queries in loops |
| SQLAlchemy | Lazy relationship access in loops (use `selectinload`/`joinedload`); session scope |
| Django | Missing `select_related`/`prefetch_related`; `.count()` or `len(queryset)` in loops; `.all()` in templates |
| ActiveRecord | Missing `includes`; callbacks that query; `.count` vs `.size` |
| GORM / Go `database/sql` | Missing `Preload` or batching; unclosed rows (`rows.Close()`); pool settings |
| TypeORM / Sequelize | Eager relations on every query; `find` without `select`/`limit` |

## Runtimes

- **Node:** one thread runs JS. Blocking work stalls all requests; use `worker_threads` or a queue. Watch heap limits.
- **Python:** the GIL limits CPU parallelism in threads; use processes for CPU work. In `asyncio`, one blocking call blocks the loop.
- **Go:** goroutine leaks (blocked sends or receives, missing context cancellation), unbounded goroutine spawning, unclosed response bodies.
- **JVM:** thread pool sizing, blocking I/O on request threads, GC pressure from large allocations.
