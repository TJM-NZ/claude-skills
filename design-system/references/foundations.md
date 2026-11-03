# Foundations

## Token tiers

| Tier | What | Example |
|------|------|---------|
| Primitive | Raw values, no meaning | `blue-600: #2F5BD8`, `space-4: 16px` |
| Semantic | Role, the layer themes swap | `color.action`, `color.text-muted`, `color.surface-raised` |
| Component | Optional, specific to one component | `button.primary.bg` |

Components use semantic (or component) tokens, never primitives. A theme change then updates the semantic-to-primitive mapping and touches no component. Small single-brand projects can stop at the semantic tier.

## Colour

**Roles to define:** background | surface | surface-raised | text | text-muted | text-on-accent | accent | accent-hover | border | border-strong | focus | success | warning | error | info (each status colour with its on-colour and a subtle background variant).

**Process:**
1. Pick the brand hue from the brand assets or the product's domain. Say what mood it creates.
2. Derive neutrals with a deliberate temperature (warm or cool), not pure grey.
3. Build a tint scale for the accent (about 9-11 steps), then map roles to steps.
4. Check every pairing (below). Adjust steps until they pass.
5. Design dark mode separately: lower saturation, raise surfaces by lightness for elevation instead of relying on shadows, and recompute all ratios. Dark isn't an inversion.

**Number of colours:** one accent is the default. Add another only if it carries a distinct meaning. Status colours are separate. Never use colour as the only signal (add text, icon or shape).

**Contrast requirements (WCAG 2.2 AA):**

| Pair | Minimum ratio |
|------|---------------|
| Body text on its background | 4.5:1 |
| Large text (≥ 24px, or ≥ 18.66px bold) | 3:1 |
| UI component boundaries, icons, focus indicators vs adjacent colours | 3:1 |

Check each text role against **every surface it appears on**, in both themes.

```python
def lum(h):
    h = h.lstrip('#'); r, g, b = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
def ratio(a, b):
    hi, lo = sorted((lum(a), lum(b)), reverse=True)
    return (hi + 0.05) / (lo + 0.05)
# ratio('#767676', '#ffffff') -> 4.54
```

Run it with `python3` on the draft's pairs. APCA is a newer model for WCAG 3; use it as a second opinion for dark mode, not as the conformance measure.

## Typography

- **Families:** one is often enough; add a second only for a clear job (display vs text, or code). Check licence, load cost and a fallback stack with similar metrics.
- **Scale:** a modular ratio (about 1.2-1.333) or hand-picked steps. Every step needs a visibly different job; two sizes that look the same at a glance means one is redundant.
- **Levels:** display, h1-h3, body, small, micro, plus code if relevant.
- **Body text:** at least 16px, line-height about 1.4-1.6, measure 45-75 characters. Tighter line-height for large headings.
- **Weights and tracking:** define the weights used; add letter-spacing for uppercase and very large text.
- **Data UIs:** tabular numerals for columns of figures.
- **Units:** relative units (`rem`) so text scales with user settings and zoom.
- **Fluid vs fixed:** fluid sizes (`clamp()`) for display text; fixed steps for UI text.

## Spacing and layout

- One base unit (4px or 8px) and a scale built on it. Tokens like `space-1..space-N` or named steps.
- Separate **component spacing** (padding inside a card, gap between fields) from **layout spacing** (section gaps).
- **Density modes** when the product is data-heavy: compact, default, comfortable.
- **Targets:** interactive targets at least 24x24 CSS px (WCAG 2.5.8); 44x44 is a better aim for touch.
- **Breakpoints:** driven by where the content breaks, usually 3-4. Define container max-widths and the grid.
- **Layering:** a z-index scale with named layers (dropdown, sticky, overlay, modal, toast).

## Shape and elevation

- **One border strategy.** Borders for separation or shadows for elevation, not both everywhere.
- **Radius by role:** 2-3 values (control, container, overlay, pill if needed). A uniform radius on every surface means no hierarchy between them.
- **Elevation by role:** flat, raised, overlay. Express with border, shadow or surface lightness, consistent across the product. If you can plainly see the shadow, it is probably too strong.

## Motion tokens

| Token | Typical range | Use |
|-------|---------------|-----|
| `duration.instant` | 100-150 ms | hover, press, focus feedback |
| `duration.quick` | 150-200 ms | colour, border, small state changes |
| `duration.base` | 200-300 ms | entrances, small layout changes |
| `duration.slow` | 300-500 ms | page and large layout transitions |

Ranges are common practice, not a standard; tune to the product. Easing: `ease-out` for entering, `ease-in` for leaving, `ease-in-out` for movement across the screen. Exits run faster than entrances. Define the **reduced-motion** behaviour once: replace movement with an instant change or a short fade. Details: `design` skill, `references/motion.md`.

## Iconography and imagery

One icon set, one stroke weight and corner style, a small set of sizes aligned to the type scale. Say what imagery style (photography, illustration, none) the product uses, and what it never uses.
