# Frontend Delivery and Rendering

Map findings to the metric they move: **LCP** (loading, good ≤ 2.5 s), **INP** (responsiveness, ≤ 200 ms), **CLS** (layout stability, ≤ 0.1), all at the 75th percentile of real visits. Without field data or a Lighthouse run, mark findings Evidenced or Suspected.

## Lighthouse run (optional)

Run only when the user gives a URL, or a local server is already running and they say so. Don't start servers or hit sites you weren't pointed at. Audit a production build; a dev server inflates every number.

1. **Find the project's own setup first:** `lighthouserc.*`, a `lighthouse`/`lhci` script in the manifest, CI config. Use it as configured.
2. **Otherwise:** `npx lighthouse <url> --only-categories=performance --output=json --output-path=<tmp>/lh-<n>.json --chrome-flags="--headless=new"` (needs Chrome or Chromium; if absent, say so and stop). Write reports outside the repo. Default is mobile emulation; add `--preset=desktop` for desktop, and run the form factor the problem statement names.
3. **Run 3+ times and report the median.** Single runs vary by several points. Note run conditions (machine, network throttling, build).
4. **Read the JSON, not the score:** `audits` for LCP, CLS, TBT, FCP, Speed Index, plus `largest-contentful-paint-element`, `render-blocking-resources`, `unused-javascript`, `uses-optimized-images`, `third-party-summary`, `network-requests`. Map each failing audit to the code that causes it.

Limits to state in the report:
- Lab data, one device profile, no real users: it diagnoses, field data (CrUX, RUM) confirms.
- INP is not measured in a default navigation run; TBT is only a proxy. Say so rather than reporting INP.
- Pages behind login or needing interaction need a user flow or a saved session; otherwise the run measures the login screen.
- Report the numbers as Measured (lab). The code behind them stays Evidenced until the fix is verified with the same run.

## Field data (real users)

Lab runs diagnose; field data decides whether there is a problem. Ask for it before auditing, and recommend it when the project has none.

- **CrUX** (no code needed, sites with enough traffic): PageSpeed Insights, Search Console, or the CrUX API (`POST https://chromeuxreport.googleapis.com/v1/records:queryRecord`, free Google Cloud API key, 150 queries/min). Query by `origin` (all pages aggregated) or `url`, and by `formFactor` (`PHONE`, `DESKTOP`, `TABLET`). It is a 28-day rolling window, about two days behind, so a fix takes weeks to show fully. Low-traffic pages may have no record.
- **Own RUM** with the `web-vitals` library (`onLCP`, `onINP`, `onCLS`, `onTTFB`): load it deferred, send with `navigator.sendBeacon` when `visibilitychange` goes `hidden`, not on `unload`. Use the `web-vitals/attribution` build (~1.5 KB larger) to get the culprit element, the LCP and INP subpart timings and the INP script. Send `navigationType` and a deploy version with every beacon. Don't use `reportAllChanges` in production.
- **Reading it:** report p75 (look at p90 or p95 for slow-device users), never averages. Split by device class first. INP is missing for sessions with no interaction, and CLS, FCP and LCP are missing for pages loaded in a background tab, so counts differ per metric.
- A field metric that fails at p75 is Measured. A lab-only failure is a lead: check it matches what real users hit.

## Regression guards

A one-off fix decays without a guard. Recommend one when the audit finds frontend fixes worth keeping.

- **Lighthouse CI** (`@lhci/cli`; `lhci autorun` runs collect, assert and upload): `lighthouserc.*` with `ci.collect` (`url`, or `startServerCommand` against a production build, `numberOfRuns` default 3), `ci.assert` keyed by Lighthouse audit id, `error` fails the build and `warn` doesn't. Metric audits are `largest-contentful-paint`, `cumulative-layout-shift`, `total-blocking-time`, `total-byte-weight` (confirm ids against the installed version); resource budgets use `resource-summary:<type>:size|count`. `upload.target: temporary-public-storage` makes reports public, so use `filesystem` for private projects.
- **Budget values come from the project:** set them from the current measured baseline plus the target in the problem statement, as `warn` first and `error` once stable. Don't copy generic numbers, and keep separate budgets for different page types.
- **Budget both kinds:** quantity (script, image and third-party bytes and counts, easy to enforce, but they say little about experience) and user-centric (LCP, CLS, TBT). Lab TBT stands in for INP; a CI run can't enforce INP, so keep INP on the field dashboard.
- Variance: use the repeat runs, keep thresholds with headroom, and never gate on a single run.
- Bundle size: a bundler's size limit or a tool like `bundlesize` catches script growth without a browser.

