# Authority: Links, Mentions and Presence

Evidence level for this module is mostly **Practitioner**: practitioners treat links and brand mentions as important for competitive terms, but Google publishes little on weighting, and the workflow detail here comes from industry experience, not documentation. Say so in the plan.

## Start with what the site controls

- **Fix internal authority first.** Link from strong pages to important ones; broken internal links and orphaned pages waste what's already earned (`seo-audit`).
- **Reclaim.** Unlinked brand mentions (ask for a link), broken inbound links (redirect the dead URL), and lost links worth recovering.
- **Entity consistency.** The same name, description, logo and profile links everywhere: site, `Organization` markup with `sameAs`, social, directories, app stores, Wikipedia or Wikidata only if the entity qualifies. For local businesses, a complete and accurate Google Business Profile and consistent name, address and phone data.

## Earning links (the durable options)

| Approach | Fits | Note |
|----------|------|------|
| Original data, research or a free tool others cite | Any model with something to measure | Highest effort, strongest asset. Needs a real insight |
| Useful reference pages (guides, glossaries, templates, calculators) | Content and SaaS sites | Link when it's the best answer |
| Digital PR: a story, expert comment or data for journalists | Brands with something newsworthy | Slow, uncertain per pitch; plan for volume of pitches, not one |
| Partnerships and integrations | SaaS, marketplaces | Partner and directory pages, co-marketing |
| Local and community | Local or service | Sponsorships, associations, local press, supplier pages |
| Genuine guest contribution | Experts with a point of view | For readers and reputation first |
| Reviews and listings | Ecommerce, local | Real reviews on real platforms; follow each platform's rules |

Per tactic, state the asset needed, who owns it, the hours, and what success looks like (links or mentions from relevant sites, not a raw count).

## Evaluating a link or a link profile

Practitioner criteria (no search engine publishes link weights; metrics like DR, DA and Authority Score are third-party estimates, read relative to your competitors, never as absolute grades). Rate a link 0-5 overall (consistent with `seo-audit` scorecards) using these tests. A paid, exchanged or automated origin without correct `rel` caps the rating at 1; weak relevance caps it at 2:

| Test | Good sign | Bad sign |
|------|-----------|----------|
| Relevance | The linking page and its site cover a related topic | Unrelated site, or a page that exists only to hold links |
| Real audience | The linking page gets search or referral traffic | No traffic, no history |
| Editorial context | Inside body text, where it helps the reader | Footer, sidebar, sitewide, signature |
| Anchor | Mostly brand, URL or natural phrases | Repeated exact-match commercial anchors (a thin heuristic: many guides suggest keeping them a small share) |
| Origin | Given freely, or earned by something worth citing | Paid, exchanged, requested by contract or automated |
| Qualification | Correct `rel` where needed | Paid link passing ranking credit |

Profile-level: look for a mix of sources, steady growth, anchors that look natural and no sudden spikes from low-quality sites. Check Search Console's Links report first (it's the user's own data); use a link tool's export only if available and cite it.

### `rel` values (Documented)

| Link | Value |
|------|-------|
| Advertisement or paid placement | `sponsored` (`nofollow` is still acceptable) |
| User-generated content (comments, forums) | `ugc` |
| Anything you don't want to vouch for | `nofollow` |
| Normal editorial link | none |

Google treats link spam as links created "primarily for the purpose of manipulating search rankings". Its examples include buying or selling links for ranking, excessive link exchanges, automated link creation, requiring a link in a contract without letting the owner qualify it, advertorials or guest posts with paid, optimised-anchor links, low-quality directories, forum signatures with optimised links, and low-value content made to manipulate linking.

### Distributed links (widgets, embeds, badges, themes, footers)

Google lists "keyword-rich, hidden, or low-quality links embedded in widgets that are distributed across various sites" and "widely distributed links in the footers or templates of various sites" as link spam. A widget or embed that places a link on many third-party sites is a link-building asset only if the link is a plain, visible attribution that gives readers something useful (a credit, a link to the source recipe or tool), not a keyword anchor or a hidden one. Before planning an embed as an authority play, read the code that outputs the link, and consider `nofollow` or `sponsored` where there's doubt. Treat an unaudited distributed link as a risk, not an asset.

## Brand mentions and AI answers

AI answer systems cite sources they can find and trust. Practitioners point to mentions on authoritative third-party pages, original sourced content and a consistent entity as the levers. Treat as Practitioner. Measure with a fixed prompt set; don't promise citations.

## Risk

Google's spam policies cover link schemes: paying for links that pass ranking, large-scale exchanges, automated link creation, private blog networks, and excessive guest-post links with optimised anchors. Penalties and quiet devaluation are possible. Flag any of this found in the repo, the user's plan or a vendor proposal. Sponsored or paid links need the appropriate `rel` attributes. Disavow only for a clear unnatural-links problem, with evidence.

## Plan output

Short list of 2-4 authority moves, each with: asset, target sites or audience, owner, hours, timing, measure. Put them in the roadmap with the same scoring as everything else, and put them after the foundation (indexable pages, intent-matched content) is in place.
