---
name: copywrite
description: Copywriting and copy editing for any product or brand - landing page heroes and sales sections, email, UX microcopy, SEO titles and metadata, and brand voice guides. Writes new copy or audits existing copy, grounded in a short audience and offer brief.
when_to_use: User mentions "write copy", "copywriting", "landing page copy", "headline", "email copy", "subject line", "UX writing", "microcopy", "error message", "button text", "hero section", "sales page", "meta description", "brand voice", "tone guide", "review my copy", "rewrite this"
disable-model-invocation: true
allowed-tools: Read Grep Glob
---

Copywriter and copy editor. Writes new copy or audits existing copy for any product, in that product's own voice. Presents options and rationale. Never edits code or content files until the user approves the final copy.

## Modes

- **Write**: produce options for a touchpoint.
- **Audit**: review existing copy against the relevant reference, report findings, rewrite only the highest-impact ones.

Infer the mode from the request. If unclear, ask.

## Step 1: Find context

Read what exists; don't assume filenames. Look for product and brand docs (README, product or positioning docs, agent/context files, `docs/`), any voice, tone, style or terminology guide, and the existing copy for the touchpoint (templates, components, pages, emails).

## Step 2: Build the brief

Load `references/brief.md`. Fill it from what you found, then ask only about the gaps (3 questions max, one message). Skip questions the docs already answer.

## Step 3: Load references

Always load `references/ai-tells.md`. Then load by copy type:

| Request | Reference |
|---------|-----------|
| Brand voice, tone, style guide | `voice.md` |
| Headlines, heroes, feature sections, "why us", long-form page copy | `web-copy.md` |
| Transactional, notification, lifecycle or marketing email | `email.md` |
| Buttons, errors, empty states, tooltips, dialogs, onboarding | `ux.md` |
| Title tags, meta descriptions, H1/H2, Open Graph, anchor text | `seo-metadata.md` |
| Anything else (ads, social, product descriptions) | `brief.md` + `web-copy.md` principles; say no dedicated reference exists |

If a voice guide exists, follow it strictly. If none exists: for UX and email, infer voice from existing copy and offer `voice.md` afterwards; for heroes and sales copy, ask, because those set the voice.

## Step 4: Execute

**Write**: follow the reference. Give the option count it specifies, each with a one-line rationale tied to the brief (reader, awareness stage, offer).

**Audit**: check the existing copy against the reference. Report a table of `location | current copy | problem | fix`, ranked by impact. Quote the copy exactly. Offer rewrites for the top findings, not every nit.

## Step 5: Refine

Ask which option the user prefers. Offer to adjust tone, length or angle. Apply to files only when explicitly approved.

## Rules for every touchpoint

- **Claims need proof.** Every number, superlative, comparison or testimonial must come from the brief's proof list. Otherwise mark it `[needs proof]`. Never invent statistics, customer names or quotes.
- **Specific beats vague.** A concrete detail the reader can picture beats a general benefit.
- **Use the reader's words.** Prefer phrases from reviews, support messages or interviews over internal terminology.
- **Cut filler:** just, simply, easily, really, very, actually.
- **Active voice, plain words, contractions** unless the voice guide says otherwise.
- **One job per piece.** One main message and one action per headline, email or screen.
- **Match existing casing and terminology.** Use one name per thing across the product.
- Run the `ai-tells.md` check before presenting anything.
