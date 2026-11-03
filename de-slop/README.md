# De-slop

Audits a web app for the generic AI-generated look and feel and recommends specific replacements tied to the product. Works on any styling stack. Fixes only when asked.

## The test

For every finding: **was this a decision, or a reflex?** A gradient the brand chose is not slop; one nobody chose is. Recommendations are directions grounded in the product's domain and tokens, never "remove X" or a swap to another stock aesthetic.

## Lenses

| Lens | Reference | Looks at |
|------|-----------|----------|
| Visual | `tells-visual.md` | Palette, gradients, type, radius and shadow uniformity, icons, decoration |
| Layout | `tells-layout.md` | Template page structure, symmetry, density, dashboard boilerplate |
| Interaction | `tells-interaction.md` | Reflex hover and scroll motion, toasts and modals, missing real states |
| Copy | `tells-copy.md` | Buzzwords, stock headings, generic states, placeholder data, invented proof |

Patterns are given as both utility-class and plain CSS forms, so they apply to Tailwind, CSS modules, CSS-in-JS and component libraries alike.

## How it works

1. **Ground:** product docs, design system, voice doc, styling stack, and the product type (marketing, product UI, internal tool, content).
2. **Measure:** counts the distinct decisions (hues, type sizes, radii, shadows, spacing, motion recipes). Sameness and untouched defaults are the signal.
3. **Judge:** each candidate is a Tell, a Suspect, or Deliberate (dropped).
4. **Look:** screenshots and state checks when a browser tool is available; otherwise marked code-only.
5. **Report:** a verdict, findings by impact with evidence, and what's already working.
6. **Act** only after approval, using `fix-playbook.md`: tokens, components, layout, interaction, copy, with verification after each batch.

## Rules

- Never trade accessibility for looks.
- Invented proof (fake testimonials, stats, logos) is a trust problem and always High impact.
- Context matters: a dense neutral internal tool can be right.

## Related

`design-system` | `design` | `copywrite` | `accessibility` | `refactor` (code-level AI tells)
