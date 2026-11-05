# Backend Workflows

Multi-step processes that continue after the request returns or span several systems: order fulfilment, signup and verification, imports, approvals, billing cycles, webhook-driven flows, data pipelines, scheduled jobs. The question is: **can this process end half-done, repeat itself, or leave the user in the dark?**

This module follows a journey into the backend. Failure handling mechanics (timeouts, retries, circuit breakers) are `resilience`; constraints and idempotent writes are `data-validation/integrity.md`. Here the focus is the shape and visibility of the process.

## Search patterns

```bash
# Queues, jobs, schedulers, workflow engines
grep -rniE "bull(mq)?|bee-queue|sidekiq|resque|celery|rq\b|dramatiq|huey|kafka|rabbit|amqp|sqs|sns|pubsub|nats|cron|schedule|temporal|inngest|trigger\.dev|workflow|step functions|airflow|prefect|dagster|apscheduler|node-cron|agenda" package.json pyproject.toml requirements*.txt Gemfile go.mod pom.xml 2>/dev/null | head
grep -rnE "queue\.(add|enqueue|publish|send)|\.delay\(|\.apply_async|perform_(later|async)|enqueue|publish\(|emit\(|setTimeout\(|cron\.|schedule\." --include="*.ts" --include="*.js" --include="*.py" --include="*.rb" --include="*.go" --include="*.java" . | grep -v node_modules | head -40
# Webhooks / callbacks
grep -rniE "webhook|callback|ipn|notify_url|event_type|stripe-signature|x-hub-signature" --include="*.ts" --include="*.js" --include="*.py" --include="*.rb" --include="*.go" . | grep -v node_modules | head -20
# Status and state fields
grep -rnE "status\s*[:=]|state\s*[:=]|\.status\b|enum .*Status|Status\s*=\s*\{|class .*Status|CHECK \(status" --include="*.ts" --include="*.js" --include="*.py" --include="*.rb" --include="*.prisma" --include="*.sql" --include="*.java" . | grep -v node_modules | head -30
# Multi-step handlers (several side effects in one function)
grep -rnE "sendEmail|send_mail|charge|createPayment|notify|publish|webhook|upload|createUser|create_invoice" --include="*.ts" --include="*.js" --include="*.py" --include="*.rb" . | grep -v node_modules | head -30
# Notifications to the user about progress
grep -rniE "notify|notification|email.*(status|complete|fail)|progress|polling|websocket|sse|EventSource|pusher|socket\.io" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.py" . | grep -v node_modules | head -20
```

## Checks

### Make the process explicit
List each workflow's steps, the side effects of each (database writes, emails, charges, external calls, files, events), the states between steps, and the terminal states. Check the code matches:
- States are an **explicit, finite set** (an enum or table), not inferred from combinations of nullable columns or booleans (`is_paid && !is_shipped && !is_cancelled`).
- **Allowed transitions** are enforced in one place (`data-validation/business-rules.md`), and every writer uses it (endpoints, jobs, webhooks, admin tools).
- Every state has an **exit**: success, failure, cancel or timeout. Look for states nothing moves out of (stuck `processing`), and for jobs that crash leaving the record in an intermediate state forever.
- **Terminal states** are really terminal; reopening is an explicit, audited transition.

### Half-done is a state, not an accident
Steps that touch more than one system cannot be atomic. For each pair of side effects, ask what the user and data look like if the process stops between them (crash, deploy, dependency down):
- Charged but no order; order but no email; record created but file upload failed; account created but welcome job lost.
- Fixes: do the **authoritative write first** and make the rest follow from it; **outbox** (write the event in the same transaction, publish afterwards); **retry the remaining steps** idempotently until done; **compensate** (refund, release stock, delete the orphan) when a later step fails for good; a **reconciliation job** that finds records stuck in intermediate states and completes or reverses them.
- Each intermediate state is visible: marked `pending`, with a timestamp, so stuck work can be found by query and alerted on (`observability`).

### Repeats and ordering
Work that can run twice (retry, redelivered message, double click, replayed webhook, overlapping cron runs) must have one effect; events can also arrive **out of order** (a "cancelled" event before the "created" event; a delayed "paid" after "refunded").
- Deduplicate by a stable operation or event ID (`data-validation/integrity.md`).
- Make handlers check the **current state** before acting (apply an event only if it moves the entity forward) rather than assuming order.
- Scheduled jobs prevent overlapping runs (lock or lease) and handle a missed run (what if it didn't run yesterday: catch up, or skip?).
- Fan-out jobs process items independently so one bad item doesn't block or silently drop the rest, and report a summary of successes and failures.

### Webhooks and external callbacks
- Respond quickly, then process asynchronously; persist the raw event first so nothing is lost if processing fails.
- Verify authenticity (`security-audit`); tolerate duplicates and out-of-order delivery; unknown event types are ignored and logged, not errors.
- The provider's event is the source of truth for external state (payment captured, subscription cancelled); the redirect back from the provider only means the user returned. A flow that marks success when the user lands on a "thank you" page, rather than on the confirmed event, can give goods for unpaid orders or show failure for a payment that completed.
- Provide a way to replay or resync an entity from the provider when events are missed.

### Time-based behaviour
Expiry (invitations, reservations, carts, trials, links), reminders, retries with delays and scheduled changes: who triggers them and what happens if the trigger is late or never fires? Expiry should be enforced **at use** (check the timestamp when the link is clicked), with the job only tidying up. Trial and billing transitions are explicit states with owners, not side effects of a cron.

### Long-running work and user visibility
The user who started a long operation (import, export, report, video processing, AI generation) needs:
- immediate acknowledgement with an ID or status page,
- visible progress or at least state (queued, running, failed, done) that survives leaving the page,
- a result they can retrieve later (a notification, an email, a list of jobs),
- a clear failure message with a next step (retry, fix the file, contact),
- cancellation if the work is costly.
Silence between "submitted" and "done", or a result delivered only if the tab stays open, is a `HIDDEN` finding.

### Human and operator steps
Approvals, reviews, moderation and support actions are part of the workflow: who is notified, what if nobody acts (timeouts, reminders, escalation), can the decision be changed, and is it recorded with who and when? Operators get a way to inspect and unstick a workflow instance (see state, retry a step, force a transition) with an audit trail, rather than editing the database.

### Ownership and coupling
- One module owns each workflow's state; other code asks it to transition rather than writing status columns directly.
- Steps that are sequenced by one service calling the next directly are fragile; events or a workflow engine make order and retries explicit. Recommend an engine only where the process is long-running, has many steps or needs durable timers; a small, well-tested state machine plus a job queue is usually enough.
- Two implementations of the same process (an old synchronous path and a new job-based path) coexisting cause divergent results; converge them.

### Testing the workflow
Each workflow has tests for: the normal path, a failure at each step, duplicate delivery, out-of-order events, a late or missing trigger, and a stuck-state reconciliation (`testing`, `resilience`).

## Anti-patterns

- Status inferred from a mix of booleans and nullable timestamps
- A handler doing charge, email, stock update and webhook call in sequence with no record of progress
- Marking an order paid when the user returns from the payment page
- Event handlers assuming events arrive once and in order
- Cron job with no overlap lock and no record of its last successful run
- Long operation with no status, or progress that lives only in the browser tab
- "Processing" records that nothing ever finalises
- Operators fixing stuck workflows with ad-hoc SQL
