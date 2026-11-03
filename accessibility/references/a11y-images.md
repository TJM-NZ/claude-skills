# Images and Media

Every image that conveys information must have a text alternative. Every image that doesn't convey information must be explicitly hidden from assistive technology. The absence of an alt attribute is always wrong.

## Grep Patterns

```bash
# img elements with no alt attribute at all
grep -rn "<img " --include="*.tsx" --include="*.jsx" --include="*.html" | grep -v "alt=" | head -20

# Empty alt on images that might be meaningful (check these manually)
grep -rn 'alt=""' --include="*.tsx" --include="*.jsx" | head -20

# alt text that is the filename or URL (meaningless)
grep -rn 'alt=".*\.\(jpg\|png\|svg\|webp\|gif\)' --include="*.tsx" --include="*.jsx" | head -20

# alt text that says "image of" or "photo of" (redundant — screen reader already announces image)
grep -rn 'alt=".*image of\|alt=".*photo of\|alt=".*icon of' --include="*.tsx" --include="*.jsx" | head -20

# Icon buttons with no accessible name
grep -rn "<button" --include="*.tsx" --include="*.jsx" -A3 | grep -B1 "Icon\|icon\|svg\|<img" | grep "<button" | head -20

# SVGs without aria-hidden or title
grep -rn "<svg" --include="*.tsx" --include="*.jsx" | grep -v "aria-hidden\|aria-label\|role=\"img\"\|<title" | head -20
```

## Checks

### Every img needs an alt attribute

An `<img>` without `alt` causes screen readers to read out the full file path or URL. This is always wrong.

```tsx
// Bad — no alt attribute
<img src="/hero.jpg" />

// Good — meaningful image
<img src="/hero.jpg" alt="A chef plating a dish in a professional kitchen" />

// Good — decorative image
<img src="/divider.png" alt="" role="presentation" />
```

WCAG 1.1.1 (A) — Non-text Content

### Meaningful vs decorative

**Meaningful images** convey information essential to the content. Write alt text that communicates what the image conveys, not what it depicts literally.

```tsx
// Bad — describes appearance, not meaning
<img src="/badge.png" alt="A gold star" />

// Good — communicates meaning
<img src="/badge.png" alt="Top contributor badge" />
```

**Decorative images** are visual only and add nothing to understanding. Mark them with `alt=""`. Do not omit the alt attribute — omitting it makes screen readers read the filename.

### Alt text quality

- Describe the meaning or function, not the literal appearance
- Do not start with "Image of" or "Photo of" — screen readers already announce "image"
- Keep it concise (~125 characters max); if more is needed, provide a long description
- For images of text: the alt text should be the text in the image
- For graphs/charts: describe the key insight or data trend, not the chart type

### Complex images

Charts, diagrams, infographics, and maps need more than a short alt text.

Options:
1. Include a data table adjacent to the chart
2. Use `aria-describedby` to link to a full description elsewhere on the page
3. Use a `<figure>` with `<figcaption>` for the detailed description

```tsx
<figure>
  <img
    src="/sales-chart.png"
    alt="Monthly sales increased 40% over Q3"
    aria-describedby="chart-description"
  />
  <figcaption id="chart-description">
    Sales were $120k in July, $145k in August, and $168k in September,
    representing a 40% increase over the quarter.
  </figcaption>
</figure>
```

WCAG 1.1.1 (A) — Non-text Content

### Icon buttons and icon-only elements

A button containing only an icon has no accessible name unless one is provided explicitly.

```tsx
// Bad — no accessible name
<button onClick={close}>
  <XIcon />
</button>

// Good — aria-label
<button onClick={close} aria-label="Close dialog">
  <XIcon aria-hidden="true" />
</button>

// Good — visually hidden text
<button onClick={close}>
  <XIcon aria-hidden="true" />
  <span className="sr-only">Close dialog</span>
</button>
```

Always add `aria-hidden="true"` to decorative icons inside labelled buttons — otherwise screen readers read the icon's SVG title or filename alongside the button label.

WCAG 4.1.2 (AA) — Name, Role, Value

### SVG accessibility

SVGs need explicit accessibility handling.

```tsx
// Decorative SVG
<svg aria-hidden="true" focusable="false">…</svg>

// Meaningful SVG
<svg role="img" aria-labelledby="svg-title svg-desc">
  <title id="svg-title">Monthly revenue</title>
  <desc id="svg-desc">Bar chart showing revenue growing from $10k to $40k over 6 months</desc>
  …
</svg>
```

Add `focusable="false"` to SVGs in IE/Edge environments to prevent them from receiving focus.

### Background images

If a CSS `background-image` conveys meaningful information (not decorative), it fails WCAG 1.1.1 because it has no alt text. Move meaningful images to `<img>` elements.

```css
/* Bad — meaningful image in CSS */
.hero { background-image: url('/product-screenshot.jpg'); }
```

### Video and audio

- Video must have captions (WCAG 1.2.2, AA)
- Audio-only content must have a transcript (WCAG 1.2.1, A)
- Pre-recorded video must have a text alternative or audio description (WCAG 1.2.3, A) and, at AA, an audio description track where visual information isn't conveyed in the soundtrack (WCAG 1.2.5, AA)
- Live captions for live audio in synchronised media (WCAG 1.2.4, AA)
- Autoplay with sound is not allowed without a mechanism to stop/pause it (WCAG 1.4.2, A)

```bash
grep -rn "autoPlay\|autoplay" --include="*.tsx" --include="*.jsx" --include="*.html" | head -10
grep -rn "<video\|<audio" --include="*.tsx" --include="*.html" | grep -v "controls\|aria-label" | head -10
```

## Anti-patterns

- Using the image filename as alt text (`alt="hero-image-v3-final.jpg"`)
- Marking informational images as decorative to avoid writing alt text
- Adding `role="img"` to a `<div>` with a background image and no alt — the `role` alone doesn't create an alt
- Long, detailed descriptions in alt attributes (use `aria-describedby` for complex content)
- `aria-hidden="true"` on the `<img>` itself when it's meaningful — this makes it invisible to assistive tech