## LCP: loading

- Largest element (hero image, headline, video poster) is late: oversized image, no priority hint, lazy-loaded above the fold, client-rendered after a data fetch.
- Slow server response before anything renders: see `data-access.md` and `caching.md`.
- Render-blocking CSS or synchronous scripts in the head; web fonts that block text; fonts not preloaded.
- Fix: size and compress the hero asset, give it high priority, preload critical fonts, server-render or statically generate the first view, defer non-critical scripts.

**Split LCP into four subparts and fix the largest first** (web.dev guideline shares of total LCP; they are guidelines, so measure rather than convert them to millisecond budgets):

| Subpart | Share | Look for |
|---------|-------|----------|
| TTFB | ~40% | Redirect chains, CDN misses (unique analytics URL params defeat the cache), slow backend or hosting, no HTML streaming. Good TTFB is ≤ 0.8 s, poor > 1.8 s; it is not a Core Web Vital. Fix: fewer redirects, edge caching, HSTS, 103 Early Hints when backend work is slow. Find backend time with a `Server-Timing` header. |
| Resource load delay | < 10% | LCP image not in the initial HTML: set from JS, `data-src` lazy loading, CSS background without a preload. It should start loading with the first resource on the page. |
| Resource load duration | ~40% | Oversized or legacy-format image, no CDN, bandwidth contention from too many high-priority resources. web.dev notes this is rarely the main bottleneck. |
| Element render delay | < 10% | Render-blocking CSS or sync scripts, client-side rendering, long tasks on the main thread. |

- `fetchpriority="high"` on the likely LCP `<img>`, on one or two images at most (more makes it meaningless). `fetchpriority="low"` for off-screen carousel slides.
- Never `loading="lazy"` on the LCP image: it waits for layout and always adds load delay.
- An LCP element with no resource (text in a system font) has zero load delay and duration; look at TTFB and render delay only.

## INP: responsiveness

- Long tasks (> 50 ms) on the main thread: heavy handlers, large synchronous state updates, big hydration cost.
- Handlers that do expensive work on every `scroll`, `resize` or `input` event.
- Fix: split work into chunks or defer it, debounce or throttle high-frequency handlers, move computation to a Web Worker, reduce the amount of hydrated JavaScript.

**Split an interaction into its three phases** and fix the largest:
- **Input delay:** main thread busy when the user acts (startup script evaluation, timers, fetch handlers, another interaction). Fix: less script at load.
- **Processing:** event callbacks. Do as little as possible in them, update the UI first, then yield and defer the rest. Avoid layout thrashing (writing styles then reading layout in one task).
- **Presentation delay:** large DOM, expensive rendering after the update, big client-rendered HTML chunks. Fix: smaller DOM, `content-visibility` for off-screen sections.
- Iframes have their own main thread but count toward the page's INP.

