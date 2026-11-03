# Data Access

Database and remote-data cost is usually the largest share of request time. Check scale first: look at seeds, migrations, analytics or limits to learn how big each table and collection gets. A pattern on a table that stays at 50 rows is Low.

Grep patterns are starting points only. Read the surrounding code before reporting.

## Query in a loop (N+1)

Look for: a query, ORM call, or remote API call inside `for`/`map`/`forEach`/list comprehensions; lazy-loaded relations accessed per item; GraphQL resolvers that fetch per parent; per-item `await` of a client call.

Fix: batch (`WHERE id IN (...)`), join or eager-load the relation, a dataloader for resolvers, or fetch once and index in memory.
Verify: count queries per request (query log or ORM debug) with 1 item and with 100; linear growth confirms it.

## Missing or wrong indexes

Look for: foreign key columns with no index; columns used in `WHERE`, `JOIN`, `ORDER BY` or `GROUP BY` that no index covers; composite indexes in the wrong column order for the query; functions or casts on an indexed column (`LOWER(email)`, `col::text`), which stop the index being used; leading-wildcard `LIKE '%x'`.

Fix: add the index that matches the real query, or rewrite the predicate so it can use one. Weigh the cost: every index slows writes and uses space, so don't index small or write-heavy tables by reflex.
Verify: `EXPLAIN (ANALYZE)` shows a sequential scan or sort on a large table before, an index scan after.

## Over-fetching

Look for: `SELECT *` or full-entity loads where the caller uses a few fields; large text, JSON or blob columns fetched in list views; relations loaded and never read.

Fix: select the needed columns or a projection; split heavy columns into a detail query.

## Unbounded and deep pagination

Look for: list endpoints with no `LIMIT` or page size cap; `OFFSET` over large tables (cost grows with the offset); `COUNT(*)` on a large table for every page.

Fix: cap page size; keyset (cursor) pagination for deep lists; approximate or cached counts where exactness isn't needed.

## Repeated aggregation

Look for: totals, counts, leaderboards or dashboards recomputed per request over large tables.

Fix: precompute (materialised view, counter column, scheduled job) with a stated freshness; see `caching.md`.

## Write patterns

Look for: row-by-row inserts or updates in a loop; read-then-write where an upsert or atomic update works; a commit per row on bulk imports.

Fix: batch inserts, `INSERT ... ON CONFLICT` or the equivalent, bulk operations, one transaction per batch.

## Connections and pooling

Look for: a new client or connection per request; no pool settings; pool size larger than the database allows across all instances; serverless functions each opening direct connections.

Fix: shared pooled client, sensible pool size, an external pooler for serverless. Exhausted pools are a Critical failure mode: saturation shows as queued requests and timeouts.

## Transactions and locks

Look for: long transactions that include network calls or slow work; broad `SELECT ... FOR UPDATE`; inconsistent lock ordering across code paths (deadlocks); hot rows updated by every request (a single counter).

Fix: shrink the transaction to the database work, move external calls outside it, order locks consistently, shard or batch hot counters.
