# Visual Tells

A visual pattern is a tell when it appears as a default rather than a decision. Check each against the design system and the product's domain before reporting.

## Signals

Search with whichever form fits the stack. Counts matter more than any single hit.

| Signal | Utility-class form | CSS / JS form |
|--------|--------------------|---------------|
| Gradients | `bg-gradient-to-*`, `from-purple-*`, `to-indigo-*`, `via-*` | `linear-gradient(`, `radial-gradient(` with violet/indigo/blue stops |
| Gradient text | `bg-clip-text text-transparent` | `background-clip: text` |
| Glass and glow | `backdrop-blur-*`, `bg-white/10`, `shadow-purple-500/25`, `blur-3xl` | `backdrop-filter`, translucent `rgba` backgrounds, coloured `box-shadow` |
| Radius uniformity | `rounded-xl`, `rounded-2xl` everywhere | `border-radius` values (count distinct) |
| Shadow uniformity | `shadow-lg`, `shadow-xl` everywhere | `box-shadow` values (count distinct) |
| Type | one family, `text-lg/2xl`, `font-semibold` only | `font-family`, `font-size` (count distinct sizes) |
| Emoji as icons | emoji characters in JSX/markup | same |
| Tinted icon squares | `bg-blue-100 rounded-lg` wrapping an icon | icon inside a tinted rounded container |
| Framework defaults | shadcn/MUI/Chakra tokens unchanged (`--primary`, `--radius: 0.5rem` untouched) | default theme object |

Example counts (adapt paths and file types):

```
grep -rhoE "border-radius: *[^;]+|rounded-[a-z0-9]+" <src> | sort | uniq -c | sort -rn | head
grep -rhoE "box-shadow: *[^;]+|shadow-(sm|md|lg|xl|2xl)" <src> | sort | uniq -c | sort -rn | head
grep -rhoE "font-family: *[^;]+" <src> | sort | uniq -c | sort -rn
```

## Patterns

| Pattern | Why it reads as generated | Usually fine when |
|---------|--------------------------|-------------------|
| Purple-to-blue or indigo-to-pink gradient on hero, buttons or headings | The most recognisable default of generated UI | It is the brand colour and in the design system |
| Gradient text on headings | Decoration standing in for hierarchy | Used once, deliberately, as a wordmark |
| Glassmorphism cards on a flat background | Nothing behind the glass to blur; pure effect | It overlays real imagery or content |
| Coloured glow shadows | Effect, not depth | Rare, one hero element |
| Component-library theme untouched | The product has no colour identity | Minimal on purpose, with typography carrying the brand |
| One typeface (Inter, Geist, system) at three weights, no scale | No typographic voice | Neutral utility UI with strong hierarchy elsewhere |
| Same radius, border and shadow on every surface | No hierarchy between surfaces | Radius and shadow are defined by role |
| Emoji as feature icons or bullets | Cheapest available icon | Playful brand voice that uses emoji consistently |
| Icon in a tinted rounded square above every card title | Default feature-card recipe | Icons carry distinct meaning and are consistent |
| Blurred blobs, mesh gradients, floating orbs | Stock atmosphere unrelated to the product | Branded illustration |
| Near-white background with slate-grey text everywhere | No material or temperature | Document-style product where neutrality is the point |
| Light-grey "subtle" text on white throughout | Low contrast mistaken for refinement (also an accessibility issue) | Contrast verified at 4.5:1 |
| Decorative grid or dot-pattern backgrounds | Filler texture | It means something (graph paper, data product) |
| Stock hero image, abstract 3D shape or generic illustration | Placeholder that shipped | Real brand imagery |
| Pill badges and chips on every heading | Template decoration | They carry real status or category |
| `01 / 02 / 03` counters on sections or steps | Numbering as decoration | The order matters (a real sequence) |
| Small uppercase eyebrow or mono label above every heading | Stock heading recipe | It carries information (a date, category) and isn't on every section |
| Accent-coloured italic word inside a headline | The generated-headline flourish | A deliberate wordmark treatment |
| Check-icon bullet lists for features | Default feature list | The items are real requirements or inclusions |
| Giant repeated brand name or word as background text | Filler scale | It is the one signature element |
| Phone or window mockup crowded with text, chips and charts | Mockup as a feature list | It shows one real screen, under about 45 words (phone) or 110 (window) |
| Glow, floating cards or chips around a device | Effect around an empty screen | A 1px ring and a dark shadow only |
| Same photo, or the same subject, repeated across a page | Out of material, so it recycles | The repeat is deliberate (a logo, a signature) |
| Gradient, texture or grey box where the product photo should be | Placeholder shipped | Never for a physical product |
| Routine arrows (`→`) on every link and button | Reflex affordance | The arrow marks real direction or navigation |
| A thick one-sided border down a rounded card or alert (`border-left: 4px`, `border-l-4`) | The stock callout; a full border, tint or leading icon says the same | Quoted text or a changelog rule that is the page's one signature |
| Hard offset shadow (`box-shadow: 4px 4px 0 #000`) | Neo-brutalist costume applied to a product that isn't | The whole page is built in that language and the rest agrees with it |
| Sparklines, progress rings or soft-shadowed rounded rectangles standing in for content | Chart-shaped decoration, no data behind it | They plot real values the reader uses |
| Monospace as a "technical" costume on headings, labels or buttons | Signals "dev tool" without being one | The text is code, data or a terminal |
| Cream or beige background with a serif display and a terracotta accent | The second stock look, after purple gradients | Chosen from the domain (a paper-based product) and carried through type and layout |
| All-caps or justified body text | Costume or tidiness over readability | Short labels only |
| Grey secondary text on a coloured surface | A tint from the surface's hue would hold contrast and read as designed | Contrast verified at 4.5:1 |
| Extreme negative tracking (tighter than -0.04em) or `transition: all` as the base style | Effects pushed past usable | Display type set at huge size by choice |

## Check before reporting

- How many distinct hues are used, and does any relate to the product's domain?
- Is there a type scale (3+ deliberate sizes with distinct weight, case and tracking) or just a handful of utility sizes?
- Do surfaces have roles (page, panel, raised, inset) or is everything the same card?
- Is there one element with a distinct, product-specific visual idea? If yes, list it under "What's already working".
- Would the fix touch contrast? Verify the replacement passes AA before recommending it.
