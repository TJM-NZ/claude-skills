# Refine Mode

For an existing screen the user wants adjusted, not redesigned: "polish this", "tone it down", "simplify", "make it bolder", "tighten", "fix the spacing". Skip Step 3 (two directions). The screen's identity stays; change only what was named.

## Rules

- **Scope is sovereign.** Touch the named target and what it needs to work. Anything else you notice goes in a short "Also seen" list, unchanged.
- **Preserve the incumbent.** Keep its signature, type, palette and structure unless the request is about one of them. Missing docs don't make a screen greenfield: read the code.
- **Smallest change that works.** Use the project's tokens; add a token only when the same raw value appears in three places or more.
- **No second look.** Don't add a new motif, section or effect to a polish request.

## Steps

1. **Brief, short:** the screen's job and primary action, read from the code and the user's words. Ask only what the repo can't answer.
2. **Audit** the target (SKILL.md Step 2). Classify each drift from the system: missing token | one-off value | concept mismatch | local defect.
3. **Triage in this order:** functional defects (broken, clipped, unreachable) | missing states (`states.md`) | hierarchy and flow | visual and motion consistency | code cleanup. Stop at the point the request is met.
4. **List the changes** as the plan: write `.design/plan.md` from the template in `gate.md`, filling the fields from what exists (Direction: `existing`; Signature: the one it has, or `none yet`; Sections: the ones present). Show the change list and wait for approval.
5. **Build, then gate** on the rows the changes touch; the rest are N/A with the reason "unchanged".

## Dials

A dial changes the amount, not the identity. Say which one is turned.

| Dial | Does | Does not |
|------|------|----------|
| Quieter | lower saturation of large areas (about 70-85%), weights down a step (900 to 600), motion travel 10-20px, more space, fewer borders | turn everything grey, one weight, a grid of identical cards |
| Bolder | one move at a larger scale (type contrast, one saturated area, one asymmetric layout); keep the structure | add effects everywhere; touch what wasn't named |
| Distill | remove before adding: one primary action, 1-2 accents, 3-4 sizes, cards flattened, labels cut; log what was removed | cut states, labels that carry information, or accessibility |
| Polish | alignment, spacing rhythm, states, focus, motion consistency, copy at the edges | change the concept |
| Harden | long names, empty and error states, text expansion, zoom, offline, touch and keyboard paths | add features |

Numbers come from `type-colour.md` and `kinds.md`; the design system overrides them.
