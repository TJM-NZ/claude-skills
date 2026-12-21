# Design

Designs a page, section or component: layout, states, responsive behaviour and motion. Starts from the screen's job, proposes two substantively different visual directions, refines the chosen one, and builds only after approval.

## What it covers

| Reference | Covers |
|-----------|--------|
| `principles.md` | Hierarchy, layout, type, colour, surfaces, identity from the product's domain, questioning defaults |
| `states.md` | Empty, loading, error, overflow and other content states; interactive states; responsive; accessibility; dark mode |
| `motion.md` | Microinteractions and motion: purposes, timing, easing, performance, reduced motion |
| `gate.md` | Plan file template, recency check, and the measured gate table with rounds and waivers |
| `scripts/measure.js` | Paste into the browser tool: returns contrast, tap targets, overflow, heading lines and section spacing as numbers for the gate |
| `scripts/check.mjs` | Stop hook (declared in `SKILL.md`): static gate over `.design/plan.md` and the built markup and styles, three blocking rounds, Node 22+; fails loudly (one block, then releases) if the script or Node is missing |
| `type-colour.md` | Type and colour defaults with numbers: size, measure, scale, tracking, line breaks; colour roles, accent rarity, OKLCH, contrast minimums including non-text |
| `refine.md` | Refine mode for an existing screen: scope rules, triage order, and the quieter, bolder, distill, polish and harden dials |
| `media.md` | Pictures (source order, repeats, weight, sharpness, hero coverage) and device mockups (word limits, frame, surround) |
| `kinds.md` | What leads by kind of screen, measured defaults (word budgets, spacing, hero height), copy-first, signature, honest content, verification |

## How it works

1. **Brief:** the screen's job, primary action, real content and quantities, context and constraints. Follows the design system if one exists.
2. **Audit** the target files, tokens and existing motion.
3. **Two directions:** concept, mood, domain reference, layout with a text sketch, key visual moves, states and motion, trade-off, a one-line signature and what makes it unlike the kind's default.
4. **Refine** the chosen one: exact layout, all states, responsive plan, motion, accessibility, real copy written first, inferred facts marked.
   The refined design is saved as `.design/plan.md` for approval; earlier plans are read first so screens don't repeat each other.
   **Refine mode** replaces steps 3-4 when the user wants an existing screen adjusted: same plan file, approval and gate, identity kept.
5. **Build** after approval using the project's tokens, then pass the gate: a table of measured checks (three fix rounds, written waivers) before reporting done, with a fresh-agent re-measure of the browser rows, ending with what the client must supply.

## Principles

- Usability first, distinctiveness second.
- Question defaults rather than banning patterns; the test is whether a section would exist if you started from the user's task.
- Don't replace one stock look with another.
- Real content in every mock.

## Related

`design-system` (tokens) | `de-slop` (audit the result for generic defaults) | `accessibility` | `copywrite`
