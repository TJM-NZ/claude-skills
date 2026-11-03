# Page Experience

Speed, stability and mobile usability. These are signals among many; relevance and content usually matter more, so rate by how badly users are affected. Fixing them belongs to `perf-check` (`references/frontend.md`) and `accessibility`.

## Core Web Vitals

"Good" thresholds, measured at the 75th percentile of real visits: **LCP ≤ 2.5 s**, **INP ≤ 200 ms**, **CLS ≤ 0.1** (web.dev; the same on mobile and desktop). Use **field data** (Search Console's Core Web Vitals report, CrUX) as the verdict; lab tools (Lighthouse) diagnose.

Audit by template, not by single page: product, article, listing, home. Report the failing template and metric; pass to `perf-check` for causes and fixes.

Typical causes to note:
- LCP: oversized or lazy-loaded hero image, slow server response, render-blocking resources.
- INP: long main-thread tasks, heavy hydration.
- CLS: images, embeds or ads without reserved space; late-loading fonts.

## Mobile-first indexing

Google primarily indexes the mobile version of a page (Documented). Check that:

- The mobile version has the **same content, metadata, structured data and links** as desktop. Content hidden or omitted on mobile can drop out of the index.
- `<meta name="viewport" content="width=device-width, initial-scale=1">` is present. Avoid blocking zoom (`user-scalable=no` is also an accessibility failure).
- Text is readable without zooming; no horizontal scrolling; layout adapts.
- Tap targets are large enough (at least 24x24 CSS px by WCAG 2.2; 44px is better for touch) and not crowded.
- Mobile images use `srcset`/`sizes`; resources aren't blocked from the crawler.
- Navigation doesn't depend on hover.

## Intrusive interstitials

Full-screen popups or overlays that cover the main content right after arrival, especially on mobile, harm usability and can affect search performance. Legally required banners (cookie consent, age checks) and small dismissible banners are fine. Rate Medium unless it blocks the main content on landing pages.

## HTTPS

HTTPS everywhere with redirects from HTTP, a valid certificate, no mixed content, and HSTS where appropriate.

## Accessibility overlap

Semantic HTML, headings, labels, alt text, contrast and keyboard access improve usability and often overlap with crawlability. Report SEO-relevant parts here (headings, alt text, link text) and send compliance auditing to `accessibility`; don't duplicate that audit.
