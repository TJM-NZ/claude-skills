# Structured Data

JSON-LD markup that describes a page's content to machines. Structured data does not boost rankings by itself; it can make pages **eligible** for rich results, and it helps systems understand entities.

## Principles

- **Format:** Google recommends JSON-LD (Documented). Put it in the initial HTML, not injected late by JavaScript.
- **Match the page:** markup must describe content users can see. Marking up hidden or absent content violates Google's guidelines and risks losing rich-result eligibility.
- **Eligibility changes.** Which types earn rich results, and the required properties, change over time and by site type. Some, such as FAQ and HowTo, have been restricted or reduced (verify the current status). **Check Google's Search gallery and the type's documentation before recommending a type.** Don't add markup only because a checklist lists it.
- Absolute URLs, ISO 8601 dates and durations (`PT1H30M`), arrays where arrays are required (for example, multiple `image` values).

## Common types

| Type | Typical use | Notes |
|------|-------------|-------|
| `Organization` | Homepage or About | name, url, logo, `sameAs` profile links; supports entity clarity |
| `WebSite` | Homepage | name and url; site name hints |
| `BreadcrumbList` | Deep pages | sequential `position`; matches visible breadcrumbs |
| `Article` / `BlogPosting` / `NewsArticle` | Editorial content | headline, image, `datePublished`, `dateModified`, author |
| `Product` + `Offer` | Product pages | price, currency, availability must match the page; `review` and `aggregateRating` only for genuine reviews |
| `Recipe`, `Event`, `JobPosting`, `LocalBusiness`, `SoftwareApplication`, `VideoObject`, `Course` | Matching content | Use each type's required and recommended properties from Google's docs |
| `Person` | Author pages | name, `sameAs`, job title when true |

## Checks

| Check | Problem to look for |
|-------|---------------------|
| Present where it would qualify | Pages that match a supported type but have no markup |
| Valid | Broken JSON, missing required properties, wrong types, relative URLs, bad date or duration formats |
| Matches visible content | Prices, ratings, dates, names differ from the page; markup for content that isn't shown |
| Genuine | Self-written or fabricated reviews and ratings (a spam policy violation) |
| Rendering | Markup only added client-side after load |
| Consistency | Multiple conflicting entities for the same thing; stale `dateModified` |
| Duplication | The same markup output twice by a theme and a plugin |

Combine several entities in one `@graph` or separate script tags, but keep them consistent and link them (for example, the Article's `author` references the `Person`).

## Validation

Google's Rich Results Test (eligibility), the Schema Markup Validator (syntax), and the Search Console enhancement reports (what Google actually found). Use the tools to confirm; reading code alone isn't enough.

## Impact guidance

Invalid or deceptive markup on key templates: High. Missing markup on a type that clearly qualifies: Medium to High, depending on page importance. Missing optional types: Low. Remember this is about eligibility, not ranking.
