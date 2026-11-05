# Method: Journeys and Unhappy Paths

## Pick the journeys

A journey is something a person wants done, end to end. List the few that define the product, in this order of importance:

1. **First value:** from landing or signup to the first moment the product is useful.
2. **The core task:** what users come back to do.
3. **Money or commitment:** purchase, upgrade, submission, publish.
4. **Recovery:** forgot password, failed payment, edit or undo a mistake, resume an interrupted task.
5. **Exit:** cancel, delete account, export data.
6. **Operator journeys** where relevant: an admin approves, a support agent refunds, a job processes an import.

Sources for the list: routes and screens, README, onboarding copy, analytics events, tests (E2E tests name journeys), and the user. State the list and ask for corrections; don't audit every route in the app.

## Map each journey

For every step write: what the user sees and does -> the route/screen -> the state it reads and writes -> the data calls or backend processes it triggers -> where it goes next. Include entry points other than the intended one (deep link, email link, notification, search result, bookmark, a shared URL).

Count: steps to first value; steps to the core action from the home screen; places the same action can be started from.

## Unhappy-path checklist

Walk every journey against these. Most workflow defects live here.

| Event | Ask |
|-------|-----|
| **Back button / browser back** | Does it leave a sane state, replay a submission, or trap the user in a redirect loop? |
| **Refresh or reopen mid-journey** | Is progress kept (URL, server draft, storage), or lost? |
| **Deep link / email link while logged out** | After login, does the user land where the link pointed, or on a generic home? |
| **Session expiry mid-task** | Is input preserved? Is the redirect to login followed by a return? |
| **Double submit / double click** | One effect or two? (see `backend-workflows.md`) |
| **Slow or failed request** | Visible pending state, error with a way forward, retry without re-entering data? |
| **Empty state** | First-time user with no data: what is shown and what is the next action? |
| **Validation error** | Input preserved, errors next to fields, focus moved, nothing cleared? |
| **Permission denied** | Explained, with a route to get access, or a blank page or silent redirect? |
| **Not found / deleted item** | Useful message and navigation, or a crash/blank? |
| **Abandon and return days later** | Is the half-finished thing resumable, expired with notice, or confusing? |
| **Two tabs / two devices** | Does one overwrite or desynchronise the other? |
| **Undo / cancel / change of mind** | Possible, discoverable, and consistent about what it reverts? |
| **Concurrent change by someone else** | Detected and explained, or silently lost? |

## Evidence rules

- Follow the real path in code: route table, guard/middleware, loader/handler, state reads and writes, next navigation. Confirm each hop before reporting.
- A grep hit is a lead, not a finding (for example, `redirect(` appearing twice is not a redirect loop until you see the conditions).
- Distinguish what the framework does for you (preserving scroll, restoring form state, return-to after login in some auth libraries) from what you can see in code. Check the framework docs and mark Likely when unsure.
- For things only visible running (a flash of wrong content, a back-button trap), say the finding is from code reading and give the exact steps to reproduce.
- Prefer a user-level description: "a user who refreshes on step 3 of checkout returns to step 1 with an empty cart in state."

## Handing off

Don't absorb neighbouring skills' work; record it in one line each:
- Sequential awaits, N+1, over-fetching, bundle size: `perf-check`.
- Duplicated code, tangled modules, business logic inside components, dead code and unused routes as clean-up: `refactor`. (A dead end the user can *reach* is yours; unreachable code is `refactor`'s.)
- A bug in a function: `technical-review`.
- Layout, hierarchy, interaction quality, microcopy: `design`, `de-slop`.
- Keyboard, focus after navigation, announcements for route changes: `accessibility`.
- Retries, timeouts, partial failure handling beyond the user-visible effect: `resilience`.

## Reporting rules

- Lead with the journey and the user's experience, then the code.
- Recommend the smallest change that repairs the journey. Propose a redesign only when the journey cannot be repaired by local changes, and say so.
- Where the fix changes what users see (removing a step, merging screens), mark it as a product decision for the owner.
- Praise specific things that work (a draft that persists, a clear return-to); it tells the owner what not to touch.
