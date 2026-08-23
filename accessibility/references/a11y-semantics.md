# Semantic Structure

Correct semantics are the foundation of accessibility — they define what everything *is* so assistive technology can communicate it. Without them, ARIA and keyboard work are patching on top of a broken structure.

## Grep Patterns

```bash
# Interactive divs/spans with no role or tabIndex
grep -rn "onClick" --include="*.tsx" --include="*.jsx" | grep -v "button\|input\|select\|textarea\|role=\|<a " | head -30

# Missing or multiple h1 per page
grep -rn "<h1" --include="*.tsx" --include="*.jsx" | head -20

# Heading elements used for visual sizing, not hierarchy
grep -rn "<h[1-6].*className\|<h[1-6].*style" --include="*.tsx" --include="*.jsx" | grep -i "small\|tiny\|xs\|text-sm\|text-xs" | head -20

# Missing lang attribute on html element
grep -rn "<html" --include="*.html" --include="*.tsx" | grep -v "lang=" | head -10

# Missing page titles
grep -rn "title>" --include="*.tsx" --include="*.html" | head -10

# Links used as buttons (no href or href="#")
grep -rn '<a.*onClick\|<a.*href="#"' --include="*.tsx" --include="*.jsx" | head -20
```

## Checks

### One h1 per page, no heading skips

Every page must have exactly one `<h1>` that describes the page's purpose. Headings must not skip levels (h1 → h3 with no h2 is wrong).

Read 3–5 page components. Check:
- Is there exactly one h1?
- Is the heading hierarchy logical (no skips)?
- Are headings chosen for structure, not visual size? (Visual size belongs in CSS.)

WCAG 2.4.6 (AA) — Headings and Labels

### Landmark regions

Every page must have a `<main>` landmark. Screen reader users navigate by landmarks. Pages with no landmarks force linear reading of everything.

Required landmarks:
- `<main>` — exactly one, wraps the primary content
- `<nav>` — navigation regions (multiple allowed; add `aria-label` to distinguish them)
- `<header>` — page header (use once at page level, or within sectioning elements)
- `<footer>` — page footer

```bash
grep -rn "<main\|role=\"main\"" --include="*.tsx" --include="*.html" | head -10
grep -rn "<nav\|role=\"navigation\"" --include="*.tsx" --include="*.html" | head -10
```

WCAG 1.3.6 (AAA — but landmark use is best practice, covered by 1.3.1)

### Interactive elements must be native or have correct ARIA

A `<div onClick={...}>` with no `role` is invisible to keyboard users and screen readers.

Rule:
- **Actions** → `<button>`. No exceptions.
- **Navigation** → `<a href="...">`. No `href="#"` with onClick; that's a button.
- **Custom widgets** → must implement the full [ARIA authoring patterns](https://www.w3.org/WAI/ARIA/apg/patterns/) (role + keyboard behaviour + state).

```tsx
// Bad
<div onClick={handleSubmit}>Submit</div>

// Good
<button type="button" onClick={handleSubmit}>Submit</button>
```

WCAG 4.1.2 (AA) — Name, Role, Value

### Language declaration

```html
<html lang="en">
```

Must be present on every page. Without it, screen readers guess the language and may use the wrong voice/pronunciation. For pages that mix languages, use `lang` on the element where the language changes.

WCAG 3.1.1 (A) — Language of Page

### Page titles

Every page must have a unique, descriptive `<title>`. Template: `Page Name | Site Name`. The page name should describe the current page, not the site.

Check: are titles dynamically set per page (not the same site title on every route)?

WCAG 2.4.2 (A) — Page Titled

### Redundant ARIA

ARIA adds meaning on top of HTML semantics. Adding ARIA to elements that already have that meaning is redundant and sometimes harmful:

```tsx
<button role="button">…</button>       // role="button" on <button> — redundant
<a href="…" role="link">…</a>          // role="link" on <a> — redundant
<h2 role="heading" aria-level="2">…</h2> // redundant
<ul role="list">…</ul>                 // redundant in most browsers; only needed in some CSS reset contexts
```

## Anti-patterns

- Heading levels chosen based on visual size ("I want small text here so I'll use h4")
- `<div>` or `<span>` for interactive elements because "it's easier to style"
- `<a href="#">` with JavaScript onclick — use `<button type="button">`
- Overusing `role="presentation"` or `aria-hidden="true"` to hide broken semantics instead of fixing them
- Multiple `<main>` elements on one page
