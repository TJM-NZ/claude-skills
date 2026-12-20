# Method: Problem, Live Checks, Measurement

## What an audit can and can't see

| Can see | Can't see |
|---------|-----------|
| Directives, markup, links and metadata in the code | Rankings, impressions, traffic |
| What a live URL returns (status, headers, raw HTML) | Which pages Google has indexed, and why not |
| Rendering mode and what's in the initial HTML | How Google or an AI engine actually rendered the page |

Ask for Search Console access or exports when available: **Page indexing** (reasons pages aren't indexed), **Performance** (queries, pages, trends), **Core Web Vitals**, **Manual actions**, **Crawl stats**. **URL Inspection** shows Google's live view of one URL.

## Problem statement

| Situation | Look first |
|-----------|------------|
| Launch or new site | Staging `noindex` or `Disallow: /` left on, sitemap, canonicals, redirects from old URLs, analytics and Search Console verified |
| Traffic or indexing drop | Date it started; `git log` for deploys, template, robots, redirect or canonical changes around that date; status codes; noindex; Core Web Vitals; Search Console indexing reasons |
| Migration or redesign | URL map and 301s, canonicals, sitemap, robots, internal links to old URLs, hreflang, metadata carried over |
| General hygiene | Full scan, ordered by page importance |
| AI visibility | `ai-discoverability.md` plus crawl access and rendering |

Always ask which pages and queries matter most.

### Traffic drop: decision order

1. **Is it real?** Compare Search Console clicks with analytics. A mismatch usually means a broken or consent-blocked analytics tag, not lost rankings. Check Google's Search Status Dashboard for incidents.
2. **When?** Pin the start date; overlay confirmed core or spam updates and your own deploys (`git log`). Allow a week after a rollout finishes, then compare equal-length whole-week windows.
3. **Which signal moved?** Impressions flat or up with clicks and CTR down: answer surfaces (AI Overviews, snippets) are absorbing clicks. Positions fell: quality or relevance reassessment, or a technical regression. Impressions fell with positions steady: demand dropped, check seasonality.
4. **Segment** by page, query (branded vs not), country and device before choosing a fix.
5. **Rule out** manual actions and security issues (separate reports), then technical causes below.
6. **Act on one hypothesis at a time** and record its date.

## Live checks

Use `WebFetch` for page content and `curl -sI` for headers. Do each for the homepage, 2-3 key page templates and a known missing URL.

1. **robots.txt:** fetch `/robots.txt`. Check for blanket disallows, blocked assets, sitemap lines and per-crawler rules.
2. **Sitemap:** fetch it (and any index). Sample URLs from it and check they return 200, are canonical and aren't noindex.
3. **Status and redirects:** `curl -sIL <url>` shows the chain and final status. Check http to https, www vs non-www, trailing slash, and that a missing URL returns 404, not 200.
4. **Headers:** `X-Robots-Tag`, `Link: rel=canonical`, caching, `Content-Type`.
5. **Raw vs rendered:** fetch the page and compare the initial HTML with what the browser shows. On client-rendered sites, check that the title, main content, canonical and links exist in the raw HTML.
6. **Bot rules:** CDN and WAF bot protection can block crawlers. A spoofed user agent only tests your rules; real Googlebot is verified by reverse DNS.

Record what was fetched, with dates, in the report.

## Measuring after fixes

- Record the deploy date for each change. Changes take days to weeks to appear.
- **Indexing:** Page indexing counts and reasons; re-test fixed URLs with URL Inspection.
- **Search:** Performance report by page and query, compared over equal periods.
- **Rich results:** enhancement reports for structured data.
- **AI visibility:** see `ai-discoverability.md`.
- Don't attribute a traffic change to one fix without checking seasonality, other deploys and search updates.
