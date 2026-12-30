# Loose Generated Code Checks

Code produced by prompting tends to work on the first screen and cost more than it should at scale: it fetches in effects, imports whole libraries, marks everything client-side, memoises by reflex, and leaves earlier iterations behind. Run these checks on every scope; they are cheap greps that point at the places worth reading. **Signal** is a lead only. A finding needs the **Confirm** step, so don't report a pattern just because it matches.

Signs a project is mostly generated, which raise the prior on these checks: near-identical components or stylesheets side by side, several libraries doing one job (two date, state, HTTP or UI kits), comment-per-line style, unused files and exports from earlier attempts, placeholder remote images, a `package.json` far larger than the features visible.

Fix rules for this module: fix the shared cause once (a hook, a loader, a wrapper) rather than every call site; prefer a platform feature or an already-installed dependency to a new one; remove code before adding code; don't add `useMemo`/`useCallback`/`memo` without a profile.

## Data loading

**AI-01 Fetch-in-effect waterfalls.** Signal: `useEffect(() => { fetch(` / `axios.` / `supabase.from(` inside components; a child that fetches only after the parent's data arrives; effects whose dependencies are another effect's state. Confirm: trace which request starts after which; independent requests that start in sequence are a waterfall. Fix: fetch where the framework allows it before render (server component, loader, route data), start independent requests together (`Promise.all`), or use the project's existing query library. Moves: LCP, INP.

**AI-02 Sequential awaits that don't depend on each other.** Signal: consecutive `await` lines on separate calls; `await` inside `for` loops; an `await` placed before a check that could skip it. Confirm: the second call doesn't use the first's result. Fix: `Promise.all`, with a concurrency limit when the list is large; move guards before the `await`. Moves: LCP, API latency. (Server-side detail: `concurrency.md`.)

