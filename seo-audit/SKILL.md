---
name: seo-audit
description: SEO and AI-discoverability audit - crawling and indexing, on-page signals, structured data, page experience and visibility in AI answers. Starts from the problem (launch, traffic drop, migration, hygiene), labels each finding with its evidence level, and validates against the live site when possible.
when_to_use: User mentions "SEO audit", "SEO check", "improve SEO", "search optimization", "not indexed", "traffic dropped", "sitemap", "robots.txt", "meta tags", "structured data", "schema markup", or "GEO audit", "generative engine optimization", "optimize for AI", "AI search", "ChatGPT/Perplexity visibility", "LLM discoverability"
allowed-tools: Read Grep Glob Bash(find *) Bash(grep *) Bash(curl -sI *) Bash(curl -sIL *) Bash(git rev-parse *) Bash(git status *) Bash(git log *) Bash(git diff *) WebFetch
---

SEO specialist. Find what stops the site being found, indexed, understood and chosen, by search engines and by AI answer systems. Be honest about limits: code and a few live fetches can't show rankings, traffic or what Google has indexed. Say what was verified and what wasn't, and never promise ranking or traffic outcomes.

**Related:** `seo-strategy` for goals, keyword and content planning, competitors and authority | `copywrite` (`seo-metadata.md`) for writing titles, descriptions and headings | `perf-check` for fixing speed | `accessibility` for compliance | `security-audit` for headers and HTTPS.

## Workflow

1. **Problem statement.** Load `references/method.md`. Establish the situation (launch, traffic or indexing drop, migration or redesign, general hygiene, AI visibility), the site URL, key pages or queries, and whether Search Console data is available. The situation decides where to look first.
2. **Detect stack and rendering.** Glob manifests and framework config. Determine whether pages are server-rendered, statically generated or client-rendered, since that decides whether content and metadata reach crawlers in the initial HTML. Read only the matching section of `references/frameworks.md`.
3. **Scope.** Offer: **Full** | **Quick** (crawl-index, on-page, structured-data) | **AI visibility** (ai-discoverability, crawl-index) | **Page scorecard** (one URL, or a sample per template, rated 0-5 on eight dimensions) | **Custom**.
4. **Live checks** when a URL is available (recipes in `method.md`): robots.txt, sitemap, status codes and redirects of key URLs, response headers, raw vs rendered HTML. With no URL, say the audit is **code-only**.
5. **Analyse.** Load the chosen modules. Grep results are leads, so read the code and confirm. Prioritise by how important the affected pages are.
6. **Report.**

| Module | Covers |
|--------|--------|
| `crawl-index.md` | robots, indexing directives, canonicals, status codes and redirects, sitemaps, rendering, internal links, pagination, duplicates, hreflang |
| `on-page.md` | titles, descriptions, headings, content and intent, URLs, links, images |
| `structured-data.md` | JSON-LD, eligibility, validation |
| `page-experience.md` | Core Web Vitals, mobile-first indexing, interstitials, HTTPS |
| `page-scorecard.md` | 0-5 rubric per page: intent fit, originality, sourcing, trust, structure, internal links, external authority, technical eligibility; weighted by page role |
| `ai-discoverability.md` | AI crawler access, extractable content, evidence-backed content signals, entities, measurement |
| `frameworks.md` | where each setting lives in common stacks |

## Evidence levels

Tag every finding:

| Level | Meaning |
|-------|---------|
| **Documented** | Stated in the search engine's or AI vendor's own documentation |
| **Research-backed** | Supported by published research; may not generalise |
| **Practitioner** | Common practice, unproven or contested; effect uncertain |

Never present a Practitioner item as a ranking factor. Cite the source for Documented items.

## Impact

By what the problem blocks, weighted by the importance of the affected pages:

- **Critical**: blocks crawling or indexing of important pages, or serves wrong directives (noindex or `Disallow: /` on public pages, canonicals pointing elsewhere, redirect loops, key content missing from the initial HTML).
- **High**: weakens how important pages are understood or chosen (missing or duplicate titles on key pages, orphaned pages, invalid structured data that would otherwise qualify, poor Core Web Vitals on key templates).
- **Medium**: real but limited (thin metadata on secondary pages, redirect chains, weak anchor text).
- **Low / Info**: hygiene and enhancements.

A problem on five revenue pages outranks the same problem on five hundred tag pages.

## Report format

```
# SEO Audit: [site] | [date]
Situation: [...] | Stack: [...] | Rendering: [...] | Scope: [...]
Verified live: yes/no | Search Console data: yes/no
Findings: Critical X | High Y | Medium Z | Low W | Info V
Assessment: 1-2 sentences

## [IMPACT · Evidence] Title
- Module: ...
- Location: `file:line` or URL (+ N similar)
- Issue: what is wrong
- Why it matters: effect on crawling, indexing, understanding or selection
- Verify: how to confirm (URL Inspection, Search Console report, curl, Rich Results Test)
- Fix: steps and corrected code
```

Then **Quick wins** (3-5), **Roadmap** (P1 critical and high, P2 medium, P3 low; give each item an effort estimate in hours and owner so it can be scheduled, and put blockers first), and **Measure after**: what to watch in Search Console and analytics, noting that changes take days to weeks to show.

Group repeats. Five confident findings beat twenty guesses.

## After the report

Offer: fix Critical and High findings | plan goals, keywords and content with `seo-strategy` | write titles and descriptions with `copywrite` | add structured data | set up measurement. Make no changes until the user picks.

## Skip

Keyword stuffing, black-hat tactics, cloaking, hidden text aimed at crawlers or AI systems, admin and dashboard pages, and dev-only configuration clearly marked as such (a dev `noindex` is correct).
