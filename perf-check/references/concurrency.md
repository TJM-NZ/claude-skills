# Concurrency and Waiting

Time spent waiting in series, or blocking a thread that others need. Applies to async runtimes (Node, Python asyncio, .NET), threaded servers and worker pools.

## Sequential independent calls

Look for: consecutive `await` / blocking calls where the second doesn't use the first's result (queries, HTTP calls, file reads).

Fix: run together (`Promise.all`, `asyncio.gather`, `errgroup`, parallel futures). Apply a concurrency limit when the number of items is variable, since unbounded parallelism can exhaust connections or trip upstream rate limits.
Cost to behaviour: none, unless failure handling changes. Decide whether one failure should cancel the rest.
Verify: total time becomes the slowest call, not the sum.

## Blocking the event loop or worker

Look for: synchronous file, network or subprocess calls in request handlers (`readFileSync`, `execSync`, `requests.get` inside `async def`, blocking DB drivers in an async server); long CPU loops in a handler.

Fix: async equivalents, read-once-at-startup for static files, a thread or process pool for CPU-bound work (`worker_threads`, `run_in_executor`, a job queue).
Severity: High to Critical, since one blocked request stalls every other request on that loop.

## Slow work in the request path

Look for: emails, report generation, image or video processing, third-party webhooks and fan-out calls awaited before responding.

Fix: respond fast, queue the work to a background job, and report progress or completion separately. Needs retry and failure handling (see `resilience`).

## Large responses

Look for: building a whole large result in memory before sending; exports and downloads that load every row first.

Fix: stream or paginate the response so the first byte goes out early and memory stays flat.

## Polling

Look for: frequent timers calling an endpoint to check for changes; many clients polling the same resource.

Fix: server push (SSE, WebSocket), webhooks, or longer intervals with conditional requests (`ETag`/`If-None-Match`). Weigh the added infrastructure.

## Queues and saturation

Look for: unbounded in-memory queues or task lists; worker pools smaller than the concurrent load; retry loops that amplify load when a dependency is slow.

Fix: bounded queues with backpressure, size pools from measured concurrency, backoff on retries. A growing queue is the clearest sign of saturation.
