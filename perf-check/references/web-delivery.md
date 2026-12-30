# Web Delivery Checks

What makes a page slow before any application code runs: how bytes are fetched, cached, blocked and rendered. Each check has an ID to cite in findings. **Signal** is where to look (a lead, not a finding), **Confirm** is what turns it into a finding, **Moves** is the metric it affects. Thresholds are defaults: a stated budget or design system overrides them, and a dashboard behind a login is judged by INP and task length more than by LCP.

Classify the surface first, because the same signal weighs differently:

| Surface | Weigh most |
|---------|-----------|
| Content or marketing page (anonymous, search or ad traffic) | LCP, CLS, TTFB, third-party cost |
| Application behind login (dashboard, editor, admin) | INP, long tasks, bundle per route, DOM size, memory |
| Both in one project | Audit them separately; they need different budgets |

## Fonts

**WD-01 Late or blocking fonts.** Signal: `@font-face` or a font stylesheet with no `font-display`; `@import url(...fonts...)` inside CSS (blocks, and chains a second request); font files absent from `<link rel="preload">` while the LCP element is text. Confirm: the headline renders in the web font and the font request starts after CSS parses (Network panel, or `font-display` missing in the shipped CSS). Fix: `font-display: swap` (or `optional` where a fallback is acceptable), preload only the one or two files used above the fold with `as="font" type="font/woff2" crossorigin` (the `crossorigin` is required even when self-hosted), self-host or `preconnect` to the font origin. Moves: LCP, CLS.

**WD-02 Heavy font payload.** Signal: TTF/OTF/WOFF served instead of WOFF2; every weight and style declared but few used; full-Unicode files for a Latin-only site; several families. Fix: WOFF2 (about 30% smaller than WOFF), subset to the used characters, one variable font in place of many static weights, cut families. Moves: LCP, bytes.

**WD-03 Font swap shifts layout.** Signal: `swap` with a fallback whose metrics differ, no override descriptors. Fix: define a local fallback `@font-face` with `size-adjust` (Chrome, Edge and Firefox 92+, Safari 17+) and, where needed, `ascent-override`, `descent-override`, `line-gap-override` (Chrome and Edge 87+, Firefox 89+), calibrated to the web font; or `optional`. The framework font loaders (for example `next/font`) generate the adjusted fallback for you. Moves: CLS.

## Third-party scripts

**WD-04 Eager third-party code.** Signal: `<script src>` from another origin in the head with neither `async` nor `defer`; tag managers; chat, analytics, A/B, heatmap, social and consent widgets loaded at startup. Confirm: the third-party summary (Lighthouse `third-party-summary`) or the Performance panel grouped by product shows main-thread time, or blocking the domain and reloading improves the metric (the method web.dev recommends). Fix: `defer` for scripts needing the DOM, `async` for independent ones, load widgets on interaction or idle, remove what nobody reads. Note `async` still blocks parsing while it executes, and a slow third-party server can hold up `load` even with `async`. Moves: LCP, INP (input delay), TBT.

**WD-05 Embeds loaded for visitors who never use them.** Signal: YouTube, maps, social or chat iframes in the first screen or loaded for everyone. Fix: a facade (static poster that loads the embed on click), `loading="lazy"` on below-the-fold iframes. Moves: LCP, INP, bytes.

**WD-06 Resource hint overuse.** Signal: many `preconnect`, `dns-prefetch` or `preload` tags; a `preload` whose resource isn't used within seconds (console warning). Fix: preconnect only to the few origins needed early, preload only the LCP image and critical fonts, since every high-priority request competes for bandwidth with the others. Moves: LCP.

## CSS and rendering path

**WD-07 Render-blocking and oversized CSS.** Signal: large or many stylesheets in the head; `@import` chains; one global stylesheet shipped to every route; whole component or icon frameworks imported for a few classes. Confirm: Lighthouse `render-blocking-resources`, or the Coverage panel shows most bytes unused on first view. Fix: split by route, drop unused rules and frameworks, `media` attributes for print and conditional sheets, inline the above-the-fold CSS only when FCP is poor (it adds bytes to every HTML response). Moves: FCP, LCP.

