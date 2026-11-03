# Form Accessibility

Forms are where users do work. An inaccessible form isn't just an inconvenience — it's a barrier. Forms are the highest-impact area for screen reader and keyboard users.

## Grep Patterns

```bash
# Inputs without associated labels
grep -rn "<input" --include="*.tsx" --include="*.jsx" | grep -v "aria-label\|aria-labelledby\|id=\|type=\"hidden\|type=\"submit\|type=\"button" | head -30

# Placeholder used as sole label (pattern: no label element nearby)
grep -rn "placeholder=" --include="*.tsx" | grep -v "aria-label\|<label\|htmlFor" | head -20

# Required inputs missing required attribute
grep -rn "required\|aria-required" --include="*.tsx" | head -20
grep -rn "\*.*required\|required.*\*" --include="*.tsx" | head -20

# Error messages not associated with inputs
grep -rn "error.*message\|errorMessage\|fieldError\|validationError" --include="*.tsx" | grep -v "aria-describedby\|aria-errormessage\|aria-live" | head -20

# Radio/checkbox groups without fieldset
grep -rn "type=\"radio\"\|type=\"checkbox\"" --include="*.tsx" | grep -v "fieldset\|legend\|role=\"group\"\|aria-labelledby" | head -20
```

## Checks

### Every input must have a label

The label must be programmatically associated with its input — not just visually placed nearby.

```tsx
// Bad — placeholder is not a label; visual proximity is not association
<input type="email" placeholder="Email address" />

// Good — explicit association via htmlFor / id
<label htmlFor="email">Email address</label>
<input id="email" type="email" />

// Good — wrapping label
<label>
  Email address
  <input type="email" />
</label>

// Acceptable — aria-label for icon-only inputs
<input type="search" aria-label="Search recipes" />
```

Placeholder text disappears on input — screen reader users cannot recall the label while typing. Placeholder is supplemental, never the sole label.

WCAG 1.3.1 (A) — Info and Relationships | 3.3.2 (A) — Labels or Instructions

### Error messages must be associated with inputs

An error message that appears near an input is not associated with it unless explicitly linked. Screen readers announce the associated description when the field receives focus.

```tsx
// Bad — error message visible but not associated
<input id="email" type="email" className={error ? "border-red-500" : ""} />
<p className="text-red-600">{error}</p>

// Good — aria-describedby links input to error
<input
  id="email"
  type="email"
  aria-describedby={error ? "email-error" : undefined}
  aria-invalid={!!error}
/>
{error && <p id="email-error" role="alert">{error}</p>}
```

Use `aria-invalid="true"` when the field has an error — screen readers announce this on focus.

WCAG 3.3.1 (A) — Error Identification | 1.3.1 (A) — Info and Relationships

### Required fields

Visually marking required fields with `*` alone is insufficient — the asterisk must be explained, and the field must be programmatically marked as required.

```tsx
// Bad — asterisk has no programmatic meaning
<label htmlFor="name">Name *</label>
<input id="name" type="text" />

// Good
<label htmlFor="name">
  Name <span aria-hidden="true">*</span>
  <span className="sr-only">(required)</span>
</label>
<input id="name" type="text" required aria-required="true" />
```

Note: `required` attribute alone triggers browser validation UI, which may conflict with custom validation. `aria-required="true"` communicates the requirement to screen readers without triggering browser validation.

WCAG 3.3.2 (A) — Labels or Instructions

### Radio and checkbox groups need fieldset + legend

Groups of related inputs need a group label. `<fieldset>` + `<legend>` provides this. Without it, a screen reader reads "Yes" with no context for what the yes refers to.

```tsx
// Bad — group has no label
<div>
  <input type="radio" name="size" id="sm" value="sm" />
  <label htmlFor="sm">Small</label>
  <input type="radio" name="size" id="lg" value="lg" />
  <label htmlFor="lg">Large</label>
</div>

// Good
<fieldset>
  <legend>Size</legend>
  <input type="radio" name="size" id="sm" value="sm" />
  <label htmlFor="sm">Small</label>
  <input type="radio" name="size" id="lg" value="lg" />
  <label htmlFor="lg">Large</label>
</fieldset>
```

WCAG 1.3.1 (A) — Info and Relationships

### Autocomplete attributes

For inputs that collect personal information, the `autocomplete` attribute tells browsers and assistive technology what the input is for. This is particularly important for users with cognitive disabilities who rely on autofill.

Key values:

| Input purpose | autocomplete value |
|--------------|-------------------|
| Full name | `name` |
| First name | `given-name` |
| Email | `email` |
| Phone | `tel` |
| Current password | `current-password` |
| New password | `new-password` |
| Street address | `street-address` |
| Postal code | `postal-code` |

WCAG 1.3.5 (AA) — Identify Input Purpose

### Form submission errors

When a form is submitted with errors:
1. Announce the number of errors at the top of the form (`role="alert"` or `aria-live="assertive"`)
2. Move focus to the error summary or first errored field
3. Each error message must identify the field by name

```tsx
// On form submit with errors
<div role="alert" aria-live="assertive">
  {errors.length} error{errors.length > 1 ? 's' : ''} found. Please correct the fields below.
</div>
```

WCAG 3.3.1 (A) — Error Identification

### Submit button must be a real button

```tsx
// Bad
<div onClick={handleSubmit}>Submit</div>
<a href="#" onClick={handleSubmit}>Submit</a>

// Good
<button type="submit">Submit</button>
```

WCAG 4.1.2 (AA) — Name, Role, Value

### Redundant entry (WCAG 3.3.7, A, new in 2.2)

Information the user has already entered in the same process (billing and shipping address, repeated email) is auto-populated or available to select, except where re-entry is essential (confirming a new password) or for security.

### Accessible authentication (WCAG 3.3.8, AA, new in 2.2)

Logging in must not depend on a cognitive function test, such as remembering a password, transcribing characters or solving a puzzle, unless there is an alternative or a mechanism that helps.
- Allow paste in password and code fields; don't block password managers.
- Use correct `autocomplete` values (`username`, `current-password`, `new-password`, `one-time-code`).
- Offer passkeys, email or SMS links, or device-based sign-in as alternatives.
- CAPTCHAs that require puzzles or transcription need a non-cognitive alternative.

```bash
grep -rniE "onPaste *=.*preventDefault|onpaste *= *[\"']return false|autocomplete *= *[\"']off[\"']" --include="*.tsx" --include="*.jsx" --include="*.html" --include="*.vue" | head
```

### Consistent help (WCAG 3.2.6, A, new in 2.2)

If help mechanisms (contact details, chat, support link, FAQ, self-help option) appear on multiple pages, they appear in the same relative order and place each time.

## Anti-patterns

- `placeholder` as the only label (disappears on type; inaccessible)
- Error message appears in DOM after the input (screen reader may not re-read it)
- `required` communicated only by asterisk with no explanation of asterisk meaning
- Color-only error indication (red border, no message)
- Autocomplete disabled (`autocomplete="off"`) on personal data fields — this blocks assistive technology autofill
- Custom select/dropdown components that don't respond to keyboard navigation