**Yielding:** prefer `scheduler.yield()` (its continuation runs before other queued tasks) with a fallback to `setTimeout`; support is Chrome/Edge 129+ and Firefox 142+, not Safari, so check `globalThis.scheduler?.yield` before use. In loops, yield about every 50 ms and `await` it (`forEach` doesn't wait). Don't recommend `isInputPending()`; web.dev now advises yielding regardless.

**Attribution:** the Long Animation Frames API (`long-animation-frame` entries, Chrome 123+ only; Firefox and Safari unsupported) names the script, `invoker`, source URL and function, plus `blockingDuration` and forced style and layout time. It reports the entry point, not the slow function the handler calls, and gives no attribution for cross-origin iframes or workers. The `web-vitals` library (v4+) attaches matching entries to INP reports, so suggest it for field attribution. Check `PerformanceObserver.supportedEntryTypes` before relying on it.

## CLS: stability

- Images, video, ads or embeds without width and height or an aspect ratio.
- Content injected above existing content after load; fonts swapping with different metrics.
- Fix: reserve space, set dimensions, use `font-display` and size-adjusted fallbacks.

## Bundle and loading

- Whole-library imports for one function (`import _ from 'lodash'`, `import * as`); very large dependencies that have lighter alternatives; the same library bundled twice at different versions.
- Everything in one bundle: no route-level splitting; heavy components (editors, charts, maps, modals) loaded up front.
- Barrel files that defeat tree-shaking (check the build output before claiming it).
- Third-party scripts loaded eagerly (analytics, chat, tag managers).
- Fix: targeted imports, route and component-level lazy loading, defer third-party scripts, remove unused dependencies (`dep-audit`).
- Verify with a bundle analyzer; report sizes only when measured.

## Images and media

Look for: full-resolution images shown small; no responsive `srcset`/`sizes`; legacy formats where modern ones are supported; below-the-fold images not lazy-loaded; large GIFs instead of video.

## Rendering work

- **Re-renders:** find the cause before adding memoisation. Inline handlers and object literals only matter when they cause a memoised child or expensive subtree to re-render. State held too high in the tree, or one large context changing often, are the usual real causes. Fix: move state down, split contexts, then memoise where a profile shows cost.
- **Derived work in render:** sort/filter/reduce over large arrays on every render. Fix: compute once per input change, or move to the server.
- **Long lists:** hundreds or thousands of rows in the DOM. Fix: virtualise or paginate.
- **Layout thrashing:** reads and writes of layout properties interleaved in a loop. Fix: batch reads, then writes.
- Memoising everything adds cost and complexity. Recommend it only with evidence.

## Request waterfalls

Look for: a child component that fetches only after its parent's fetch resolves; chained requests where the second URL could be known earlier; many small sequential requests to the same API.

Fix: fetch in parallel at a higher level, preload, combine endpoints. Over-large API responses: `data-access.md`.

## Back/forward cache (bfcache)

Back and forward navigations restore a frozen page from memory when eligible (Chrome 96+, Firefox, Safari), which is near-instant. Look for blockers:
- `unload` listeners (use `pagehide`; Firefox treats any as ineligible).
- `Cache-Control: no-store` on the HTML itself (`no-cache` or `max-age=0` don't block). Check whether the page really holds sensitive data.
- Open IndexedDB connections, in-flight `fetch` or XHR, open WebSockets or WebRTC (some browsers don't block on WebSockets). Close in `pagehide`, reopen in `pageshow`.
- Non-null `window.opener` (use `rel="noopener"`), and blocking APIs inside iframes.
- Single-page-app route changes don't use it; only browser-managed navigations do.

Verify: DevTools Application → Back/forward cache → Run Test (lists reasons), the Lighthouse bfcache audit, or the NotRestoredReasons API in the field. Restores skew analytics: count them with `pageshow` and `event.persisted`, and tag load-time metrics by navigation type.

## Speculative loading

Speculation Rules (`<script type="speculationrules">`, Chrome and Edge) prefetch or prerender likely next pages so navigation is near-instant. It is a progressive-enhancement hint: browsers may ignore it.
- Only for pages with a high chance of being visited next; prerendering costs memory, bandwidth, CPU and origin load. Choose how eagerly it fires deliberately (see the Chrome docs).
- Prerendered pages run JS before the user arrives: analytics, side effects and URL-dependent code should wait for activation. Avoid for logged-in pages with side effects on load.
- Absence is a Suspected opportunity, not a defect; recommend it for predictable journeys (list → detail, checkout steps), not site-wide.

## Network

Compression (gzip or brotli) enabled for text responses; HTTP/2 or 3; `preconnect` to critical third-party origins; response payloads trimmed to what the UI uses.