**WD-08 Runtime CSS-in-JS on the hot path.** Signal: styles computed at render time with a library that serialises and injects styles in the browser, inside lists or frequently re-rendered components. Treat as Suspected until a profile shows style recalculation or scripting cost; build-time or zero-runtime styling has no such cost. Moves: INP.

**WD-09 Excessive DOM.** Signal: unpaginated lists, large tables, deeply nested wrapper elements, hidden-but-mounted tabs and modals, thousands of SVG nodes. Confirm: node count under `body`. Lighthouse warned above about 800 nodes and errored above about 1,400 (the audit moved into the "Optimize DOM size" insight in Lighthouse 13, and the old thresholds are a guide, not a rule). Large DOMs cost style recalculation, layout and memory on every update. Fix: create nodes only when needed, virtualise or paginate long lists, unmount hidden panels, `content-visibility: auto` for long off-screen sections. Moves: INP (presentation delay), memory.

**WD-10 Animation on layout properties.** Signal: transitions or JS animation of `top`, `left`, `width`, `height`, `margin`; `will-change` applied to many elements; scroll or pointer handlers that set state on every event. Fix: animate `transform` and `opacity`, mark scroll and touch listeners `passive`, throttle or move to `IntersectionObserver`. Moves: INP, jank.

## Caching and transfer

**WD-11 Static asset cache policy.** Signal: response headers (or host config) for JS, CSS, fonts and images. Fingerprinted files (hash in the name) should carry `Cache-Control: public, max-age=31536000, immutable`. Two opposite faults: long TTL on a URL that never changes name (visitors stuck on stale files), and short or `no-cache` on hashed files (re-download on every visit). Documents normally use `max-age=0, must-revalidate` or a short CDN TTL. Without `immutable`, some browsers revalidate anyway. Confirm: `curl -I` the deployed URL; the build must actually emit hashed names. Moves: repeat-visit LCP, bytes, origin cost. Deeper cache design: `caching.md`.

**WD-12 Compression and protocol.** Signal: text assets (HTML, JS, CSS, JSON, SVG) served uncompressed; HTTP/1.1; redirect chains (`http` → `https` → `www` → path, or trailing-slash hops) before the first byte. Fix: brotli (gzip fallback) for text, HTTP/2 or 3, one redirect at most, HSTS. Never compress already-compressed images or video. Moves: TTFB, LCP.

**WD-13 Cache-busting query strings and cookies on static hosts.** Signal: `?v=` or timestamps appended on every request or build for unchanged files; analytics parameters creating unique CDN keys for the same page; cookies sent to a static asset domain. Fix: content-hash filenames, strip tracking parameters from the cache key, cookieless static host. Moves: TTFB, cache hit rate.

## Rendering strategy and hydration

**WD-14 Client-only rendering of content pages.** Signal: an empty root element in the HTML, content arriving after a bundle loads and a data fetch resolves. Confirm: view the raw HTML response (`curl`), not the rendered DOM. Fix: server-render or statically generate the first view for pages visitors land on from search or links; a client-only shell is acceptable behind login. Moves: LCP, FCP.

**WD-15 Hydration cost.** Signal: a server-rendered page that ships JavaScript for sections that never change (headers, footers, article bodies, marketing blocks), or the client boundary set at the layout or page root. Hydration is work the user already saw the result of; until it finishes, taps are delayed (input delay in INP). Fix: push the client boundary down to the interactive leaf, keep static content in server-rendered components, use islands or partial hydration where the framework offers it, defer non-critical widgets. A lazily loaded component still hydrates when its chunk arrives. Moves: INP, TBT, bundle.

**WD-16 Duplicated page data.** Signal: large serialised state embedded in the HTML (`__NEXT_DATA__`-style JSON, inline state blobs) that repeats what is already rendered. Confirm: size of the embedded blob in the HTML response. Fix: pass only what client components use. Moves: TTFB, HTML bytes, parse time.

## Media

**WD-17 Video and animation weight.** Signal: autoplaying `<video>` with no `poster` and no `preload="none"`; animated GIF or APNG; background video above the fold on mobile. Fix: `poster`, `preload="metadata"` or `none`, muted MP4 or WebM for GIF replacement, skip decorative video on small screens. Moves: LCP, bytes.

Images are in `frontend.md` (Images and media).
