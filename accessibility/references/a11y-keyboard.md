# Keyboard Navigation

Keyboard accessibility is required by law in most jurisdictions (WCAG 2.1.1 is Level A — the minimum). Every action achievable with a mouse must be achievable with a keyboard. Visually impaired users, power users, and users with motor impairments all depend on this.

## Grep Patterns

```bash
# Focus outline removed without replacement
grep -rn "outline.*none\|outline.*0\|outline: 0" --include="*.css" --include="*.tsx" --include="*.ts" | grep -v "focus-visible\|focus:\|:focus" | head -20
grep -rn "outline-none\|outline-0" --include="*.tsx" --include="*.jsx" | grep -v "focus-visible:\|focus:" | head -20

# onClick without keyboard equivalent on non-button elements
grep -rn "onClick" --include="*.tsx" --include="*.jsx" | grep -v "<button\|<input\|<select\|<a \|<textarea" | head -20

# Positive tabIndex (breaks natural tab order)
grep -rn "tabIndex={[1-9]\|tabindex=\"[1-9]" --include="*.tsx" --include="*.jsx" --include="*.html" | head -20

# Event handlers missing keyboard counterpart
grep -rn "onMouseEnter\|onMouseOver\|onHover" --include="*.tsx" --include="*.jsx" | grep -v "onFocus\|onKeyDown\|onKeyPress" | head -20

# Skip link
grep -rn "skip.*nav\|skip.*content\|skip.*main\|#main-content" --include="*.tsx" --include="*.jsx" --include="*.html" | head -10
```

## Checks

### Focus indicator visible

Every focusable element must show a visible focus indicator. `outline: none` without a replacement focus style fails WCAG 2.4.7 (AA).

Acceptable approaches:
- Browser default outline (good enough for AA)
- Custom focus ring that meets a 3:1 contrast ratio against adjacent colours (WCAG 1.4.11 Non-text Contrast, AA). Also make sure sticky UI doesn't hide the focused element (WCAG 2.4.11 Focus Not Obscured, AA in 2.2; see `a11y-pointer-layout.md`). Focus Appearance (2.4.13) is AAA.

```css
/* Bad */
button:focus { outline: none; }

/* Good — custom focus ring */
button:focus-visible {
  outline: 2px solid #005fcc;
  outline-offset: 2px;
}
```

Use `:focus-visible` (not `:focus`) so mouse users don't see the ring on click, but keyboard users do.

WCAG 2.4.7 (AA) — Focus Visible | 2.4.11 (AA, 2.2) — Focus Appearance

### All interactive elements keyboard-reachable

Every element a mouse user can click, hover, or drag must be reachable and operable by keyboard.

```tsx
// Bad — keyboard unreachable
<div onClick={openMenu} className="menu-trigger">Menu</div>

// Good
<button type="button" onClick={openMenu} onKeyDown={handleKeyDown}>Menu</button>
```

For custom interactive elements that can't use a native element:
- Add `role` (e.g., `role="button"`, `role="tab"`)
- Add `tabIndex={0}`
- Add `onKeyDown` handler for Enter (and Space for buttons)

WCAG 2.1.1 (A) — Keyboard

### No keyboard traps (outside modals)

Keyboard focus must not get stuck. Pressing Tab should always be able to move focus away from any element or component — unless it's an intentional focus trap (modal dialog).

Check: custom dropdowns, date pickers, rich text editors — can the user Tab out of them?

WCAG 2.1.2 (A) — No Keyboard Trap

### Focus trap in modals (required)

When a modal dialog opens, focus must be trapped inside it. If Tab can reach elements behind the modal, screen reader users don't know the modal is open.

Required modal behaviour:
1. On open: move focus to the first focusable element inside the modal (or the dialog itself)
2. Tab cycles only through elements inside the modal
3. On close: return focus to the element that triggered the modal

```bash
# Check if focus trap library is used
grep -rn "focus-trap\|FocusTrap\|useDialogFocus\|aria-modal" --include="*.tsx" package.json | head -10
```

WCAG 2.1.2 (A) — No Keyboard Trap (the requirement that trapping is correct inside dialogs is covered by 4.1.2)

### Skip navigation link

Pages with repeated navigation (header nav, sidebar) should have a skip link as the first focusable element so keyboard users can jump directly to main content.

```tsx
<a href="#main-content" className="sr-only focus:not-sr-only">
  Skip to main content
</a>
<main id="main-content">
```

Without this, keyboard users must Tab through every navigation item on every page load.

WCAG 2.4.1 (A) — Bypass Blocks

### Positive tabIndex

`tabIndex={1}` or higher creates a separate tab order sequence that runs before all `tabIndex={0}` elements, breaking the natural DOM order.

Rule: only use `tabIndex={0}` (include in tab order) and `tabIndex={-1}` (focusable via script but not in tab sequence). Never use positive values.

WCAG 2.4.3 (A) — Focus Order

### Hover-only interactions

Any information or functionality revealed on hover must also be available on keyboard focus. A tooltip shown only on `mouseenter` is invisible to keyboard users.

```tsx
// Bad
<span onMouseEnter={showTooltip} onMouseLeave={hideTooltip}>Help</span>

// Good
<span onMouseEnter={showTooltip} onMouseLeave={hideTooltip}
      onFocus={showTooltip} onBlur={hideTooltip}>Help</span>
```

WCAG 2.1.1 (A) — Keyboard | 1.4.13 (AA) — Content on Hover or Focus

## Component-specific patterns

### Dropdowns / menus
- Arrow keys move between items
- Enter/Space selects
- Escape closes and returns focus to trigger
- Home/End go to first/last item

### Tabs
- Arrow keys switch between tabs (not Tab key)
- Tab moves into the tab panel content

### Date pickers
- Should be operable without the calendar widget (allow direct text input)
- If calendar opens, arrow keys navigate days

## Anti-patterns

- `outline: none` globally applied in CSS reset without replacement
- `onMouseEnter`/`onMouseLeave` with no `onFocus`/`onBlur` equivalent
- Dropdown menus that only close on `mouseLeave` (keyboard users can never close them)
- Modal that doesn't trap focus (user can Tab to content behind it)
- Modal that returns focus to the wrong element after closing
