# Pointer, Target Size and Layout

Pointer input, touch targets, zoom and responsive behaviour. Many of these are WCAG 2.2 additions, and none are caught reliably by static scanners, so test them.

## Search patterns

```bash
# Zoom blocked
grep -rniE "user-scalable *= *(no|0)|maximum-scale *= *1(\.0)?\b" --include="*.html" --include="*.tsx" --include="*.jsx" --include="*.vue" | head
# Fixed heights and clipped overflow on text containers
grep -rnE "overflow(-[xy])?: *hidden|overflow-hidden" --include="*.css" --include="*.tsx" | head -20
# Sticky/fixed UI that can cover focused elements
grep -rnE "position: *(sticky|fixed)|\bsticky\b|\bfixed\b" --include="*.css" --include="*.tsx" | head -20
# Drag interactions
grep -rniE "draggable|onDrag|dnd-kit|react-beautiful-dnd|sortable|dragover" --include="*.tsx" --include="*.jsx" --include="*.vue" | head -20
# Orientation lock
grep -rniE "orientation.*(lock|portrait|landscape)" --include="*.tsx" --include="*.css" --include="*.json" | head
# Small controls (adapt to the project's sizing)
grep -rnE "(w|h)-(4|5|6)\b|(width|height): *(1[0-9]|2[0-3])px" --include="*.tsx" --include="*.css" | head -20
# Tooltips relying on hover/title
grep -rnE "title=|onMouseEnter|:hover" --include="*.tsx" --include="*.css" | head -20
```

## Target size (WCAG 2.5.8, AA, new in 2.2)

Interactive targets must be at least **24 x 24 CSS px**, or have enough spacing that a 24px circle centred on each target doesn't overlap another. Exceptions: inline links within text, browser-controlled controls, and cases where the size is essential. 44 x 44 px is a better aim for touch (Level AAA).
Fix: pad small icon buttons (`min-width/min-height`, padding) without changing the glyph size; space adjacent controls.

## Dragging movements (WCAG 2.5.7, AA, new in 2.2)

Anything done by dragging (reordering lists, sliders, drag-and-drop upload, maps, resizing) needs a single-pointer alternative: up/down buttons, click-to-select then click-to-place, a text input, or a file picker.

## Other pointer criteria

- **Pointer gestures (2.5.1, A):** pinch, swipe or path-based gestures also have a single-pointer or button alternative.
- **Pointer cancellation (2.5.2, A):** actions trigger on release (`click`, `pointerup`) or can be aborted; avoid acting on `mousedown`/`touchstart`.
- **Label in name (2.5.3, A):** the accessible name contains the visible label text, so voice control users can say what they see.
- **Motion actuation (2.5.4, A):** shake or tilt functions have a conventional alternative and can be disabled.

## Focus not obscured (WCAG 2.4.11, AA, new in 2.2)

A focused element must not be entirely hidden by sticky headers, footers, cookie banners, chat widgets or toasts. Fix: `scroll-padding-top/bottom` and `scroll-margin` on focus targets, dismissible banners, and test by tabbing through a page with sticky UI. (The visible focus indicator and its contrast are covered by 2.4.7 and 1.4.11; Focus Appearance, 2.4.13, is AAA.)

## Reflow (WCAG 1.4.10, AA)

Content works at a 320 CSS px wide viewport (equivalent to 400% zoom on a 1280px screen) without two-dimensional scrolling, apart from content that genuinely needs it (data tables, maps, diagrams, code).
Look for: fixed widths, desktop-only layouts, wide tables with no responsive handling, horizontal-scroll containers around ordinary text.

## Resize text and zoom (WCAG 1.4.4, AA)

Text can be enlarged to 200% without loss of content or function. Don't block zoom in the viewport meta. Use relative units (`rem`/`em`) for text and for containers that hold it; avoid fixed-height boxes that clip enlarged text.

## Text spacing (WCAG 1.4.12, AA)

Content survives when users apply: line height 1.5 times the font size, paragraph spacing 2 times, letter spacing 0.12 times, word spacing 0.16 times. Look for fixed heights, `overflow: hidden`, absolutely positioned text, and truncation that hides content. Test with a user stylesheet override.

## Orientation (WCAG 1.3.4, AA)

Don't lock content to portrait or landscape unless essential (for example, a piano app).

## Content on hover or focus (WCAG 1.4.13, AA)

Tooltips, popovers and menus that appear on hover or focus must be:
- **dismissible** without moving the pointer or focus (Escape),
- **hoverable**, so the pointer can move onto the new content without it vanishing,
- **persistent** until dismissed or no longer relevant.
`title` attributes alone aren't keyboard- or touch-accessible; provide an accessible equivalent.

## Anti-patterns

- `user-scalable=no` or `maximum-scale=1`
- Icon-only buttons at 16-20px with tight spacing
- Drag-only reordering
- Sticky header plus sticky cookie banner covering the focused element
- Fixed-height cards clipping text at 200% zoom
- Hover-only tooltips and menus
- Content that only works in one orientation
