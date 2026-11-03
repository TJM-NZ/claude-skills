# SEO Copy and Metadata

Writes the search-facing text for a page in one pass: title tag, meta description, H1, H2s, opening paragraph, Open Graph and internal anchor text. People first, search engines second: Google rewards pages that match what the searcher wanted.

**Out of scope:** crawlability, sitemaps, schema markup, performance. Use `seo-audit`.

## Step 1: Scan existing state

For each in-scope page, find the current values and flag each as missing, weak, duplicate or generic:

| Element | Check |
|---------|-------|
| Title tag | Present, unique, key term near the front, matches the H1's topic |
| Meta description | Present, unique, states a concrete benefit, matches the page |
| H1 | One per page, includes the primary keyword naturally |
| H2s | Logical hierarchy, secondary terms spread across them |
| Opening paragraph | Primary term in the first sentence, matches search intent |
| Anchor text | Internal links to this page: descriptive, not "click here" |

Scope: user-named pages, else ask (all public pages, one page, or only pages with gaps).

## Step 2: Intent and keywords

From the brief: what is a person searching for when they land here (information, comparison, a specific product, ready to buy)? Use **one primary and one secondary keyword** per page. Confirm them with the user or propose 2-3 candidates. Don't invent search volume data; if volume matters, ask for it or say it is unverified.

## What to produce (2 options each unless noted)

### Title tag

- Primary term near the front; brand at the end (`Primary term | Brand`). The homepage may lead with brand.
- Length: Google sets no fixed limit and truncates by pixel width, roughly 580-600px on desktop (third-party estimates). That's about 50-60 characters, fewer with wide letters. Treat the count as a proxy and check with a pixel-width preview.
- Describe the page honestly. Google rewrites titles that are empty, stale, boilerplate, or repeat the site name, so avoid those.

### Meta description

- About 120-155 characters (descriptions truncate near 920px desktop and 680px mobile; estimates vary).
- A concrete benefit or fact plus a reason to click. "Compare 40 invoicing tools by price and features" beats "This page is about invoicing".
- Matches what the page delivers. Unique per page. Avoid double quotes, which can truncate the snippet.
- Google often shows its own snippet; the description is a bid, not a guarantee.

### H1

One per page. Primary keyword embedded so it reads as a real headline. Echoes the title tag without duplicating it. For landing pages, treat it as the hero headline (`web-copy.md`).

### H2s

2-3 per major section. Spread secondary terms; each works as a standalone scan hook. Don't repeat the H1's words.

### Opening paragraph (3-4 sentences)

Primary term in the first sentence, naturally. State the value and answer the likely intent immediately. No "Welcome to" or "In today's world".

### Open Graph

- `og:title`: same as, or shorter than, the title tag.
- `og:description`: 1-2 sentences; can be warmer than the meta description.
- `og:type` and an art-direction note for the share image (guidance, not copy).

### Anchor text (3-4 options)

Descriptive phrase that includes the target page's topic and reads naturally inside a sentence. Never "click here" or "read more".

## Dynamic pages

For templated pages (products, profiles, posts, listings): write a title template, a description template with placeholders, and a fallback for empty fields.

```
Title:       {item.name} by {author.name} | Brand
Description: {item.summary, first 120 chars} | fallback: "Browse {item.category} on Brand."
```

## Rules

- No keyword stuffing; if it sounds forced, rewrite.
- Never promise in metadata what the page doesn't deliver.
- No superlatives ("best", "#1") without evidence.
- Different pages, different titles and descriptions.
- Don't state rankings, traffic or conversion effects as certain. Search results vary.

## Present

Group by page. Per element: 2 options, each with character count and a one-line rationale. Once approved, offer to apply to metadata files or templates.
