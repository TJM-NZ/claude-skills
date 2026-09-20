# Visual Tells

A visual pattern is a tell when it appears as a default rather than a decision. Check each against the design system and product domain before reporting.

## Grep Patterns

```bash
# Purple/indigo/violet gradients and accents
grep -rnE "from-(purple|violet|indigo|fuchsia)|to-(purple|violet|indigo|pink|blue)|via-(purple|violet|indigo)|bg-gradient-to" --include="*.tsx" --include="*.jsx" --include="*.css" --include="*.vue" --include="*.svelte" | head -30

# Gradient text
grep -rnE "bg-clip-text|text-transparent|background-clip: *text" --include="*.tsx" --include="*.css" | head -20

# Glassmorphism / glow
grep -rnE "backdrop-blur|bg-white/[0-9]+|bg-black/[0-9]+|shadow-(purple|indigo|blue|violet)|drop-shadow-\[|blur-(2xl|3xl)" --include="*.tsx" --include="*.css" | head -30

# Radius and shadow uniformity (count, then compare)
grep -rhoE "rounded-(xl|2xl|3xl|lg|md|full)" --include="*.tsx" | sort | uniq -c | sort -rn
grep -rhoE "shadow-(sm|md|lg|xl|2xl)" --include="*.tsx" | sort | uniq -c | sort -rn

# Font stack: default or single family
grep -rnE "font-family|next/font|fonts.googleapis|@font-face" --include="*.css" --include="*.tsx" --include="*.html" | head -20
grep -rnE "Inter|system-ui|Geist|Roboto|Poppins" --include="*.css" --include="*.tsx" --include="*.ts" | head -10

# Emoji used as icons or decoration in JSX
grep -rnP "[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]" --include="*.tsx" --include="*.jsx" | head -30

# Lucide/Heroicons inside tinted rounded containers
grep -rnE "bg-(blue|purple|indigo|green|pink|orange)-(50|100|500)/(10|20)|bg-[a-z]+-100 .*rounded" --include="*.tsx" | head -20

# Untouched shadcn tokens
grep -nE "^\s*--(background|foreground|primary|secondary|muted|accent|border|radius):" --include="globals.css" -r . 2>/dev/null | head -20
```

## Patterns

| Pattern | Why it reads as AI | Usually fine when |
|---------|-------------------|-------------------|
| Purple-to-blue / indigo-to-pink gradient on hero, buttons, or headings | The single most recognisable default of generated UI | The brand colour is purple and the gradient is in the design system |
| Gradient text on headings (`bg-clip-text text-transparent`) | Decoration standing in for hierarchy | Used once, deliberately, as a logo/wordmark |
| Glassmorphism cards (`backdrop-blur` + translucent white) on flat backgrounds | Nothing behind the glass to blur; pure effect | Actually overlaying imagery or content |
| Coloured glow shadows (`shadow-purple-500/25`) | Effect, not depth | Rare, single hero element |
| shadcn default palette unchanged (neutral grey + black primary, `--radius: 0.5rem`) | Product has no colour identity | Intentionally minimal and the typography carries the brand |
| One typeface, Inter/Geist/system, at 3 weights, no scale | No typographic voice | Deliberate neutral utility UI with strong hierarchy elsewhere |
| Same `rounded-xl shadow-lg border` on every surface | No visual hierarchy between surfaces | Radius/shadow scale is defined by role in the design system |
| Emoji as feature icons or list bullets (🚀 ✨ 🎯) | Cheapest available icon | Product is playful and emoji are part of its voice |
| Lucide icon in a tinted rounded square above every card title | The default feature-card recipe | Icons carry real, distinct meaning and are sized/placed consistently |
| Blurred blob / mesh gradient backgrounds, floating orbs | Stock atmosphere with no relation to the product | Branded illustration |
| Pure white/near-white background with slate-grey text everywhere | Zero material or temperature | Document-like product where neutrality is the point |
| Decorative grid or dot-pattern backgrounds | Filler texture | Communicates something (graph paper, data product) |
| Stock hero image or 3D abstract shape unrelated to the product | Generated placeholder that shipped | Real brand imagery |

## What to check before reporting

- Read the palette: how many distinct hues are in use, and does any relate to the product's domain?
- Is there a **type scale** (3+ deliberate sizes with distinct weight/case/tracking) or just `text-lg`/`text-2xl`/`font-semibold`?
- Do surfaces have roles (page, panel, raised, inset) or is everything the same card?
- Is there any element with a distinct, product-specific visual idea? If yes, note it under "What's already working".
