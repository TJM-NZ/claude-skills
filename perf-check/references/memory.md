# Memory

Memory problems show up as rising RSS, out-of-memory kills, long garbage-collection pauses, or serverless functions hitting their memory limit. Static reading finds candidates; confirm with measurement.

## Leaks and unbounded growth

Look for:

- Module-level or long-lived collections (maps, arrays, sets, caches) that are added to per request, user or event and never pruned.
- Event listeners, subscriptions, intervals, observers and sockets registered without a matching removal (missing `useEffect` cleanup, `removeEventListener`, `clearInterval`, `unsubscribe`, `close`).
- Closures or callbacks that keep large objects alive after they are needed.
- Queues, buffers, logs or history lists with no size cap.
- Global state that accumulates (per-session data stored in process memory on a long-lived server).
- Handles not released: files, streams, database clients, HTTP agents created per request.

Fix: bound the collection (size or TTL, LRU), clean up on teardown, release handles in `finally`, key long-lived data by something finite.
Verify: take two heap snapshots under steady load and diff them, or chart RSS over time. A steady climb that never plateaus is a leak. A sawtooth that returns to baseline is not.

## Large data held in memory

Look for: reading whole files, exports, uploads or large query results into memory; building giant arrays before returning; loading a full table to filter in code; base64-encoding large binaries.

Fix: stream or process in chunks, paginate, filter in the database, pass references instead of copies.
Severity: High to Critical when input size is user-controlled, since one large request can take the process down.

## Allocation in hot paths

Look for: large objects or arrays created per request or per frame; repeated copies of big structures; building large strings by concatenation in a loop.

Fix: reuse buffers or objects, mutate in place where safe, avoid redundant copies. Only report if the path is hot.

## Runtime limits

Check for default heap or container limits that don't match the workload (Node `--max-old-space-size`, JVM `-Xmx`, container memory limits, serverless memory settings). A function at its memory limit may also be CPU-throttled on platforms that scale CPU with memory.
