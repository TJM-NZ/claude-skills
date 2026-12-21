# Type and Colour

Defaults with numbers. The design system, brand rules or stated constraints override them; record each override in the plan's `Overrides:`. Dashboards, tools and long reading pages favour stability (one well-tuned family, few sizes); marketing and portfolio pages may use decisive contrast.

## Type

| Rule | Default |
|------|---------|
| Body size | 16px or more; under 16px on mobile inputs makes iOS Safari zoom |
| Measure | prose 45-75 characters, aim 65 |
| Scale | 3-4 sizes in use per screen, 2-3 weights; every size has a role |
| Display size | at most 6rem; a headline of 5+ words stays well under that (`kinds.md`, Hero) |
| Tracking | not tighter than -0.04em (-0.02 to -0.03em usually reads better); no tracking on body; positive tracking only on short uppercase labels |
| Line height | body 1.5-1.65; headings 1.05-1.25; light text on dark gets about 0.1 more |
| Line breaks | `text-wrap: balance` on headings and short centred blocks; `text-wrap: pretty` on body |
| Numbers | tabular figures in tables, prices and data (`font-variant-numeric: tabular-nums`) |
| Alignment | left-aligned body; no justified text; no all-caps body |
| Paragraphs | spacing or first-line indent, not both |
| Faces | one family can carry a product; a display face is a decision with a reason. A system or default face as the display voice (Impact, Arial Black) is a tell |
| Mono | for code and data only, not as a "technical" costume |
| Loading | only the weights used; a metric-compatible fallback (`size-adjust`) so the swap doesn't shift layout |
| Stress | long headings, 30-40% text expansion in other languages, 200% zoom, fallback font |

Hierarchy comes from size, weight, colour and space together; changing only one of them is a weak step.

## Colour

Build roles, not swatches: canvas and raised surface, primary and secondary text, action, focus, selection, border, the four statuses (success, warning, error, info), and data categories if charts exist.

| Rule | Default |
|------|---------|
| Palette | 1-2 chromatic colours plus neutrals on tools and content; more only when the brand is the point |
| Accent | rare, so it carries force: it marks the primary action and the one thing to notice |
| Space | OKLCH for new palettes: vary lightness, drop chroma near white and black; choose hue from the product's world, not the category default |
| Neutrals | tinted toward the brand hue only when that gives cohesion; pure grey is fine on a tool |
| Text on colour | tint secondary text from the surface's hue, never grey on a coloured surface |
| Saturation | large colour areas stay below full saturation (about 70-85%); full saturation is for small marks |
| Overlays | explicit colours over translucent ones, so contrast is knowable |
| Dark mode | its own theme (`states.md`), not an inversion |
| Light or dark | chosen by where and when the thing is used (a kitchen display, a trading desk at night, a printed-style article), not by category |
| Data | categories differ in lightness or shape or label, not hue alone |

## Contrast

| Thing | Minimum |
|-------|---------|
| Body text | 4.5:1 (7:1 target) |
| Large text (24px, or 19px bold) | 3:1 |
| Controls, icon-only buttons, focus indicators, chart marks | 3:1 against what they sit on |
| Placeholder text | 4.5:1 |

Check both themes. A focus ring that only shows on one theme fails.
