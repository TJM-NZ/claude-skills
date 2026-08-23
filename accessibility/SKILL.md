---
name: accessibility
description: WCAG 2.2 AA accessibility audit — semantic structure, keyboard navigation, colour contrast, form labelling, image alt text, and dynamic content announcements. Every finding cites the specific WCAG criterion.
when_to_use: User mentions "accessibility", "a11y", "WCAG", "screen reader", "keyboard navigation", "colour contrast", "alt text", "ARIA", "accessible", "508 compliance"
allowed-tools: Read Grep Glob Bash(find *) Bash(grep *)
---

Find real accessibility violations — barriers that prevent users from accessing the product. Every finding includes the WCAG criterion, impact on affected users, and a concrete fix.

**Scope:** WCAG 2.2 Level AA (legal minimum in most jurisdictions). **Related:** `seo-audit` covers some semantic overlap | `design-system` covers contrast at the token level.

## Step 1: Detect stack

Glob for `package.json`. Read it. Identify:
- Framework: Next.js, Remix, Vue, Svelte, Angular, plain HTML
- Component library: Radix UI, shadcn/ui, Headless UI, Material UI, Chakra, custom
  - Radix/Headless UI: good baseline ARIA — check usage patterns, not the library itself
  - Material UI / Chakra: generally accessible, check theme customizations for contrast
  - Custom components: highest risk — check everything

Also read the Tailwind config or CSS variables file to get actual colour values for contrast checking.

## Step 2: Discover sub-references

Glob `a11y-*.md` in `${CLAUDE_SKILL_DIR}/references/`. Read the first heading of each.

Available references:
1. **Semantics** — heading hierarchy, landmarks, native elements vs ARIA, language, page titles
2. **Keyboard** — focus indicators, keyboard operability, focus traps, skip links, tab order
3. **Colour** — contrast ratios, colour-only information, placeholder text, dark mode
4. **Forms** — labels, error associations, required fields, fieldset/legend, autocomplete
5. **Images** — alt text, decorative vs meaningful, icon buttons, SVG, video/audio
6. **Dynamic** — live regions, modals, loading states, reduced motion, autoplay

## Step 3: Determine scope

User-specified → proceed. Else offer:

1. **Full audit** — all six references (thorough, recommended for first audit)
2. **Quick scan** — semantics + keyboard + forms (highest-impact, catches most WCAG A violations)
3. **Component audit** — forms + dynamic (for component library or UI review)
4. **Content audit** — images + colour (for content-heavy sites)
5. **Custom** — user picks from the list

## Step 4: Load references

Read chosen `a11y-*.md` files from `${CLAUDE_SKILL_DIR}/references/`. Follow each file's grep patterns and checks.

## Step 5: Execute

For each reference:
1. Run the grep patterns to locate candidate violations
2. Read the flagged files — confirm real violations, not false positives
3. For colour checks: extract actual hex/hsl values from the Tailwind config or CSS variables before assessing
4. For component libraries: check whether the library handles the pattern — only flag custom overrides that break it
5. Group identical patterns ("12 inputs with no label" not 12 separate findings)

**Priority:** Level A violations first (must fix), then Level AA (should fix). Level AAA findings only if they appear naturally — don't hunt for them.

## Step 6: Report

```
Accessibility Audit | WCAG 2.2 AA | Framework: [detected] | Component library: [detected]
Scope: [references run] | Findings: Critical X | High Y | Medium Z | Low W
```

Each finding:

```
**[SEVERITY] Title**
- WCAG: [criterion number and name] ([Level A/AA])
- Location: `file:line`
- Impact: [who is affected and how — "keyboard users cannot reach this", "screen readers announce nothing"]
- Evidence: [code snippet or grep output]
- Fix: [concrete change with code example]
```

Group by severity, then by reference area.

## Severity

- **Critical** — completely blocks a user group (no keyboard access to interactive element, no label on form input, no alt text on meaningful image). All Level A violations are at least Critical or High.
- **High** — significant barrier (contrast failure, broken focus management, modal without focus trap)
- **Medium** — reduces usability for assistive technology users (missing landmark, no skip link, animation without reduced-motion handling)
- **Low** — best practice gap with minor impact (redundant ARIA, suboptimal but functional alt text)

## Step 7: Offer next steps

Fix Critical/High? | Set up automated scanning (axe-core, Playwright + axe)? | Add accessibility tests? | Review with a screen reader?

## What automated tools catch (and miss)

Automated tools (axe, Lighthouse, WAVE) catch ~30–40% of WCAG violations:
- ✓ Missing alt attributes, missing labels, contrast failures, invalid ARIA
- ✗ Alt text that is present but meaningless, focus order problems, logical heading hierarchy, keyboard interaction quality, screen reader announcement quality

This audit covers both — automated patterns via grep and structural analysis via reading.

## Skip

- Third-party embeds (maps, payment widgets, chat) — note them, don't audit them
- Admin dashboards where users are known not to be disabled (still worth flagging Critical issues)
- PDF accessibility — out of scope for this audit
- AAA-only criteria unless they appear in the quick scan naturally
