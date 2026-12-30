# Measurement

How to get numbers for a web page or app: a Lighthouse run, an interaction probe for INP, field data from real users, and regression guards. Findings come from `frontend.md` and `web-delivery.md`; this module says how to confirm and keep them. Report results as Measured with the conditions noted.

## Lighthouse run (optional)

Run only when the user gives a URL, or a local server is already running and they say so. Don't start servers or hit sites you weren't pointed at. Audit a production build; a dev server inflates every number.

1. **Find the project's own setup first:** `lighthouserc.*`, a `lighthouse`/`lhci` script in the manifest, CI config. Use it as configured.
2. **Otherwise:** `npx lighthouse <url> --only-categories=performance --output=json --output-path=<tmp>/lh-<n>.json --chrome-flags="--headless=new"` (needs Chrome or Chromium; if absent, say so and stop). Write reports outside the repo. Default is mobile emulation; add `--preset=desktop` for desktop, and run the form factor the problem statement names.
3. **Run 3+ times and report the median.** Single runs vary by several points. Note run conditions (machine, network throttling, build).
4. **Read the JSON, not the score:** `audits` for LCP, CLS, TBT, FCP, Speed Index, plus `largest-contentful-paint-element`, `render-blocking-resources`, `unused-javascript`, `uses-optimized-images`, `third-party-summary`, `network-requests`. Map each failing audit to the code that causes it.

Limits to state in the report:
- Lab data, one device profile, no real users: it diagnoses, field data (CrUX, RUM) confirms.
- INP is not measured in a default navigation run; TBT is only a proxy. Say so rather than reporting INP, or measure it with the interaction probe below.
- Pages behind login or needing interaction need a user flow or a saved session; otherwise the run measures the login screen.
- Report the numbers as Measured (lab). The code behind them stays Evidenced until the fix is verified with the same run.

## Interaction probe: lab INP (optional)

Lighthouse navigation runs don't interact, so use this when the problem is "clicking X feels slow", the surface is an app, or a fix to an interaction needs a before/after. Same rules as the Lighthouse run: only a URL the user gave or a server they say is running, production build, nothing written in the repo.

1. **Needs** the project's own `playwright` or `puppeteer` (the script uses whichever resolves from the working directory) and Chromium. If neither is installed, say so and stop; don't install one without asking.
2. **Pick the interactions with the user:** the actions the problem statement names (open a menu, add to cart, type in search, switch a tab), as CSS selectors read from the code. Include the state that makes it slow (a full list, a large form), not an empty page. A page behind login needs a saved session or steps that sign in; otherwise it probes the login screen.
3. **Run from the project directory:** `node <skill>/scripts/inp-probe.mjs <url> [--cpu 4] [--runs 3] click:<css> type:<css>::<text> press:<key> ...`. Input is real (CDP-dispatched), so it counts toward INP. `--cpu` throttles the CPU (default 4×, roughly a mid-range phone; `--cpu 1` for desktop-class hardware). Run 3+ times; the script reports the median.
4. **Read the JSON:** `medianInpMs` against the 200 ms target; per run, the worst interaction split into `inputDelay`, `processing`, `presentation` (the three phases under INP below), and `loaf`, the long animation frames with the script, invoker and source position that blocked the thread. The worst entry is often `pointerdown` or `pointerup`, whose presentation phase absorbs a slow `click` handler, so take the culprit from `loaf`, not from the phase split alone. Map it to the code with the sourcemap or the invoker name.

Limits to state: Chromium only (Event Timing and long animation frames aren't in the other engines); a scripted sequence is not what real users do, so it's a diagnosis and a before/after check, never the site's INP; throttling is an estimate of a slow device; the script reports INP as the worst interaction (the 98th percentile only once 50 exist, which a probe rarely reaches). Report as Measured (lab, throttling and runs noted); the cause in code stays Evidenced until the same probe shows the fix.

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
- **Budget both kinds:** quantity (script, image and third-party bytes and counts, easy to enforce, but they say little about experience) and user-centric (LCP, CLS, TBT). Lab TBT stands in for INP in a Lighthouse run; the interaction probe can warn on a named interaction, but it is noisy on shared CI, so keep INP on the field dashboard.
- Variance: use the repeat runs, keep thresholds with headroom, and never gate on a single run.
- Bundle size: a bundler's size limit or a tool like `bundlesize` catches script growth without a browser.

