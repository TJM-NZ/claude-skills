# De-Slop

Audits a webapp for the generic AI-generated look and feel and recommends specific replacements. Reports first; fixes only when asked.

## What It Does

Reads the codebase (and the running app, if a browser is available) through four lenses:

- **Visual** - default gradients, glassmorphism, untouched shadcn palette, single-typeface flatness, uniform radius/shadow, emoji and tinted-icon cards
- **Layout** - template landing pages, equal card grids, centred-everything, boilerplate dashboards, uniform spacing
- **Interaction** - reflex hover/scroll animation, toasts and modals on everything, generic loading/empty/error states
- **Copy** - buzzwords, stock CTAs, generic error text, placeholder data, invented stats

Each finding is tagged **Tell** (default pattern) or **Suspect** (might be intentional). Anything matching the project's design system is treated as deliberate and left alone.

## When to Use

- The app "looks like every other AI-built site"
- Before launch or a demo
- After rapid AI-assisted prototyping
- When a design system exists on paper but the UI drifted to defaults

## Approach

1. **Ground in the product** - read PRODUCT.md, CLAUDE.md, design-system and tone docs, tokens
2. **Scope** - pick routes/components to scan; shell and global styles always included
3. **Scan** - grep for signals, read the code, screenshot the running app
4. **Report** - verdict, findings by impact, what's already working
5. **Ask** - nothing changes until you choose findings to fix
6. **Act (on request)** - tokens first, then components, layout, interaction, copy; one batch at a time with before/after screenshots

## Output Format

```
**[Impact · Lens · Tell|Suspect] Title**
- Location: `path:lines` (+ "N other places")
- Why it reads as AI: one sentence
- Recommendation: specific replacement tied to this product
- Effort: S/M/L | Risk: none | touches layout | touches a11y
```

## Example Usage

```bash
/de-slop
```

Options:
1. Full app audit
2. Specific route or component area
3. One lens only (visual, layout, interaction, copy)

## Files

| File | Purpose |
|------|---------|
| `SKILL.md` | Persona, workflow, report format, act-mode rules |
| `references/tells-visual.md` | Visual patterns, grep signals, when they're fine |
| `references/tells-layout.md` | Layout patterns |
| `references/tells-interaction.md` | Interaction and state patterns |
| `references/tells-copy.md` | UI copy patterns |
| `references/fix-playbook.md` | Act-mode ordering, replacement strategies, verification |

## Philosophy

- A tell is a default nobody chose, not a modern pattern. Gradients and cards are fine when deliberate.
- Recommendations point toward the product's own domain, never toward another stock aesthetic.
- Accessibility is never traded for looks.
- Five confident findings beat twenty guesses.

## Related Skills

`design-system` (establish tokens) | `design` (design a replacement section) | `design-interactions` (motion) | `copywrite` (long-form copy) | `accessibility` (compliance) | `refactor` (code-level AI tells)
