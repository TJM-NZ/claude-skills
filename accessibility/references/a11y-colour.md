# Colour and Contrast

Colour failures are the most common WCAG violation. Contrast checking requires knowing actual rendered colours — read Tailwind config / CSS variables / design tokens alongside component code.

## Computing contrast

Don't eyeball ratios: read the real colour values (theme config, CSS variables, design tokens) and compute them. Check every text role against every surface it appears on, in light and dark, including hover and focus states and text over images or gradients.

```python
def lum(h):
    h = h.lstrip('#'); r, g, b = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
def ratio(a, b):
    hi, lo = sorted((lum(a), lum(b)), reverse=True)
    return (hi + 0.05) / (lo + 0.05)
```

Thresholds: 4.5:1 for normal text and 3:1 for large text (1.4.3, AA); 3:1 for UI component boundaries, icons that carry meaning and focus indicators (1.4.11 Non-text Contrast, AA). The grep patterns below use Tailwind-style class names as examples; for other stacks search the equivalent colour tokens or CSS properties.

## Grep Patterns

```bash
# Placeholder text (almost always fails contrast)
grep -rn "placeholder" --include="*.tsx" --include="*.css" | grep -v "//\|#\|aria-\|text-\|className" | head -20
grep -rn "::placeholder\|placeholder:" --include="*.css" --include="*.tsx" | head -20

# Muted/grey text classes — flag for contrast check
grep -rn "text-gray-4\|text-gray-3\|text-gray-5\|text-muted\|text-secondary\|opacity-[3-5]" --include="*.tsx" | head -20

# Colour-only error states (no icon, no text pattern)
grep -rn "border-red\|text-red\|error.*color\|color.*error" --include="*.tsx" --include="*.css" | grep -v "aria-\|role=\|icon\|Icon" | head -20

# Links distinguished only by colour
grep -rn "<a " --include="*.tsx" | grep -v "underline\|font-bold\|font-semibold\|icon\|aria-" | head -20

# Disabled elements with reduced opacity
grep -rn "disabled.*opacity\|opacity.*disabled\|opacity-50\|opacity-40\|opacity-30" --include="*.tsx" | head -20
```

## Contrast ratios (WCAG 1.4.3, AA)

| Text type | Minimum ratio |
|-----------|--------------|
| Normal text (<18pt / <14pt bold) | 4.5:1 |
| Large text (≥18pt / ≥14pt bold) | 3:1 |
| Non-text UI elements (icons, borders, focus rings) | 3:1 (1.4.11) |
| Decorative elements | None |
| Disabled elements | None (exempted) |

Calculate contrast at [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/) or use a design tool. Extract colour values from Tailwind config or CSS variables before checking.

### High-risk areas to check

**Placeholder text** — browser default placeholder styles (typically grey ~40% opacity on white) fail 4.5:1 consistently. Must be styled explicitly to pass.

**Muted/secondary text** — `text-gray-500` on white is 7.4:1 (passes). `text-gray-400` on white is 4.7:1 (barely passes). `text-gray-300` on white fails. Read the actual hex values from the Tailwind config.

**Links in body text** — must have 4.5:1 contrast with the background AND be distinguishable from surrounding text by more than colour alone (underline, bold, icon).

**Focus indicators** — focus ring must have 3:1 contrast against adjacent colours (WCAG 2.4.11, 2.2).

**Disabled state** — disabled elements are exempt from contrast requirements. However, if a disabled element looks exactly like an enabled one, that's a usability problem (not a WCAG violation, but worth flagging).

## Colour-only information

Information must not be conveyed by colour alone. A user who cannot perceive colour differences must receive the same information through another channel.

### Common failures

**Error states** — a red border on an input is colour-only if there's no error message, icon, or other visual indicator.

```tsx
// Bad — colour only
<input className={hasError ? "border-red-500" : "border-gray-300"} />

// Good — colour + icon + text
<input className={hasError ? "border-red-500" : "border-gray-300"}
       aria-describedby={hasError ? "error-msg" : undefined} />
{hasError && (
  <span id="error-msg" className="text-red-600 flex items-center gap-1">
    <ErrorIcon aria-hidden="true" />
    This field is required
  </span>
)}
```

**Links vs body text** — if links are the same colour as body text and have no underline, they're invisible to colour-blind users.

**Charts and graphs** — data series distinguished only by colour fail. Add patterns, labels, or shapes.

**Status indicators** — green/red dot with no text label fails.

WCAG 1.4.1 (A) — Use of Colour

## Dark mode

Dark mode introduces a second set of contrast values that must also pass. A theme that passes in light mode can fail in dark mode.

```bash
grep -rn "dark:" --include="*.tsx" | grep -i "text-\|bg-" | head -30
```

Check: do dark mode text/background colour pairs pass the same 4.5:1 minimum?

## Anti-patterns

- Relying on browser/OS default link styles (may not have sufficient contrast in all themes)
- Using `opacity` to create disabled or muted states (reduces effective contrast)
- Hardcoding `color: #999999` for secondary text without checking against the actual background
- Status messages that say "Fields marked in red are required" — describes colour, fails 1.4.1
- Focus ring that uses a colour without checking it against all possible background colours the element appears on
