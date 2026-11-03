# On-Page Signals

Titles, descriptions, headings, content, links, URLs and images. This module audits what exists; for writing replacements use `copywrite` (`seo-metadata.md`).

## Titles

- Present and unique on every indexable page; accurate to the content; not boilerplate ("React App", "Home").
- Key terms near the front, brand at the end (homepage excepted).
- Length: Google sets no fixed limit and truncates by pixel width (about 580-600px on desktop, roughly 50-60 characters, fewer with wide letters). Character counts are a proxy.
- Dynamic pages generate titles from content.
- Google may rewrite titles that are empty, stale, boilerplate or repeat the site name. If the displayed title differs from yours, the source title is probably the cause.

## Meta descriptions

- Present, unique and accurate on key pages. They are not a ranking factor; they influence the snippet and the click.
- Roughly 120-155 characters; Google often writes its own snippet from the page.
- Dynamic pages have a fallback for empty fields.

## Social metadata

Open Graph title, description and an absolute image URL (about 1200x630) on shareable pages, plus Twitter card tags if used. Missing social tags don't affect search ranking; rate Low to Medium.

## Headings

- A clear H1 per page that matches the page's topic. (HTML allows several; one is clearer and is common practice.)
- Logical hierarchy without skipped levels, describing the sections beneath.
- Headings used for structure, not for styling; no empty headings.

## Content

- **Intent match:** does the page deliver what someone searching for its main topic wants (answer, comparison, product, tool)?
- **Substance:** original, people-first content; not thin, duplicated, auto-generated filler or placeholder text. Google's guidance emphasises helpful content written for people.
- **Freshness and accuracy:** dates visible and consistent with any markup; outdated pages updated or retired.
- **Keywords:** the main term appears naturally in the title, H1, opening text and URL. Stuffing is a problem; exact-match density isn't a goal.
- **Authorship:** for topics where trust matters (health, finance, safety), clear authorship and sourcing.
- **Readability:** short paragraphs, lists and tables where they help.
- **Cannibalisation:** several pages targeting the same query and competing; consolidate or differentiate.

## URLs

Readable, lowercase, hyphen-separated, stable; descriptive slugs rather than opaque IDs; no session IDs; shallow for important content. Changing URLs needs permanent redirects.

## Internal links and anchors

- Anchor text describes the target ("pricing plans"), not "click here" or "read more".
- Important pages are linked from relevant, crawlable places; breadcrumbs on deep pages.
- Related-content links so no page is a dead end.

## Images

- `alt` text describes the image's content and purpose; decorative images get empty `alt`. No keyword stuffing, no filenames.
- Width and height set, appropriate size and format, lazy-loading below the fold (not the LCP image).
- Meaningful filenames help, but are a minor signal.
- Images that carry text content have the text available elsewhere.

## Links outward

Sensible `rel` on paid, sponsored or user-generated links (`sponsored`, `ugc`); broken external links fixed.
