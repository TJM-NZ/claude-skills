# Layout Tells

Layout tells are about structure: the page reads as a template because its skeleton is the template.

## Grep Patterns

```bash
# Repeated equal-column card grids
grep -rnE "grid-cols-(2|3|4)|md:grid-cols-3|lg:grid-cols-3|lg:grid-cols-4" --include="*.tsx" --include="*.jsx" --include="*.vue" | head -30

# Centred-everything
grep -rnE "text-center|mx-auto|items-center justify-center|justify-center items-center" --include="*.tsx" | wc -l

# Landing template section names
grep -rniE "Hero|Features|Testimonials|Pricing|FAQ|CTA|CallToAction|Newsletter|LogoCloud|Stats" --include="*.tsx" -l | head -20

# Dashboard stat-card boilerplate
grep -rnE "StatCard|MetricCard|KpiCard|Stats?Grid|TotalRevenue|Total Users|Active Users|Recent Activity" --include="*.tsx" | head -20

# Uniform spacing
grep -rhoE "\b(p|py|px|gap|space-y|mb|mt)-(4|6|8|12|16|20|24)\b" --include="*.tsx" | sort | uniq -c | sort -rn | head -10

# Container/max-width uniformity
grep -rhoE "max-w-(sm|md|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl)" --include="*.tsx" | sort | uniq -c | sort -rn
```

## Patterns

| Pattern | Why it reads as AI | Usually fine when |
|---------|-------------------|-------------------|
| Hero → logo cloud → 3 feature cards → testimonials → pricing → FAQ → CTA, in that order | The default SaaS landing skeleton | Content genuinely fits and each section earns its place |
| Every section centred: centred heading, centred subheading, centred button | No asymmetry, no reading path | Short, single-message pages |
| Three equal cards in a row for anything with three items | Symmetry chosen for tidiness, not content | Items are truly equal and parallel |
| Every list/collection rendered as the same card grid | One layout answer to every content type | Content is uniform (a product catalogue) |
| Dashboard: four stat cards over one line chart over a table | The default admin template | These are the real top-4 metrics users need |
| Sidebar + top bar + breadcrumb + page title + action button, identical on every page | Shell applied by rote | Complex app with real depth of navigation |
| Uniform spacing (`py-24`, `gap-8` everywhere), no tight/loose contrast | No density hierarchy: nothing grouped, nothing separated | Design system defines a spacing rhythm |
| Every section same width and same background | No pacing across the page | Long-form document view |
| Equal visual weight on every element | Nothing tells the user where to look first | Purely reference/lookup UI |
| Wide empty margins on data-heavy screens (a table in a narrow centred column) | Marketing layout used for an app screen | Reading-focused content |
| Marketing layout inside the app (giant headings, generous padding on tools people use all day) | Wrong density for the task | Onboarding/empty states |
| Two-column "text on one side, screenshot/illustration on other", alternating | Stock feature-row pattern | Screenshots are real and specific |

## What to check before reporting

- Sketch the page's skeleton as a list of sections. If it matches the default order with names swapped, that is the finding.
- Ask what the user does on this page. Does the layout put that first, at the density the task needs?
- Is there at least one place where the layout breaks the grid or changes density on purpose?
- Compare mobile and desktop screenshots if a browser is available; generated layouts often just stack.
