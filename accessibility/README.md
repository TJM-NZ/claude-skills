# Accessibility

WCAG 2.2 Level A and AA audit that combines code review with a testing method. Every finding cites the success criterion, says who is affected, and gives a concrete fix.

## Modules

| Module | Covers |
|--------|--------|
| `a11y-method.md` | Conformance notes, automated and manual checks, severity, reporting rules |
| `a11y-semantics.md` | Headings, landmarks, native elements vs ARIA, language, page titles |
| `a11y-keyboard.md` | Operability, focus visibility, traps, skip links, tab order |
| `a11y-colour.md` | Contrast (with a calculator), colour-only information, placeholders, dark mode |
| `a11y-forms.md` | Labels, errors, required fields, autocomplete, redundant entry, accessible authentication, consistent help |
| `a11y-images.md` | Alt text, icons, SVG, captions, transcripts, audio description |
| `a11y-dynamic.md` | Live regions, modals, loading states, time limits, reduced motion, autoplay |
| `a11y-pointer-layout.md` | Target size, dragging, gestures, reflow, zoom, text spacing, orientation, hover and focus content, focus not obscured |

## How it works

1. Establishes scope and key user journeys, and any legal driver.
2. Detects the stack and component library; audits usage and overrides, not library internals.
3. Runs Full, Quick, Component, Content or Layout-and-pointer scope.
4. Confirms each flagged pattern by reading the code, and verifies in a browser where possible.
5. Reports each finding as **Verified in browser** or **Code review only**.

## Principles

- Level A first, then AA; AAA only when it surfaces naturally.
- Severity follows user impact, not fix effort.
- Automated tools find only a minority of issues, so keyboard, screen-reader, zoom and reflow checks are part of the method.
- Prefer native HTML to ARIA.
- No legal conclusions: it flags where legal review is needed (ADA, Section 508, European Accessibility Act).

## Related

`design-system` | `design` | `seo-audit`
