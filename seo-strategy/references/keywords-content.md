# Keywords, Intent and Content Architecture

## Seed from the repo

Without a keyword tool, build candidates from what the site already says and what customers ask:

- Offer and feature names, category and product titles, docs headings, FAQ questions, support or issue-tracker language.
- Existing Search Console queries, if provided: the best seed there is (queries ranking on page two are the cheapest wins).
- SERP features read live: People Also Ask, related searches and autocomplete for each head term (`competitors-serp.md`).

Label every volume or difficulty number with its source. With no tool, don't invent numbers: rank by intent fit and SERP shape (can this site realistically compete?), and say volumes are unmeasured.

## Classify intent

| Intent | Looks like | Page type that answers it |
|--------|-----------|---------------------------|
| Informational | how, what, why, guides | Article, guide, docs |
| Commercial investigation | best, vs, alternatives, reviews | Comparison, list, review |
| Transactional | buy, pricing, sign up, near me | Product, category, pricing, location |
| Navigational | brand or product name | Home, product, login |

The live SERP decides the intent, not the keyword. If the top results are all product pages, a blog post won't match, and the reverse.

## Keyword-to-page map

One primary target per page, with a few supporting terms of the same intent. Build the table from the page inventory:

```
| Theme | Primary query | Intent | Page | Status | Evidence |
| ...   | ...           | ...    | /url or NEW | exists / thin / missing / cannibalised | Observed SERP / Measured GSC |
```

Statuses: **exists** (page matches intent), **weak** (page exists but misses intent or depth), **missing** (new page needed), **cannibalised** (two pages compete: merge or differentiate), **wrong type** (SERP wants a different page type).

## Architecture

- **Clusters.** A hub page for a broad topic, with supporting pages for its specific questions, all linked both ways with descriptive anchors. Topical authority is a practitioner concept: the evidence is broad agreement and case studies, not a published ranking factor. Build clusters because they serve readers and make internal linking clear, not to chase a score.
- **Depth over count.** Cover a topic until the questions the SERP shows are answered. A cluster of three solid pages beats thirty thin ones.
- **Programmatic pages** (locations, integrations, products from data): only with unique value per page (real data, useful differences). Template pages with swapped nouns are a spam risk. Check indexing and quality on a small batch first.
- **Internal links.** Plan from the money pages: which hubs and articles should link to them, with what anchors. Note orphan candidates.
- **Refresh vs new.** Refresh an existing page when it is more than about a year old on a stable topic, ranks on page two or three, or its intent has drifted. Publish new when no page can match the intent. Merge and redirect when two pages split the same query.
- **Cannibalisation.** Two pages ranking for one query: pick the stronger, merge the other into it with a 301, and update internal links.

## Page-type structure

Match the structure to the page's job; the live SERP shows what readers of that query expect. Use as a starting template, then check against the SERP leaders. Practitioner unless noted.

| Page type | Structure | Evidence to include | Common failure |
|-----------|-----------|---------------------|----------------|
| Guide or article | Answer in the opening, then sections as questions the SERP shows; summary or next step | Named sources, own examples or data, author and update date | Generic overview that restates the top results |
| Tool or calculator | The tool above the fold, then how it works, the formula or method, worked examples, FAQs | Method and sources for formulas, tested examples | Tool hidden below long text, or no explanation of the maths |
| Comparison or alternatives | Verdict or criteria first, table of options, per-option sections, who each suits | Facts you checked, dates, what was tested, honest drawbacks | Self-promotion with no real drawbacks, stale pricing |
| Product or listing | Name, key facts and price, images, options, reviews, shipping and returns, related items | Real specs and reviews, markup that matches the page | Thin text, duplicated manufacturer copy |
| Hub or category | Short intro, clearly grouped links with descriptive anchors, filters | Curation that adds judgement | A bare link list, or indexable filter permutations |
| Entity page from user content (recipe, profile, listing) | Template with a descriptive title, a summary, structured fields, related items | Template-level markup, author attribution, quality gate on what gets indexed | Thin or duplicate submissions indexed at scale |
| Docs or reference | Task-oriented headings, definition first, examples, links to related pages | Accurate, versioned details | Outdated pages with no dates |
| Location or service | Service and area details, proof (reviews, photos, credentials), contact | Real details, consistent name, address and phone | Near-identical pages with swapped place names |

Across types: descriptive title and H1 that don't exaggerate, headings that describe their sections, scannable lists and tables where content fits, internal links in and out, and passages that make sense when quoted alone. Google's documented bar for content is original information and analysis, substantial value compared with other results, and clear sourcing and authorship (see `seo-audit/references/page-scorecard.md`).

## Content briefs

For each new or refreshed page, give the writer: primary query and intent, the question to answer in the first paragraph, subtopics from the SERP, what original value the page adds (data, experience, examples, a tool), who the author is, internal links in and out, and the call to action. Titles and copy are written with `copywrite`.

## AI answers

Put a direct, extractable answer early, then depth that earns the click. This is practitioner advice with no documented guarantee. Google states AI features need no special markup (see `seo-audit/references/ai-discoverability.md`).

## Do not

Mass-produce pages from a keyword list, rewrite competitor pages, target terms the offer can't satisfy, or force a keyword onto a page whose intent doesn't match.
