# SEO Audit

SEO and AI-discoverability audit. Starts from the problem (launch, traffic or indexing drop, migration, general hygiene, AI visibility), checks the code and the live site, and labels each finding with its evidence level so unproven tactics aren't presented as ranking factors.

## Modules

| Module | Covers |
|--------|--------|
| `method.md` | Problem statement, what an audit can and can't see, live-check recipes, measuring after fixes |
| `crawl-index.md` | robots, indexing directives, canonicals, status codes and redirects, sitemaps, rendering, internal links, pagination, duplicates, hreflang |
| `on-page.md` | Titles, descriptions, headings, content and search intent, URLs, links, images |
| `structured-data.md` | JSON-LD, rich-result eligibility, validation |
| `page-experience.md` | Core Web Vitals, mobile-first indexing, interstitials, HTTPS |
| `page-scorecard.md` | 0-5 per-page rubric on eight dimensions (intent, originality, sourcing, trust, structure, internal links, external authority, technical), weighted by page role; a diagnostic, not a ranking predictor |
| `ai-discoverability.md` | AI crawler access by purpose, extractable content, evidence-backed content signals, entities, measurement |
| `frameworks.md` | Where each setting lives in Next.js, Nuxt, Astro, SvelteKit, Remix, Gatsby, WordPress and plain SPAs |

## How it works

1. Establishes the situation and which pages matter.
2. Detects the stack and rendering mode (server, static or client-rendered).
3. Runs a Full, Quick, AI-visibility, Page scorecard or Custom scope.
4. Fetches robots.txt, sitemap, headers, redirects and raw HTML when a URL is available; otherwise it is marked code-only.
5. Reports findings by impact and evidence level, with a "Verify" step for each and a plan for measuring afterwards.

## Evidence levels

- **Documented**: stated in the search engine's or AI vendor's own documentation.
- **Research-backed**: supported by published research; may not generalise.
- **Practitioner**: common practice, unproven or contested.

## Principles

- Impact follows what a problem blocks, weighted by the importance of the pages affected.
- No promises about ranking, traffic or AI citations.
- AI crawler rules are reported by purpose (training, search, user fetch); allowing or blocking is the owner's decision.
- Titles and descriptions are audited here and written with `copywrite`.

## Related

`copywrite` (`seo-metadata.md`) | `perf-check` | `accessibility` | `security-audit`
