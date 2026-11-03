# Compute

CPU cost on paths that run per request, per render, per item or per event. Skip code that runs once at startup or over small, bounded input. State the input size at which each issue starts to matter.

## Nested iteration

Look for: a loop inside a loop, or `.find` / `.filter` / `.includes` / `in list` inside a loop over another collection (O(n·m)).

Fix: build a `Map`/`Set`/dict once, then look up in O(1). Confirm both collections can grow; two lists of five items are fine.

## Repeated work in a loop

Look for: sorting, filtering or parsing inside a loop; spreading or copying a growing array/object on each iteration (`reduce` with `{...acc}` is O(n²)); string concatenation building large output; recomputing the same value every iteration.

Fix: hoist invariant work out, mutate an accumulator, join once, sort once.

## Regular expressions

Look for: patterns with nested quantifiers or overlapping alternation (`(a+)+`, `(.*)*`) run on user input, which can backtrack catastrophically and hang a request (ReDoS); regexes compiled inside loops or per call.

Fix: simplify or anchor the pattern, bound the input length, precompile once, use a linear-time engine where available.
Severity: Critical when reachable with user input, because it can stall the whole process.

## Parsing and serialisation

Look for: the same large JSON/XML/CSV parsed repeatedly; parse then stringify round trips only to copy; serialising whole objects when a few fields are needed; very large payloads parsed synchronously in a request handler.

Fix: parse once and pass the result, stream or chunk large inputs, send projections.

## Expensive objects rebuilt per call

Look for: formatters, compiled templates, schema validators, HTTP clients, `Intl`/locale objects, or regex objects constructed inside handlers or render functions.

Fix: construct once at module or app scope and reuse.

## Hashing, crypto and heavy transforms

Look for: synchronous hashing or compression of large data in a request handler; image, PDF or video processing inside the request path.

Fix: use async variants or a worker pool; move heavy work to a background job and respond early (`concurrency.md`).
Note: deliberately slow password hashing (bcrypt, argon2, scrypt) is by design. Don't suggest weakening it; only make sure it doesn't block the event loop.

## Sorting and large collections

Look for: sorting a full dataset to take the top few; sorting on every render or request when the data hasn't changed; sorting in application code what the database could return ordered.

Fix: partial selection or heap for top-k, memoise by input, `ORDER BY ... LIMIT` in the database.
