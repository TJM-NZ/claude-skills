# Design Principles

Usability constraints first, then identity.

## Hierarchy

- One clear focal point per view; the eye should know where to start.
- Create hierarchy with size, weight, colour contrast and space, usually before boxes and borders. Three levels (primary, secondary, tertiary) are enough for most screens.
- The primary action is visually distinct from everything near it. Destructive actions are distinct from both.

## Layout

- **Reading path:** decide the order the eye follows and design for it. Alignment edges create the path.
- **Grouping:** related items sit closer to each other than to anything else. Spacing, not lines, does most of the grouping.
- **Rhythm:** alternate dense and spacious areas. A page where every section has identical height and padding reads as a spreadsheet.
- **Asymmetry on purpose:** off-centre headlines, varied column widths and staggered lists can direct attention. Centre things when the content is a single short statement.
- **Let content pick the form:** six features need not be a 3x2 grid; a comparison wants a table; a sequence wants a list or timeline.
- **Density by task:** product UIs people use all day need compact, scannable density. Marketing and onboarding can breathe. Marketing-sized padding inside a tool is a common mistake.
- **Whitespace is a tool**, not leftover space.

## Typography

- Hierarchy through size, weight, case and spacing; follow the type scale from the design system.
- Body measure about 45-75 characters.
- Case is a choice: small uppercase labels above large sentence-case headings are a decision, not a default.
- Numbers in data views: tabular figures, aligned.

## Colour

- Colour carries meaning (action, status, emphasis), so where it appears should be limited and deliberate.
- A section can be entirely neutral and be stronger for it.
- Dark and light modes are each designed, not inverted. Contrast is checked in both.

Numbers for type and colour: `type-colour.md`.

## Surfaces, borders and detail

- Pick a border or shadow strategy and keep to it; mixed strategies look arbitrary.
- Icons are optional. A number, a coloured marker or nothing at all can carry a feature better than an icon in a tinted square.
- Texture (grain, subtle gradients, paper tones) adds warmth when it relates to the domain, and noise when it doesn't.

## Identity from the domain

Strong identities borrow from the product's world. Method:

1. List 5-8 real objects, places, materials or printed forms from the domain.
2. For each, note what it contributes: type style, colour, texture, grid, density, ornament, tone.
3. Pick one or two to commit to; combine only if they cohere.
4. Translate, don't copy. Use the logic (a ledger's columns, a field notebook's marginalia, a poster's scale contrast), not the literal look.

Some examples to start from: finance (ledgers, financial print pages, ticker tape), developer tools (terminals, engineering drawings, dense reference tables), creative tools (sketchbooks, material swatches, gallery labels), education (index cards, textbook layouts, library catalogues), food (market signage, recipe cards, packaging), music (sleeves, gig posters, equaliser displays), health (clinical charts, wayfinding signage, pharmacy labels).

## Measured rules

Prefer numbers to taste words: word budgets, headline length, spacing per breakpoint, hero height. Defaults and the kind-by-kind lead are in `kinds.md`.

## Questioning defaults

A default is a choice nobody made. Common ones worth challenging: centred hero with two buttons and nothing else, identical card grids, three-up icon feature rows, gradient text, purple-to-blue gradients, glass panels over flat backgrounds, floating cards with large radius and soft shadows, bento grids, placeholder logo bars. Each may be right in context. The question is whether it was chosen. `de-slop` audits for these systematically.
