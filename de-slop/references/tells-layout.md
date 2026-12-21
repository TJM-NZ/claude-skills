# Layout Tells

Layout tells concern structure: the page reads as a template because its skeleton is the template.

## Signals

| Signal | Utility-class form | CSS / markup form |
|--------|--------------------|-------------------|
| Equal-column card grids | `grid-cols-3`, `md:grid-cols-3`, `lg:grid-cols-4` | `grid-template-columns: repeat(3, 1fr)` |
| Centre-everything | many `text-center`, `mx-auto`, `items-center justify-center` | `text-align: center`, `margin: 0 auto`, centred flex |
| Landing template sections | components named Hero, Features, Testimonials, Pricing, FAQ, CTA, LogoCloud, Stats | same section names or ids |
| Dashboard boilerplate | `StatCard`, `MetricCard`, "Total Users", "Active Users", "Recent Activity" | same |
| Uniform spacing | the same `py-24`, `gap-8`, `p-6` on nearly every section | the same padding and gap values everywhere |
| One width everywhere | the same `max-w-*` on every container | the same `max-width` on every wrapper |

Count the spacing and width values; a distribution dominated by one value on every element means no spacing decisions were made.

## Patterns

| Pattern | Why it reads as generated | Usually fine when |
|---------|--------------------------|-------------------|
| Hero, logo cloud, three feature cards, testimonials, pricing, FAQ, CTA, in that order | The default SaaS landing skeleton | The content truly fits and each section earns its place |
| Every section centred: heading, subheading, button | No asymmetry, no reading path | Short single-message pages |
| Three equal cards in a row for anything with three items | Symmetry chosen for tidiness, not content | The items are truly parallel |
| Every collection rendered as the same card grid | One layout answer for every content type | Content is uniform (a catalogue) |
| Dashboard: four stat cards, one line chart, one table | The default admin template | These are the real top four things users act on |
| Sidebar, top bar, breadcrumb, title and action button, identical on every page | Shell applied by rote | Deep navigation that needs it |
| Same padding between every pair of elements | No grouping: nothing is tight, nothing separated | The design system defines a rhythm |
| Every section the same width and background | No pacing | Long-form document |
| Equal visual weight everywhere | Nothing says where to look first | Pure lookup UI |
| Table or form squeezed into a narrow centred column | Marketing layout used for an app screen | Reading-focused content |
| Giant headings and generous padding on tools used all day | Wrong density for the task | Onboarding and empty states |
| Alternating "text left, screenshot right" rows | Stock feature-row pattern | The screenshots are real and specific |
| Hero leads with abstract art while the product or place is hidden below | The first screen doesn't show the offer | The art is the product (a creative tool, a gallery) |
| Cards inside cards | Containers stacked for grouping that spacing would do | Never needed: flatten one level |
| Big number, small label, supporting stats, accent (the hero-metric block) | The default proof strip; the numbers are often invented | The figures are real, sourced and the page's point |
| Fewer than about five distinct section jobs on a long marketing page, or sections repeating one structure | Padding to length with the same block | The page is deliberately short |

## Check before reporting

- List the page's sections in order. If it matches the default skeleton with the names swapped, that is the finding.
- Ask what the user does on this page. Does the layout put that first, at the density the task needs?
- Is there at least one place where the layout breaks the grid or changes density on purpose?
- Compare mobile and desktop; generated layouts often just stack.
- For product UIs, compare density with comparable tools: would a daily user find this too sparse?
