# Fix Playbook

Loaded only in act mode, after the user approves specific findings. Don't use it during the audit.

## Ground rules

- Fix only approved findings. Note anything adjacent; don't fix it.
- Don't swap one stock aesthetic for another. The replacement comes from the product's domain, the design system, or a decision the user made.
- Never lower contrast, remove focus styles or drop reduced-motion handling.
- If a fix needs a design system that doesn't exist (palette, type scale), stop and offer `design-system`, or ask the user for direction. Don't invent a brand.
- Check `git status` first. If the tree is dirty, tell the user before editing.

## Order of work

Systemic first, so each fix lands once. Stop for review after each batch.

| Batch | What | How |
|-------|------|-----|
| 1. Tokens | Palette, families, type scale, radius, shadow, spacing | Edit the token source (theme config, root variables, theme object). Don't edit scattered class strings if one token change does it. |
| 2. Shared components | Button, card, input, badge, dialog, toast, empty/error components | Change the component once; call sites inherit. Add variants for surface roles instead of one universal card. |
| 3. Layout | Page skeletons, section order, density, alignment | Page by page, highest traffic first, changing structure only where the finding said to. |
| 4. Interaction | Hover and motion recipes, toasts, modals, loading/empty/error states | Define 2-4 motion recipes with roles and remove the rest. Build the missing states. |
| 5. Copy | Headings, CTAs, states, placeholder data | Concrete rewrites from facts in the code. |

## Replacement strategies

### Visual
- **Gradient, glow, glass:** flat fills from the palette; build hierarchy with type size, weight and spacing, not effects. If depth is needed, one restrained shadow or a border.
- **Default palette:** derive one brand hue and temperature-tuned neutrals from the product's domain, define them as tokens, and confirm with the user before applying broadly.
- **Single-typeface flatness:** introduce a scale with real contrast in size, weight, case and tracking; add a second family only if the user picks one, and check load cost.
- **Uniform radius and shadow:** define roles (page, panel, raised, inset, control), each with its own radius and elevation, applied through tokens.
- **Emoji or tinted-icon feature cards:** drop the icon where it adds nothing; otherwise one icon style at one size, without the tinted container, only where it carries meaning.
- **Blob or mesh backgrounds:** a solid background, or real brand imagery if the user has it.

### Layout
- **Template landing page:** reorder and cut sections to the product's real argument; remove sections without real content (fake testimonials, placeholder logos).
- **Equal card grids:** vary weight (one featured item, the rest compact), or use a list or table for comparative content.
- **Everything centred:** left-align body and heading blocks; keep centring for single short statements.
- **Uniform spacing:** tighten related groups, loosen between sections; define spacing tokens.
- **Dashboard boilerplate:** replace stat cards with the metrics users act on, at the density the task needs.

### Interaction
- **Reflex hover or scroll animation:** remove it, or scope it to specific properties; keep motion that shows state change or spatial relationship.
- **Blanket toasts and modals:** inline confirmation where the result is visible; modals for irreversible actions, preferably with undo.
- **Loading:** skeletons mirroring the final layout for content; pending state on the button for actions.
- **Empty and error states:** written per screen: what happened, what to do next.
- Keep or add reduced-motion support.

### Copy
- Replace with the concrete fact: what the feature does, for whom, with what result. No fact available means ask; don't invent claims.
- Buttons: verb + object ("Export invoices", "Add camera").
- Errors: cause + action, only when true for this app.
- Remove emoji, exclamation marks and invented statistics unless the user confirms them.
- Realistic, domain-appropriate placeholder data, or real data.

## Verification after each batch

1. Run the project's typecheck, lint and build (read the manifest scripts). Report failures as they are.
2. In a browser tool, if available: screenshot each affected page at desktop and mobile widths before and after; check hover, focus and any changed state; check dark mode if the app has it.
3. Spot-check changed colours against AA (4.5:1 text, 3:1 large text and UI components) and confirm visible focus on changed controls.
4. If no browser was available, say "not visually verified". Don't describe how something looks without having seen it.
5. Summarise: what changed, files touched, what was verified, what wasn't, and what needs the user's design decision.

## Handoffs

- No tokens or system exist: `design-system`
- A section needs a genuinely new design, or motion needs designing, not just removing: `design`
- Copy needs more than a swap: `copywrite`
- Suspected contrast or keyboard regressions: `accessibility`
