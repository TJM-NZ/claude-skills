# Output: Doc, Applying Tokens, Verification

## The reference doc (under 150 lines)

```
# Design System

## Direction
Mood in one line. Domain reference in one line. Audience and density.

## Colour
| Role | Token | Light | Dark | Used for |
Contrast results: list each text and UI pairing with its ratio and pass/fail.

## Typography
Families and fallbacks. Table: level | size | weight | line-height | tracking | use.
Measure and numeral rules.

## Spacing and layout
Scale, density modes, breakpoints, container widths, z-index layers, target size.

## Shape and elevation
Border strategy. Radius roles. Elevation roles.

## Motion
Duration and easing tokens. Reduced-motion rule.

## Components
States per family, focus ring, button/input/surface rules.

## Avoid
Up to six generic patterns this product does not use, with reasons.
```

Rules: exact values (`#2F5BD8`, `16px`), no theory, describe what each token looks like in use, and match the project's token naming and file conventions.

## Where it goes

Save in the project's docs directory (match the existing structure; ask if none), then add a one-line pointer in the project's agent or context file so later sessions find it.

## Applying the tokens

Only after the user approves the draft.

| Existing mechanism | How |
|--------------------|-----|
| Utility CSS theme (Tailwind and similar) | Extend the theme with the semantic names; map to CSS variables if themes switch at runtime |
| CSS custom properties | Define primitives and semantic variables on `:root`; override semantic variables under the dark theme selector or `prefers-color-scheme` |
| CSS-in-JS or component-library theme | Update the theme object; keep one source of truth |
| Native/platform | The platform's theme or asset catalogue |

Migrate hard-coded values in batches (colours first, then type, spacing, radius, shadow), with a build and a visual check after each.

**Interchange format.** Only if the project already uses a token pipeline or the user asks, export the tokens in the W3C Design Tokens format (`$value`, `$type`, aliases like `{color.blue.600}`). Check the current spec for exact field names before generating.

## Verification

1. Build, typecheck and lint pass.
2. Screenshots of key pages in light and dark at desktop and mobile widths, if a browser tool is available. Say "not visually verified" otherwise.
3. Re-run the contrast pairs against the values actually applied.
4. Grep for leftover hard-coded colours, font sizes and radii outside the token files.
5. Keyboard pass: focus rings visible on the changed controls.
6. Summarise what changed, what was verified, and what needs a decision.
