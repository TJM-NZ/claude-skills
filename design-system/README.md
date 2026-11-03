# Design System

Establishes or audits a project's design foundations as layered tokens with contrast checked in light and dark. Run once per project, or to recalibrate.

## Modes

- **Create**: no system yet.
- **Audit**: styles exist but are inconsistent. Counts distinct colours, sizes, radii and shadows and shows the inconsistencies.
- **Extend**: add dark mode, density, motion or a new component family.

## What it covers

| Reference | Covers |
|-----------|--------|
| `foundations.md` | Token tiers (primitive, semantic, component), colour with a contrast checker, type, spacing and layout, shape and elevation, motion tokens, iconography |
| `components.md` | State rules for every interactive family, focus rings, component patterns, a project-specific avoid list |
| `output.md` | The reference doc template (under 150 lines), applying tokens to the project's own mechanism, optional W3C token export, verification |

## How it works

1. Detects how the project styles things (utility CSS config, CSS variables, CSS-in-JS theme, component library) and uses that mechanism.
2. Audits what exists and counts the distinct values.
3. Drafts the system with contrast results for every pairing, in both themes.
4. After approval: saves the doc, applies tokens in batches, verifies with builds, screenshots and a leftover-values grep.

## Principles

- Name tokens by role, not value.
- Contrast is checked (WCAG 2.2 AA), not assumed.
- Restraint is a decision: every extra colour, typeface or radius must earn a distinct job.
- Codify a working look; don't replace it with something unrecognisable.

## Related

`design` | `de-slop` | `accessibility` | `copywrite` (`voice.md`)
