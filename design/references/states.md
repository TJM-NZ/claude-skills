# States, Responsive, Accessibility

A design isn't done until every state is designed. Cover these before approval.

## Content states

| State | Design question |
|-------|-----------------|
| First use / empty | What will appear here, and what is the first step? |
| No results | Why nothing matched; how to widen or reset |
| Loading | Skeleton that mirrors the real layout; pending state on buttons; avoid layout jump when content arrives |
| Error | What happened, what to do, retry, inline where possible; page-level only for page-level failure |
| Partial / degraded | Some data failed; show what loaded, flag what didn't |
| Success | Confirm briefly; no celebration for routine actions |
| Offline / permission denied | What is blocked, why, how to get access |
| Overflow | Long names, long words, many items, huge numbers, missing images, text that expands in other languages |
| Zero, one, many | Check each; pluralisation and layout both change |

Write the real text for each (or run `copywrite`). Placeholder text hides problems.

## Interactive states

Default, hover, focus-visible, active, disabled, pending, selected, error. Take them from the design system's component rules; define any that are missing. Hover is a bonus on touch devices, never the only route to something: gate hover styles on `@media (hover: hover)` and size targets for `(pointer: coarse)`.

Custom controls (sliders, drag surfaces, scroll strips): test the primary gesture by touch, scroll across it, and clear the dragging state on `pointercancel`, `lostpointercapture` and `blur`. A screenshot checks layout, never a gesture.

Destructive actions: the button names the verb and object ("Delete 3 photos"), never Yes, No, OK or Submit. Prefer undo over a confirmation where recovery is safe.

## Responsive

Mobile is a different layout of the same priorities, not a squashed desktop.

- Decide content priority first: what stays, what moves, what collapses, what goes.
- Navigation pattern per breakpoint.
- Touch targets 44px (the gate fails under 32; WCAG 2.5.8's own floor is 24x24 CSS px); spacing so adjacent targets aren't mis-tapped.
- Notched screens: `viewport-fit=cover` with `env(safe-area-inset-*)` on fixed bars. Images: `srcset` and `sizes`.
- Text expansion: give labels and buttons 30-40% spare room; a localised label that wraps or clips is a bug.
- Tables and dense data: a mobile strategy (card list, horizontal scroll with a cue, key columns only).
- Breakpoints from the content, not device names.
- Test at the narrowest width you support and at wide screens, where measure and line length can get out of hand.

## Accessibility in the design

- Reading and focus order match the visual order.
- Visible focus on every interactive element.
- Heading structure reflects the page structure.
- Every input has a visible label; errors are tied to their field.
- Text and UI contrast meets AA in light and dark; colour is never the only signal.
- Text resizes with user settings; layout survives zoom.
- Motion respects reduced-motion settings (`references/motion.md`).
- Hand compliance verification to `accessibility`.

## Dark mode

Design it as its own theme: surfaces differentiated by lightness instead of shadow, reduced saturation on large colour areas, imagery and shadows checked, and every contrast ratio recomputed.
