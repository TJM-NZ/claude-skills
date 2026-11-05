# Stack Notes

Read only the sections matching the project. They map the generic checks to where each framework keeps routes, guards, state and data; confirm behaviour against the installed version's documentation.

## Single-page apps (React, Vue, Svelte, Angular, Solid)
- Routes: React Router / TanStack Router (route objects, loaders, `errorElement`), Vue Router (`beforeEach`, route meta), SvelteKit and Angular (guards, resolvers).
- State is split between **server state** (a fetching cache: React Query, SWR, Apollo, RTK Query, Vue Query), **URL state** (search params, path), **form state** and **global client state** (Redux, Zustand, Pinia, signals). Most `SPLIT-TRUTH` findings come from copying one into another.
- The browser owns back, refresh and deep links: anything not in the URL or persisted is lost on refresh.
- Guards run client-side; real enforcement is on the API.
- Route changes should move focus and announce (`accessibility`).

## File-routed and server-rendering frameworks (Next.js, Remix/React Router framework mode, SvelteKit, Nuxt, Astro)
- Routes are the file tree (`app/`, `pages/`, `routes/`): list files to get the route table, including layouts, loading and error boundaries (`loading`, `error`, `not-found`, `+error`), route groups and parallel/intercepted routes.
- Data loads in server loaders/components/actions; mutations are actions or server actions followed by revalidation (`revalidatePath`/`revalidateTag`, loader revalidation, `invalidate`). A mutation with no revalidation shows stale data until reload.
- Caching layers (framework data cache, full-route cache, CDN) can serve stale pages after a write; check what is cached and how it is invalidated.
- Auth checks in middleware and layouts do not cover every data path; server actions and route handlers need their own checks (`security-audit`).
- Redirect semantics (temporary vs permanent, `redirect()` throwing control flow) and form handling with progressive enhancement affect back and refresh behaviour.

## Server-rendered multi-page apps (Rails, Django, Laravel, Phoenix, Spring MVC, Express with templates)
- Routes: `routes.rb`, `urls.py`, `routes/web.php`, router modules, controllers/annotations.
- Journeys are sequences of requests; state lives in the session, the database and hidden fields. Check post/redirect/get, flash messages, CSRF on every form, multi-step wizards storing progress in session (lost on expiry) vs database drafts.
- Guards are before-actions, decorators, middleware or policies; confirm every route in a protected area uses them.
- Back button and double submit are server problems here: use redirect after POST, idempotent create, and unique constraints.

## Mobile (iOS, Android, React Native, Flutter)
- Navigation stacks, tabs and modals hold state; deep links, push-notification taps and universal/app links must route to the intended screen on cold and warm start.
- State restoration after the OS kills the app; offline and sync conflicts; permission prompts mid-journey (ask in context, handle denial with a path forward).
- Background tasks and push notifications are part of workflows.

## APIs with workers and queues
- Journeys span an API call and asynchronous work; the API returns an acknowledgement and a way to check status (status resource, webhook, event). Check the client can find the result.
- See `backend-workflows.md` for state machines, deduplication and reconciliation; check queue configuration (retries, dead-letter, concurrency, visibility timeouts) alongside the handlers.

## Workflow engines and schedulers (Temporal, Inngest, Airflow, Step Functions, cron)
- Determinism, idempotent steps and durable timers are the engine's contract; check non-deterministic code or side effects placed where the engine may replay.
- Versioning running workflows when definitions change; timeouts and retry policies set per step; visibility of failed instances to operators.

## Forms and auth providers
- Form libraries preserve input on error only if wired to; server-action forms may reset on failure unless state is returned.
- Hosted auth (managed providers) usually supplies return-to, callbacks and session refresh; check the app configures redirects and handles the callback states (new user, existing user, denied, email unverified) instead of assuming the happy path.
