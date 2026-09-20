# Fix Playbook

Loaded only in act mode, after the user approves specific findings. Do not use this file during the audit.

## Ground rules

- Fix only approved findings. Note anything adjacent you spotted; do not fix it.
- Do not swap one stock aesthetic for another. The replacement must come from the product's domain, the existing design system, or a decision the user made.
- Never lower contrast, remove focus styles, or drop `prefers-reduced-motion` handling.
- If there is no design system and the fix needs one (palette, type scale), stop and offer `design-system` first, or ask the user for direction. Do not invent a brand.
- Check `git status` first. If the tree is dirty, tell the user before editing.

## Order of work

Systemic first, so each fix lands once.

| Batch | What | How |
|-------|------|-----|
| 1. Tokens | Palette, font families, type scale, radius scale, shadow scale, spacing | Edit CSS variables / Tailwind theme. Do not edit class strings if a token change can do it. |
| 2. Shared components | Button, Card, Input, Badge, Dialog, Toast, empty/error components | Change the component once; call sites inherit. Introduce variants for surface roles rather than one universal card. |
| 3. Layout | Page skeletons, section order, density, alignment | Page by page, highest-traffic first. Change structure only where the finding said to. |
| 4. Interaction | Hover/motion recipes, toasts, modals, loading/empty/error states | Define 2-4 motion recipes with roles; remove the rest. Build the missing states. |
| 5. Copy | Headings, CTAs, states, placeholder data | Concrete rewrites from facts in the code. |

Stop for review after each batch.

## Replacement strategies

### Visual
- **Gradient/glow/glass**: flat fills from the palette; create hierarchy with type size, weight, and spacing, not effects. If depth is needed, use one consistent, restrained shadow or a border.
- **Untouched default palette**: derive 1 brand hue + neutrals with a temperature (warm or cool) from the product domain; define as tokens; confirm with the user before applying broadly.
- **Single-typeface flatness**: introduce a scale with real contrast in size, weight, case, and tracking; a second face only if the user picks one. Check load cost.
- **Uniform radius/shadow**: define roles (page / panel / raised / inset / control) each with its own radius and elevation; apply through tokens.
- **Emoji / tinted-icon feature cards**: remove the icon where it adds nothing; otherwise use one icon style at one size, without the tinted container, only where it carries meaning.
- **Blob/mesh backgrounds**: solid background, or real brand imagery if the user has it.

### Layout
- **Template landing page**: reorder and cut sections to the product's actual argument; drop sections with no real content (fake testimonials, logo clouds without real logos).
- **Equal card grids**: vary weight (one featured item, the rest compact), or use a list/table if the content is comparative.
- **Everything centred**: left-align body and heading blocks; keep centring for single short statements.
- **Uniform spacing**: tighten related groups, loosen between sections; define spacing tokens.
- **Dashboard boilerplate**: replace the four stat cards with the metrics users act on, at the density the task needs.

### Interaction
- **Reflex hover/scroll animation**: remove it or scope it to specific properties (`transition-colors`); keep motion that shows state change or spatial relationship.
- **Blanket toasts/modals**: inline confirmation where the result is visible; keep modals for irreversible actions, ideally with undo instead.
- **Loading**: skeletons that mirror the final layout for content; button-level pending state for actions.
- **Empty/error states**: write them per screen: what happened, what to do next.
- Keep or add `prefers-reduced-motion`.

### Copy
- Replace with the concrete fact: what the feature does, for whom, with what result. No fact available → ask the user; do not invent claims.
- Buttons: verb + object ("Export invoices", "Add camera").
- Errors: cause + action ("Couldn't reach the server. Your changes are saved locally; retry when you're online.") only when true for this app.
- Remove emoji, exclamation marks, and invented statistics unless the user confirms them.
- Replace placeholder data with realistic, domain-appropriate examples, or real data.

## Verification after each batch

1. Run the project's typecheck, lint, and build commands (read `package.json` scripts). Report failures as they are.
2. In the browser (`claude-in-chrome`): screenshot each affected page at desktop and mobile widths, before and after. Check hover, focus, and any changed state. Check dark mode if the app has it.
3. Contrast and focus: spot-check changed colours against WCAG AA (4.5:1 normal text, 3:1 large text and UI components) and confirm visible focus on changed controls.
4. If the browser is unavailable, say "not visually verified" explicitly. Do not describe how something looks without having seen it.
5. Summarise: what changed, files touched, what was verified, what was not, and anything needing the user's design decision.

## Handoffs

- No tokens or design system → `design-system`
- A section needs a genuinely new design → `design`
- Motion needs designing, not just removing → `design-interactions`
- Copy needs long-form rewriting → `copywrite`
- Suspected contrast or keyboard regressions → `accessibility`
