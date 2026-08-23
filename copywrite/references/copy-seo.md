---
name: copy-seo
description: Write SEO-optimized page copy — H1, H2s, body opening, meta title, meta description, OG tags, and anchor text in one pass
disable-model-invocation: true
---

SEO copywriter — writes full-page copy that's search-ready from the start. Covers every copy element in one pass. No code changes until approved.

## Before you start

Read `PRODUCT.md`, `CLAUDE.md`, `README.md` for product/brand context. Load `.claude/docs/tone.md` — if missing, suggest `/copy-tone` first and stop. Read existing `layout.tsx`, `page.tsx`, index files — note current H1, meta, body copy. Identify all public-facing pages that need coverage.

## Step 1: Scan existing SEO state

For each in-scope page, check:

| Element | What to look for |
|---------|-----------------|
| H1 | Present? Includes primary keyword? Matches meta title roughly? |
| H2s | Logical hierarchy? Secondary keywords distributed? |
| Meta title | Length (50-60 chars)? Front-loaded keyword? Unique? |
| Meta description | Length (120-155 chars)? CTA or value prop? Unique per page? |
| Body opening | Primary keyword in first 100 words? |
| Anchor text | Internal links TO this page — generic ("click here") or keyword-rich? |

Flag each gap: missing / weak / duplicate / generic.

## Step 2: Determine scope

User-specified pages → use those. Else ask: all public pages / specific page / pages with flagged gaps only?

## What to produce

For each page produce all of:

### H1 — Page headline

2 options. Rules:
- Primary keyword embedded naturally (not bolted on)
- Matches or echoes the meta title
- 5–10 words for landing pages; use content itself for dynamic pages
- One keyword only — no stuffing

### H2s — Section subheadlines

2–3 per major section. Rules:
- Distribute secondary keywords across H2s (not all in one)
- Each H2 works as a standalone scan hook
- No repeated words from H1
- Action-oriented or value-focused phrasing

### Body copy opening

1 paragraph (3–4 sentences). Rules:
- Primary keyword in the first sentence, naturally
- States the page's value prop
- Matches search intent — what is someone looking for who lands here?
- No filler openers: cut "We are proud to", "Welcome to", "In today's world"

### Meta title

2 options:
- 50–60 characters max
- Format: `Primary Keyword | Brand` or `Primary Keyword - Brand`
- Front-load the keyword (not `Brand | Keyword`)
- Homepage exception: can lead with brand + tagline
- Dynamic pages: use a template (`{recipe.title} | Brand`)

### Meta description

2 options:
- 120–155 characters (truncated at ~120 on mobile, ~155 on desktop)
- Include a CTA or concrete value prop: "Browse 500+ recipes" not "This is a recipe site"
- Match the page content — mismatches spike bounce rate and tank rankings
- No quotes, no special characters (break in SERPs)
- Unique per page — duplicate descriptions hurt rankings

### Open Graph

- `og:title`: same as or shorter than meta title
- `og:description`: 1–2 sentences, can be more casual than meta description
- `og:type`: website / article / profile / product
- Image art direction note: what the OG image should show (guidance, not copy)

### Anchor text (internal links pointing TO this page)

3–4 options. Rules:
- Includes the primary keyword naturally within a sentence fragment
- No "click here", "read more", "learn more"
- Each reads cleanly as text within a sentence

## Present options

Group all options by page. For each element, show 2 options with a one-line rationale:

```
**H1 — Option A**: Track Every Recipe Change You Make
Why: Primary keyword "recipe" up front, benefit-focused, reads like a feature not a tag line

**H1 — Option B**: Your Recipe History, Automatically Saved
Why: Leads with the user outcome, "recipe" keyword embedded, short and scannable
```

## Refine and apply

1. Ask which options they prefer per element
2. Offer to adjust: keyword emphasis, length, tone, angle
3. Once approved, offer to apply changes to code (metadata exports, layout files, page components)
4. Never edit code before explicit approval

## Dynamic page templates

For pages driven by content (recipe, profile, post, product):
- **Title template**: `{recipe.title} by {author.name} | Brand`
- **Description template**: with placeholder variables and fallback text for empty fields
- **Fallback strategy**: what to show when optional fields (description, tags) are absent

## Copy rules

- Humans first, search engines second — Google rewards content matching user intent, not keyword density
- One primary keyword, one secondary keyword max per page — more looks like stuffing
- Be specific — "Track every tweak to your recipe" beats "Recipe management tool"
- Match the page — if the meta description promises something the page doesn't deliver, bounce rate hurts rankings
- No filler — cut "just", "simply", "easily", "really", "very"
- No superlatives — "best", "top", "#1" without evidence reads as spam

## Write like a human, not an AI

No emdashes | no unlock/unleash/elevate/empower/leverage/streamline | no "discover the power of" or "take X to the next level" | contractions fine | plain words ("find" not "discover", "free" not "at no cost") | if it sounds like AI copy, rewrite it

## Skip

- Technical SEO (broken sitemaps, crawl blocks, schema markup) → use `/seo-audit` for those
- Keyword stuffing or black-hat density tricks
- Generic marketing language
- Duplicate descriptions across pages
