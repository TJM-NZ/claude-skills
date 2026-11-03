# Business Logic and Concurrency

Flaws where every individual call is "valid" but the sequence or timing lets someone abuse the system. Scanners can't find these; reading the invariants can.

## Method

For each state-changing operation (purchase, transfer, redeem, refund, invite, upgrade, delete), write down its **invariants**, for example "a balance never goes negative", "a coupon is used once per order", "only an unpaid order can be cancelled", "a refund never exceeds the payment". Then check whether the code enforces each invariant **on the server**, **atomically**, and **under concurrency and replay**.

## Race conditions and check-then-act (CWE-362, CWE-367)

- Read a value, decide, then write it back (balance, stock, quota, coupon use, rate-limit counters) without a lock, transaction or atomic operation.
- Duplicate requests sent at once both pass the check.
- Fix: a single atomic update (`UPDATE ... SET balance = balance - ? WHERE balance >= ?`), a transaction with the right isolation or row locks, unique constraints, or an idempotency key.
- Files: check-then-open patterns (TOCTOU); create with exclusive flags instead.

## Trusting client-supplied values

- Price, discount, quantity, currency, user ID, role or status taken from the request or hidden form fields.
- Negative or zero quantities, values past limits, decimals where integers are expected.
- Fix: the server looks up prices and totals; validate ranges; derive identity from the session.

## Workflow and state-machine bypass

- A later step can be called directly without completing earlier ones (skip payment, skip verification, skip approval).
- A resource can move to a state it shouldn't (cancelled to shipped, free to premium) via a generic update endpoint.
- Fix: model valid transitions explicitly and enforce them on the server for every route.

## Replay and idempotency

- Webhooks, payment callbacks and form submissions processed twice.
- Tokens and links usable more than once, or after they should expire.
- Fix: idempotency keys or unique event IDs, single-use tokens, timestamp checks (`web-api.md`).

## Limits and abuse

- No cap on refunds, credits, invitations, promo redemptions, free trials or referral rewards; self-referral loops.
- Expensive or message-sending operations with no per-user budget.
- Enumeration through predictable codes or IDs.

## Numeric and precision issues (CWE-190, CWE-681)

- Money in floating point; integer overflow or truncation; rounding that lets amounts be split to dodge limits.
- Fix: integer minor units or decimal types; checked arithmetic.

## Time-based logic

Expiry computed on the client, time zones and daylight saving errors, and tokens that never expire.

## Background jobs and privilege

Jobs that run with broader privileges than the user who triggered them, or that don't re-check authorisation when they execute later.

## Resource exhaustion

Unbounded loops, recursion, uploads, archive extraction (zip bombs), pagination or batch sizes (see `perf-check` for the performance angle).

## Reporting

CWE-362, CWE-367, CWE-639, CWE-840 (business logic errors), CWE-799 (interaction frequency), under OWASP Insecure Design or Broken Access Control (verify the edition). Describe the scenario in prose: the sequence of requests and what the attacker gains.
