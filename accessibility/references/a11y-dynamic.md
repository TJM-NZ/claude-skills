# Dynamic Content and Motion

Dynamic content — content that changes after page load — is invisible to screen readers unless explicitly announced. This includes toast notifications, loading states, search results, and modal dialogs. Motion can cause physical harm to users with vestibular disorders.

## Grep Patterns

```bash
# Toast/notification components with no live region
grep -rn "toast\|Toast\|notification\|Notification\|snackbar" --include="*.tsx" --include="*.jsx" -l | head -20
grep -rn "aria-live\|role=\"alert\"\|role=\"status\"" --include="*.tsx" | head -20

# Modal/dialog components — check for aria-modal and focus management
grep -rn "Modal\|Dialog\|modal\|dialog" --include="*.tsx" --include="*.jsx" -l | head -20
grep -rn "role=\"dialog\"\|aria-modal\|aria-labelledby\|aria-describedby" --include="*.tsx" | head -20

# Loading states with no screen reader announcement
grep -rn "isLoading\|loading\|spinner\|Spinner\|skeleton\|Skeleton" --include="*.tsx" | grep -v "aria-\|role=" | head -20

# Animations and transitions — check for reduced-motion handling
grep -rn "animation\|transition\|keyframes\|@keyframes" --include="*.css" --include="*.tsx" | grep -v "prefers-reduced-motion\|motion-safe\|motion-reduce" | head -30

# autoPlay on video/audio
grep -rn "autoPlay\|autoplay" --include="*.tsx" --include="*.html" | head -10
```

## Checks

### Live regions for dynamic content

When content changes after page load, screen readers don't notice unless the container is marked as a live region. Without live regions, dynamic status updates are silent.

```tsx
// Bad — status message appears in DOM but isn't announced
<div className="status">{statusMessage}</div>

// Good — aria-live announces changes
<div aria-live="polite" aria-atomic="true">{statusMessage}</div>

// Good — role="alert" for urgent announcements (equivalent to aria-live="assertive")
<div role="alert">{errorMessage}</div>
```

**`aria-live` values:**
- `"polite"` — waits for user to finish current interaction before announcing (use for most status messages)
- `"assertive"` — interrupts immediately (use only for errors and urgent alerts)

**`aria-atomic="true"`** — announces the full content of the region, not just the changed part. Use when the region's text changes completely (e.g. "3 results" → "12 results").

WCAG 4.1.3 (AA) — Status Messages

### Toast notifications

Toast notifications that appear and disappear must be announced by screen readers. The most reliable approach: inject the message into a persistent, empty live region on page load.

```tsx
// Pattern: persistent live region in the layout
<div aria-live="polite" aria-atomic="true" className="sr-only">
  {currentToastMessage}
</div>
```

A live region that is added to the DOM dynamically (with the message already inside) is not announced — the region must already be present in the DOM when the message is inserted into it.

WCAG 4.1.3 (AA) — Status Messages

### Modal dialogs

A modal without correct accessibility attributes leaves screen reader users unable to understand or operate it.

Required:
1. `role="dialog"` on the modal container
2. `aria-modal="true"` — tells screen readers this is a modal and content outside it should be ignored
3. `aria-labelledby` pointing to the modal's heading (or `aria-label` if no heading)
4. Focus moves into the modal when it opens (to the first focusable element or the dialog itself)
5. Focus is trapped inside the modal while it's open
6. Focus returns to the trigger element when the modal closes
7. Escape key closes the modal

```tsx
<div
  role="dialog"
  aria-modal="true"
  aria-labelledby="modal-title"
  aria-describedby="modal-description"
>
  <h2 id="modal-title">Confirm deletion</h2>
  <p id="modal-description">This action cannot be undone.</p>
  <button onClick={onConfirm}>Delete</button>
  <button onClick={onClose}>Cancel</button>
</div>
```

WCAG 2.1.2 (A) — No Keyboard Trap | 4.1.2 (AA) — Name, Role, Value

### Loading states

Loading indicators must be communicated to screen readers — a spinning SVG or skeleton screen is invisible to them.

```tsx
// Bad — visually shows loading, announces nothing
<div>{isLoading ? <Spinner /> : content}</div>

// Good
<div aria-busy={isLoading} aria-live="polite">
  {isLoading ? <span className="sr-only">Loading…</span> : content}
</div>
```

`aria-busy="true"` indicates the region is being updated. Screen readers announce the state when focus is on the element.

WCAG 4.1.3 (AA) — Status Messages

### Async content updates (search results, filters)

When a search query or filter updates a results list, the user must be informed of the change.

```tsx
// After results update
<div aria-live="polite" aria-atomic="true">
  <span className="sr-only">{results.length} results found</span>
</div>
<ul>{results.map(r => <ResultItem key={r.id} {...r} />)}</ul>
```

### Reduced motion

Animations can cause nausea and disorientation in users with vestibular disorders. Respect the `prefers-reduced-motion` media query.

```css
/* Apply to all animations */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

In Tailwind, use `motion-reduce:` and `motion-safe:` variants:
```tsx
<div className="motion-safe:animate-spin motion-reduce:hidden">
```

Animations that are purely decorative (loading spinner, entrance fade) should be disabled. Animations that communicate state (progress bar, expanding panel) should have a non-animated fallback.

WCAG 2.3.3 (AAA) — Animation from Interactions | 2.2.2 (A) — Pause, Stop, Hide

### Autoplaying content

Audio that plays automatically for more than 3 seconds must provide a mechanism to pause, stop, or mute it.

```bash
grep -rn "autoPlay\|autoplay" --include="*.tsx" --include="*.html" | grep -v "muted"
```

Video with `autoplay` but no `muted` attribute will play with sound on load, which may interfere with screen reader output and is extremely disruptive.

WCAG 1.4.2 (A) — Audio Control

### Time limits (WCAG 2.2.1, A)

Session timeouts, auto-advancing carousels and expiring offers that the user cannot turn off, adjust (at least 10x) or extend. Warn before a session expires and give at least 20 seconds and a simple way to extend. Exceptions: real-time events and essential limits.

```bash
grep -rniE "setTimeout|session.*(timeout|expire)|idle|countdown|autoplay|autoPlay" --include="*.tsx" --include="*.jsx" --include="*.ts" | head -20
```

## Anti-patterns

- Adding a live region with content already in it (it won't be announced on page load — only on change)
- Using `aria-live="assertive"` for non-urgent notifications (interrupts every screen reader announcement)
- Modal that uses `display: none` to hide background content (unreliable for screen readers — use `aria-hidden="true"` on the background content or `aria-modal="true"` on the dialog)
- Infinite animation loops with no `prefers-reduced-motion` handling
- Announcing every keystroke as the user types in a search field (debounce the announcement)
- Focus not returning to trigger after modal closes (user loses their place in the page)
