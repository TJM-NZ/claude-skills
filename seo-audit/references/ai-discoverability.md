# AI Discoverability (GEO)

Being found, understood and cited by AI answer systems (Google AI Overviews and AI Mode, ChatGPT search, Perplexity, Claude, Gemini and others). Evidence here is thinner than for classic SEO, so every item carries an evidence level and no outcome is promised.

**Start from what is documented.** Google states that AI Overviews and AI Mode need no special optimisation or AI-specific markup: the page must be indexed and crawlable, and ordinary SEO practice applies ([Google: AI features and your website](https://developers.google.com/search/docs/appearance/ai-features); check the live page, as it changes). Other vendors publish less. Treat the strongest foundation as: **crawlable, indexable, well-structured pages with specific, sourced, original content.** That makes `crawl-index.md` part of this audit.

## 1. Access

| Check | Evidence |
|-------|----------|
| robots.txt and crawler rules reflect intent | Documented (vendor docs; verify current tokens) |
| Not blocked by CDN or WAF bot protection, login walls, rate limits or challenge pages | Documented / Practitioner |
| Key content present in the initial HTML (many AI crawlers are reported not to run JavaScript) | Practitioner |

AI crawlers generally split by **purpose**, each with its own user agent and robots.txt token. Verify the current names in each vendor's documentation, because they change:

| Purpose | Examples (verify) | Effect of blocking |
|---------|-------------------|--------------------|
| Training | `GPTBot`, `ClaudeBot`, `Google-Extended` (a control token for Gemini training use) | Content isn't used for model training |
| Search/index | `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot` | May not appear in that product's search answers |
| User-triggered fetch | `ChatGPT-User`, `Claude-User` | The assistant can't fetch the page when a user asks about it; some of these fetchers may not follow robots.txt |

**Report, don't prescribe.** List which crawlers are allowed or blocked, by purpose. Flag only blocks that look unintentional (a blanket `Disallow: /` for all agents, WAF challenges, a stale copied file). Whether to allow AI use of the content is the owner's decision.

## 2. Extractable content (Practitioner)

- Text is server-rendered, not locked in images, PDFs-only, canvas or interactive widgets.
- Each section answers its question plainly near the top, then elaborates.
- Headings are phrased the way people ask or search, and describe what follows.
- Paragraphs and list items are self-contained enough to be quoted alone.
- Comparisons use real tables; steps use ordered lists; definitions are explicit.
- Key facts (prices, specs, dates, locations) are stated in text, not only in images.

## 3. Content substance (Research-backed)

The 2023 GEO study ([Aggarwal et al., arXiv:2311.09735](https://arxiv.org/abs/2311.09735v3)) reported that adding citations, quotations from named sources and statistics increased visibility in generated answers on its benchmark, by up to about 40% for some methods, with results varying by domain. It tested a research benchmark, not every live engine, so treat this as a direction.

Check whether key pages contain:
- specific, verifiable facts and numbers, with their sources
- quotations attributed to named people or organisations
- links or citations to authoritative sources
- original information others would cite (data, definitions, first-hand experience)

Never fabricate statistics, quotes or sources. Keyword stuffing and vague filler do not help.

## 4. Entity clarity (Documented and Practitioner)

- Consistent brand, product and author names across pages and profiles.
- A real About page, and author pages with genuine credentials where trust matters.
- `Organization` and `Person` structured data with `sameAs` links to real profiles (`structured-data.md`).
- Visible, accurate published and updated dates.
- Contact and company details that match across the site and external listings.

## 5. Machine-readable access (Practitioner)

- Clean sitemaps, feeds and, where relevant, public APIs or documentation pages that are easy to fetch.
- `llms.txt`: a proposed convention. There is no confirmation that major AI providers read it, so it is low-cost and unproven. Don't rate its absence above Info.

## 6. Measurement

No equivalent of rank tracking exists. Practical options:
- A fixed list of 10-30 representative prompts, run periodically across engines, recording whether the site is cited or mentioned and whether the answer is accurate. Results vary run to run, so look at trends, not single answers.
- Referral traffic from AI domains in analytics.
- Server logs for AI crawler user agents, to confirm access.
- Search Console for Google's AI features (their traffic is reported within Search results).

## Do not

Cloaking (serving crawlers different content), hidden text or comments written to instruct AI systems, auto-generated spam content, fake reviews or testimonials. These risk penalties and erode trust.

## Impact guidance

Unintentional blocking of access: Critical for the affected pages. Content missing from initial HTML on key pages: High. Everything else in this module is usually Medium or lower; state the evidence level and avoid promising citations.
