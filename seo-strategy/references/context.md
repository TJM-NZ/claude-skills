# Context: Inferring the Brief from the Repo

Goal: arrive at the user's first reply with a brief already drafted. Every row cites the file it came from. Anything not found is **unknown**, never guessed.

## Where to look

| Question | Look in | Signals |
|----------|---------|---------|
| What is it? | README, `CLAUDE.md`/`AGENTS.md`, `package.json` description, homepage and about copy, `<title>` and meta in layouts | Product, offer, audience, tone, positioning |
| Business model | Routes and dependencies | See table below |
| Page inventory | Route files, `sitemap` config, CMS or content folders (`content/`, `posts/`, MDX, `data/`) | Counts by page type |
| Markets | i18n config, locale folders, currency and `hreflang`, address and phone formats, `LocalBusiness` markup | Languages, countries, a physical service area |
| Conversion goals | Forms, checkout, signup and booking routes; analytics and event calls (GA, PostHog, Plausible, Segment); webhook handlers | What counts as a win and whether it's measured |
| Existing SEO | Metadata code, `robots`, sitemap, JSON-LD, redirects, canonical logic | What exists, what `seo-audit` should check |
| Content assets | Blog and docs folders, dates in front matter, authors | Volume, freshness, authorship |
| Competitors and references | README, docs, comparison pages, "alternatives" copy, issue trackers | Named rivals or category terms |
| Capacity | Contributors in `git log`, CI, CMS presence | Who can ship pages and fixes |
| Brand and entity | Social links, `sameAs`, org name variants, Google Business Profile links | Entity consistency |

**Content that lives in a database** (user-generated recipes, listings, products) is invisible to the repo, and it is often the main asset. Find the schema and the public/indexable condition (visibility, status flags), then ask for the count, or offer a read-only count query with the user's consent. Never query production without it.

**Analytics:** a `capture(` grep undercounts. Also check provider setup (autocapture or pageview settings, tag manager, consent gating), server-side events (payment webhooks, auth callbacks) and any tracking docs. Call goals "unmeasured" only after those.

**Foundations:** if the repo already shows complete technical SEO (sitemap, canonicals, hreflang, robots, structured data, rendering in initial HTML), skip fixes in the plan and send `seo-audit` only blockers it must confirm live (indexing, canonicals). Put the effort in demand, content and authority.

## Business model signals

| Model | Signals |
|-------|---------|
| Ecommerce | Product and cart routes, Stripe or Shopify, `Product`/`Offer` markup, SKUs, category pages |
| SaaS or B2B | Pricing, signup, demo or contact forms, docs, integrations, changelog, comparison pages |
| Local or service | Address, hours, service-area pages, bookings, `LocalBusiness`, map embeds, phone as primary call to action |
| Publisher or content | Articles, authors, categories, ads or newsletter signup, high content volume |
| Marketplace or directory | Listings, search, user-generated pages, faceted filters, profiles |
| Portfolio, brand or app landing | Few pages, no transaction, app store links |
| Internal or private tool | Auth on every route, no public pages. Say SEO doesn't apply and stop |

A site can be two models (SaaS with a content blog). Name the primary one and the one that feeds it.

## Page inventory

Count by type, not by URL: home, category or hub, product or listing, article, comparison or alternative, docs, location, pricing, utility. A table of type, count, template file and whether it's indexable is enough. Dynamic routes (`[slug]`) are one template that may produce thousands of pages: note the data source.

## The inferred brief

```
| Item | Value | Source |
| Offer and audience | ... | README, home copy |
| Model | primary + supporting | routes, deps |
| Markets | ... | i18n config |
| Win events | e.g. signup, checkout | routes, event calls |
| Measured today | yes/no, which tool | analytics code |
| Page types | type: count | route files |
| Content | count, newest date | content folder |
| Competitors named | ... | README or none |
| Unknown | ... | ask |
```

## What to ask (only what changes the plan)

1. The goal and a target or time horizon ("more signups" is a direction; "50 qualified signups a month by June" is a goal). Default: the highest-value win event found.
2. Search Console and analytics access or exports. Without them, say all numbers are unmeasured.
3. Three competitors or "who do customers compare you to?". Default: derive from SERPs for the offer's head terms.
4. Who can write and who can ship code, and roughly how many hours a month. Default: assume one maintainer and a small budget.
5. Anything the repo contradicts or can't show: a planned launch, a rebrand, a migration, markets not yet coded.

If the answers are "don't know", proceed with defaults and list them under Risks and unknowns.
