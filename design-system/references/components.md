# Component Patterns

Define the **visual rules** for recurring components, not full component APIs. Define each family's states once so every instance behaves alike.

## States every interactive component defines

default | hover | focus-visible | active/pressed | disabled | loading/pending | selected/current | error (inputs). Say what changes in each: colour, border, background, elevation, never "something subtle".

- **Focus:** a visible focus ring on keyboard focus, at least 3:1 against adjacent colours, about 2px with an offset. Never remove the outline without replacing it.
- **Disabled:** clearly inactive but still legible, and not mistaken for a broken style.
- **Pending:** the control shows progress and blocks double submission.
- **Hover** is not available on touch; nothing essential may depend on it.

## Families

**Buttons:** primary, secondary, tertiary/ghost, destructive. Sizes (usually 2-3) and what changes between them (padding, font size, height). Icon-only buttons need an accessible name. Minimum target size applies.

**Links:** distinguishable from body text without relying on colour alone (underline or equivalent), visited behaviour if relevant.

**Inputs:** rest, focus, filled, error, disabled, read-only. Label position (above is the most robust). Helper and error text style and placement; error text tied to the field. Placeholders for format hints only.

**Surfaces (cards, panels):** border or shadow or neither, padding values, how grouped surfaces differ from separate ones. Define 2-3 surface roles rather than one universal card.

**Navigation:** current-location indicator, hover and focus, collapse behaviour on small screens.

**Data display:** table density, row hover and selection, sort indicators, empty and loading rows, number alignment.

**Overlays:** dialog, popover, tooltip, toast. Elevation, backdrop, focus handling, dismissal, and when to use each (inline feedback before toasts; dialogs for irreversible or blocking decisions).

**Feedback:** inline message, banner, toast, badge. Status colours with matching icons or text.

**Forms as a whole:** field spacing, grouping, required vs optional marking, validation timing (on blur or submit, not every keystroke), submit area.

## Avoid list (project-specific)

End the system with up to six generic patterns this product deliberately does not use, chosen from its identity (for example: default framework theme untouched, gradient text, uniform large radius and shadow on every card, decorative glow, stock hero illustration). Tie each to why it doesn't fit this product. `de-slop` can later enforce the list.
