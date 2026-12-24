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

## LCP: loading

- Largest element (hero image, headline, video poster) is late: oversized image, no priority hint, lazy-loaded above the fold, client-rendered after a data fetch.
- Slow server response before anything renders: see `data-access.md` and `caching.md`.
- Render-blocking CSS or synchronous scripts in the head; web fonts that block text; fonts not preloaded.
- Fix: size and compress the hero asset, give it high priority, preload critical fonts, server-render or statically generate the first view, defer non-critical scripts.

## INP: responsiveness

- Long tasks (> 50 ms) on the main thread: heavy handlers, large synchronous state updates, big hydration cost.
- Handlers that do expensive work on every `scroll`, `resize` or `input` event.
- Fix: split work into chunks or defer it, debounce or throttle high-frequency handlers, move computation to a Web Worker, reduce the amount of hydrated JavaScript.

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

## Network

Compression (gzip or brotli) enabled for text responses; HTTP/2 or 3; `preconnect` to critical third-party origins; response payloads trimmed to what the UI uses.
