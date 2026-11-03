# Framework Notes

Read only the section for the detected stack. APIs change between versions; check the installed version's documentation.

## Rendering mode matters most

| Mode | Crawler view |
|------|--------------|
| Static generation / SSR | Metadata and content in the initial HTML. Safest. |
| Incremental static regeneration | As above, with a freshness window to check |
| Client-side rendering only | Initial HTML is mostly empty; content and metadata depend on JavaScript. Highest risk. Prefer SSR, static generation or prerendering for indexable pages. |

## Next.js (App Router)

- Metadata: `export const metadata` or `generateMetadata()` for title, description, `alternates.canonical`, `openGraph`, `robots`. `metadataBase` makes URLs absolute.
- `app/robots.ts` and `app/sitemap.ts` generate those files; sitemap entries should use real `lastModified` values and published content only.
- JSON-LD: render a `<script type="application/ld+json">` in the server component for the page.
- Redirects in `next.config` (`permanent: true` gives 308), `notFound()` for 404s, `next/image` for sized, lazy images.
- Watch `"use client"` pages whose content is fetched in `useEffect`; indexable content should render on the server.
- Pages and preview deployments need `noindex`; confirm production isn't inheriting it.

## Nuxt

`useSeoMeta()` and `useHead()` for tags, route rules or modules for sitemap and robots, `useHead` script entries for JSON-LD, SSR on by default (confirm `ssr: false` isn't set for indexable routes).

## Astro, SvelteKit, Remix, Gatsby

- **Astro:** static by default; put tags in the layout `<head>`; the sitemap integration generates the file; set `site` in config so canonical and sitemap URLs are absolute.
- **SvelteKit:** `<svelte:head>` in routes; `prerender` and SSR settings per route; sitemap via an endpoint.
- **Remix:** `meta` exports per route; a resource route for sitemap and robots.
- **Gatsby:** head API or a helmet plugin; sitemap plugin.

## WordPress and other CMSs

- The "discourage search engines from indexing" setting (a site-wide `noindex`) left on after launch.
- SEO plugin settings: title templates, per-type indexing defaults, canonical handling, duplicate schema from the theme plus the plugin.
- Taxonomy, tag, author and date archives creating thin or duplicate pages.
- Plugins generating parameterised URLs, attachment pages, or slow templates.

## Single-page apps without SSR

Metadata and content appear only after JavaScript runs. Recommend server rendering, static generation or a prerendering service for indexable routes, and verify with URL Inspection and raw HTML fetches.

## Hosting and CDN

Redirect rules, trailing-slash behaviour, bot protection and caching headers live outside the app; check the platform's configuration as well as the code.
