# Crawling and Indexing

Can search engines (and other crawlers) discover, fetch, render and index the pages that matter? Verify with live checks where possible (`method.md`).

## robots.txt

- Exists, valid, and doesn't block important paths or the CSS and JS needed to render pages.
- Not copied from staging (`Disallow: /` in production is Critical).
- Contains a `Sitemap:` line.
- **robots.txt controls crawling, not indexing.** A blocked URL can still be indexed from links without its content. To keep a page out of the index, use `noindex`, which requires the page to be crawlable.
- Per-crawler rules are intentional (AI crawlers: `ai-discoverability.md`).

## Indexing directives

- `noindex` in meta robots or `X-Robots-Tag` on public pages that should rank (Critical).
- Draft, staging, admin and internal-search pages are noindexed (staging is also better behind authentication).
- No conflict between `noindex` and `Disallow` on the same URL (the crawler never sees the `noindex`).
- Dev-only `noindex` driven by an environment variable can leak into production; check the production value.

## Canonicals

- Indexable pages have a self-referencing canonical, absolute, same protocol and host.
- The canonical target returns 200, is indexable and isn't itself redirected or canonicalised elsewhere.
- Filter, sort and tracking parameters canonicalise to the clean URL, or are kept out of crawl paths.
- Paginated pages don't all canonicalise to page 1.
- Canonical, redirects, sitemap URLs and internal links agree on one preferred URL.

## Status codes and redirects

- Good pages return 200. Removed pages return 404 or 410. Custom "not found" pages must send a 404 status, not 200 (soft 404).
- Permanent moves use 301 or 308, temporary 302 or 307. Use permanent for anything that moved for good.
- No redirect chains (A to B to C) or loops; internal links point to the final URL.
- One canonical host and protocol: http to https, www vs non-www, trailing slash and case handled consistently.
- 5xx errors and timeouts on crawl paths (check hosting limits and WAF rules).

## Sitemaps

- Lists only canonical, indexable, 200 URLs. Excludes drafts, noindexed pages and redirected URLs.
- `lastmod` reflects real content changes. Google's sitemap guidance says it ignores `priority` and `changefreq` and uses `lastmod` only when it is consistently accurate, so don't spend effort on those fields.
- Files stay within the protocol limits (50,000 URLs or 50 MB uncompressed each); larger sites use a sitemap index.
- Referenced in robots.txt and submitted in Search Console.
- A missing sitemap matters for large, new or poorly linked sites; a small well-linked site can be found without one. Rate it by site size, not as automatically Critical.

## Rendering

- Title, main content, canonical, meta robots and structured data are in the initial HTML, or reliably present after rendering. Google renders JavaScript, but later and within limits; many other crawlers (including some AI crawlers) are reported not to execute it at all, so client-only content is the riskiest option.
- Links are real `<a href>` elements. `onclick`-only navigation and buttons acting as links aren't followed.
- Content behind tabs, accordions or "load more" that needs a user action is crawlable another way.
- Metadata set in `useEffect` or after hydration is unreliable.

## Internal links and discoverability

- Every important page is reachable through crawlable links, ideally within a few clicks of the homepage.
- Orphan pages: in the sitemap or database but linked from nowhere.
- Broken internal links (4xx) and links to redirected URLs.
- Navigation and footer links are crawlable and reflect priorities.

## Pagination and infinite scroll

- Each page of a series has its own crawlable URL with a self-referencing canonical.
- Infinite scroll has paginated URLs as a fallback.
- Google no longer uses `rel=next/prev` as an indexing signal (verify in current documentation); don't flag its absence.

## Faceted navigation and parameters

Combinations of filters, sorts and session or tracking parameters can create near-infinite crawlable URLs. Limit crawlable combinations, canonicalise, or keep low-value combinations out of crawl paths, and check the approach is consistent.

## Duplicate content

The same content under several URLs (host, protocol, trailing slash, case, parameters, print views, tag and category archives). Consolidate with redirects or canonicals.

## International

- `hreflang` annotations are reciprocal, include a self-reference, use valid codes and (usually) an `x-default`.
- They agree with canonicals; each language version canonicalises to itself.
- `<html lang>` is set and correct.

## Hosting and security

HTTPS everywhere with a valid certificate; no mixed content; CDN or WAF rules don't block legitimate crawlers or return challenge pages to them.