**AI-03 Same request fired from many components.** Signal: the same URL or query repeated across components; fetch on every mount with no cache or de-duplication; refetch on every route change. Fix: one shared fetch (hoisted, or via the project's query cache), request de-duplication, sensible stale time. Moves: API load, INP.

**AI-04 No cancellation or ordering.** Signal: a fetch in an effect with no `AbortController` or ignore flag, driven by input (search box, filters, tabs). Confirm: fast input can show an older response over a newer one, or keep hundreds of requests in flight. Fix: abort on cleanup, debounce input-driven requests. Moves: wasted requests, correctness.

**AI-05 Polling by default.** Signal: `setInterval` with a fetch; polling at a fixed short interval; no pause when the tab is hidden; no backoff on errors. Fix: pause on `visibilitychange`, back off, or use server push the stack already has; a longer interval is often enough. Moves: server load, battery, memory.

**AI-06 Over-fetching and over-sending.** Signal: `select *` or full ORM objects returned to the client; whole tables loaded then filtered in the browser; API responses far larger than the fields rendered; list endpoints with no pagination or limit. Confirm: compare response size with fields used. Fix: select the needed columns, paginate, filter on the server. Moves: LCP, memory, payload. (`data-access.md`.)

## Bundle and boundaries

**AI-07 Whole-library and icon imports.** Signal: `import _ from 'lodash'`, `import * as Icons`, `import moment`, a full icon or chart or UI kit imported for a few items, `require` of an entire package. Confirm: the build output or bundle analyzer shows the package; barrel files only matter if tree-shaking fails (check the analyzer before claiming it). Fix: per-item import, a native replacement (`Intl`, `Date`, `structuredClone`, `fetch`, `URL`, `Array` methods), or drop the dependency. Moves: bundle, INP.

**AI-08 Duplicate libraries and unused dependencies.** Signal: two or more packages for one job in the manifest; dependencies with no import in source. Confirm: grep imports; check the lockfile for two versions of one package. Fix: keep one, remove the rest. Hand off to `dep-audit` and `lean-audit` for the full count. Moves: bundle, install and cold-start time.

**AI-09 Everything is a client component.** Signal: `"use client"` in layouts, pages or top-level wrappers; client components with no state, effect or event handler; data fetched in the browser that the server could render. Confirm: the component uses no browser-only API or hook. Fix: remove the directive, or move it down to the smallest interactive leaf. Moves: bundle, INP, LCP.

**AI-10 Heavy components loaded up front.** Signal: editor, chart, map, markdown, PDF, video player, modal contents or admin-only screens imported statically into a common route. Fix: dynamic import at the route or on interaction, with a fixed-size placeholder to avoid layout shift. Moves: bundle, LCP.

**AI-11 Data bundled into the client.** Signal: a large JSON, translation set, lookup table or generated file imported by client code; base64 images or fonts inlined in JS or CSS; big inline SVG repeated per item. Fix: fetch lazily, serve as a cacheable file, reference SVG once (`<use>` or a sprite). Moves: bundle, parse time.

## Rendering and state

**AI-12 Derived state copied through effects.** Signal: `useEffect(() => setX(f(y)), [y])`; state that mirrors props or other state; several `useState` updated in sequence by one event. Confirm: `x` can be computed from `y` during render. Fix: compute it in render (memoise only if profiled expensive), or key the component to reset. Each extra effect-driven update is another render pass. Moves: INP.

**AI-13 Work rebuilt every render.** Signal: `JSON.parse(localStorage.…)` or other expensive init passed straight to `useState` (use the lazy form `useState(() => …)`); `new Intl.NumberFormat`, `new RegExp`, `new Date` parsing or large `sort`/`filter`/`reduce` in the render body or inside `.map`; objects and arrays as props to a memoised child. Fix: hoist constants to module scope, lazy initial state, compute once per input change. Moves: INP.

**AI-14 Repeated passes and nested lookups.** Signal: chained `.filter().map().filter()` over a large array; `.find` or `.includes` on an array inside `.map` or `for` (quadratic); the same list scanned several times for several totals. Confirm: input size can reach hundreds or more. Fix: one pass, or build a `Map`/`Set` once and look up in it. Moves: INP, TTI. (`compute.md`.)

**AI-15 State too high, one context for everything.** Signal: app-wide state or a single context holding values that change often (form text, hover, scroll, timers); input state kept in a top-level component. Fix: move state down to the component that uses it, split contexts by change rate, a selector-based store if already in the project. Moves: INP.

**AI-16 Memoisation by reflex.** Signal: `useMemo`, `useCallback`, `memo` on nearly everything; memoised components given a fresh object, array or inline function each render (the memo never hits). Fix: delete the ones with no measured gain; fix the unstable prop that defeats a memo that matters. Moves: complexity, INP.

**AI-17 Unbounded lists.** Signal: `.map` over full server data into the DOM, "load all" then client-side search, infinite scroll that never unmounts. Fix: paginate, virtualise, or cap and offer "load more". Moves: INP, memory, DOM size (`WD-09`).

**AI-18 High-frequency handlers that set state.** Signal: `onScroll`, `onMouseMove`, `onResize`, `onChange` handlers that call `setState` or measure layout (`getBoundingClientRect`, `offsetHeight`) every event, or read then write layout in a loop. Fix: `requestAnimationFrame` batching, `IntersectionObserver` or `ResizeObserver`, debounce, batch reads then writes. Moves: INP.

## Leaks and leftovers

**AI-19 Missing cleanup.** Signal: `addEventListener`, `setInterval`, `setTimeout`, `new IntersectionObserver`, `WebSocket`, `EventSource` or a subscription inside an effect with no returned cleanup. Confirm: the component mounts and unmounts repeatedly (routes, modals, list items). Fix: return the matching remove/clear/close. Moves: memory, INP over a long session. (`memory.md`.)

**AI-20 Debug and dead code in hot paths.** Signal: `console.log` in render, handlers or loops (it also retains logged objects while DevTools is open); commented-out blocks; unreferenced components, hooks and exports from earlier generations. Fix: delete. Count the bulk with `lean-audit`.

**AI-21 Images and media pasted in raw.** Signal: plain `<img>` with no `width`/`height`; full-resolution remote placeholder URLs; the framework's image component present in the project but unused; hero image with `loading="lazy"`; CSS `background-image` for the LCP element. Fix: see `frontend.md` (Images and media) and `LCP`. Moves: LCP, CLS.

## Server code behind the page

**AI-22 CRUD generated per route.** Signal: a query inside a loop or inside a per-item helper; an ORM relation read per row; every route opening its own connection or client; public `GET` handlers with no cache headers; the same slow lookup repeated in each request. Fix: batch or join, share one pooled client, add caching with a stated invalidation. Hand off details to `data-access.md` and `caching.md`. Moves: TTFB, LCP.

## Reporting these

Group by check ID with the count of sites ("AI-02: 9 sequential-await sites, 3 on the checkout path"), name the one shared fix, and say which ones are Suspected until measured. Don't report style (naming, comment density, file layout) as performance. If the fix is structural rather than performance (merging duplicate components, renaming), hand it to `refactor`.
