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

## Database operations (live database)

Code reading can't see these. Check them only when the user gives database access or output, otherwise list them under "Needs measurement". Examples are PostgreSQL; other engines have equivalents (slow query log, lock views, vacuum or compaction stats). Never run queries against a database you weren't pointed at.

- **Which queries cost the most:** `pg_stat_statements` ranks by `total_exec_time` (frequency times cost), then `mean_exec_time`, `calls`, `rows`, `shared_blks_read`. It must be in `shared_preload_libraries` (restart needed) and created with `CREATE EXTENSION`; if it is missing, say so and recommend it. Time columns for block reads and writes stay zero unless `track_io_timing` is enabled. Fix the top of the total-time list first; a slow query called twice a day matters less than a fast one called a million times.
- **Dead rows and bloat:** updates and deletes leave old row versions until vacuum reclaims them. Check `pg_stat_user_tables` for high `n_dead_tup` against `n_live_tup` and an old `last_autovacuum`. Plain `VACUUM` does not return space to the OS; the docs' goal is to vacuum often enough to avoid `VACUUM FULL`, which takes an exclusive lock. Heavily updated tables may need per-table autovacuum settings.
- **Open transactions block cleanup:** sessions in `idle in transaction` (`pg_stat_activity.state`, with `xact_start`) hold locks and stop vacuum removing recently dead rows. Look for them, then find the code path (usually a network call or slow work inside a transaction, see above). Guard with `idle_in_transaction_session_timeout` (default 0, off).
- **Lock waits:** `pg_stat_activity.wait_event_type` and `wait_event`; they are independent of `state`, so an active query may or may not be waiting. Lock waits are unbounded by default, so a migration's `ACCESS EXCLUSIVE` lock (many `ALTER TABLE` forms) stalls everything behind it. Recommend `lock_timeout` for migrations and `statement_timeout` set per role or session, not globally in `postgresql.conf`.
- **Transaction ID wraparound:** the database warns when oldest XIDs are 100 million from the limit and refuses new transaction IDs below 3 million. If anyone reports those messages, treat as Critical: end long-open transactions, then vacuum.
- **Pooler mode:** in PgBouncer transaction pooling, a server connection belongs to a client only for one transaction, which multiplexes many clients over few connections but breaks session state: `SET`/`RESET`, `LISTEN`, session advisory locks, `PREPARE`/`DEALLOCATE`, `WITH HOLD` cursors, and non-`ON COMMIT DROP` temp tables. Protocol-level prepared statements work only if `max_prepared_statements` is non-zero. Check the app and ORM for these before recommending it (serverless functions and many instances are the usual reason). PgBouncer defaults: pool_mode `session`, `default_pool_size` 20 per user/database pair, `max_client_conn` 100. The docs give no pool-size formula; size from `max_connections` across all instances and measure queueing.
- **Read replicas:** long queries on a standby are cancelled when replay conflicts with them (`max_standby_streaming_delay`); `hot_standby_feedback` avoids that but delays cleanup on the primary and can bloat tables. Pick per purpose: low delay for a failover standby, long delay or feedback for a reporting replica. Also check replication lag where reads must be fresh, and that read-after-write paths don't go to a replica.
