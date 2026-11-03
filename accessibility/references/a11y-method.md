# Method: Verifying, Severity, Reporting

Reading code finds a lot, but accessibility is behaviour. Automated tools detect only a minority of issues (commonly cited as roughly a third to a half), so combine code review, automated scans and manual checks, and say which one found each issue.

## Conformance notes

- **AA** means meeting every Level A and AA success criterion. WCAG 2.2 added nine criteria: six at A/AA (2.4.11 Focus Not Obscured, 2.5.7 Dragging Movements, 2.5.8 Target Size Minimum, 3.2.6 Consistent Help, 3.3.7 Redundant Entry, 3.3.8 Accessible Authentication Minimum) and three at AAA (2.4.12, 2.4.13 Focus Appearance, 3.3.9). It removed 4.1.1 Parsing.
- Conformance applies to whole pages and complete processes: a checkout counts only if every step conforms.
- **Legal context** (don't give legal advice): in the US, ADA claims and Section 508 commonly reference WCAG; the EU's European Accessibility Act has applied to many consumer products and services since 28 June 2025, and its technical standard (EN 301 549) is usually cited as WCAG 2.1 AA with 2.2 expected. Teams commonly target WCAG 2.2 AA. Verify the requirement that applies to this project.

## Automated checks

- Run **axe-core** (browser extension, `@axe-core/cli`, or Playwright with axe) and **Lighthouse** on key pages. Running `npx` tools downloads code; ask first.
- They are good at: missing alt/labels, some contrast failures, invalid ARIA, duplicate IDs, missing language.
- They miss: meaningless alt text, wrong heading logic, focus order, keyboard behaviour, announcement quality, many cognitive issues.

## Manual checks (do these on key flows)

1. **Keyboard only.** Tab and Shift+Tab through the whole flow. Everything operable? Order logical? Focus always visible and never hidden behind sticky UI? No traps? Escape closes overlays and focus returns to the trigger?
2. **Screen reader spot-check.** NVDA or JAWS on Windows, VoiceOver on macOS/iOS, TalkBack on Android. Check the page title, headings list, landmarks, form field names and errors, button and link names, and dynamic updates being announced.
3. **Zoom and reflow.** Browser zoom to 200% and 400% (or a 320 CSS px wide viewport): no loss of content or function and no horizontal scrolling for ordinary content.
4. **Text spacing.** Apply the spacing overrides from 1.4.12 and check nothing clips or overlaps.
5. **Contrast.** Compute from real colour values (formula in `a11y-colour.md`), including hover, focus, disabled-adjacent, dark mode and text over images.
6. **Preferences.** Reduced motion, forced-colours/high-contrast mode, and dark mode.
7. **Touch.** Target sizes and spacing on a phone; no hover-only functionality.

## Severity

By user impact, not by how easy the fix is.

- **Critical:** completely blocks a group of users from a core task (keyboard trap, unlabelled control in a key form, informative image with no alternative, inaccessible login).
- **High:** a significant barrier with a workaround at best (contrast failure on primary text, focus not visible, modal without focus management, target size or reflow failures on key controls).
- **Medium:** reduces usability for assistive technology users (missing landmark or skip link, motion without a reduced-motion variant).
- **Low:** best-practice gap with minor impact (redundant ARIA, suboptimal but functional alt text).

Level A failures are at least High.

## Reporting rules

- Cite the criterion number, name and level.
- Name who is affected and how.
- Group repeats with a count and one representative location.
- Distinguish **Verified in browser** from **Code review only**.
- Prefer native HTML fixes over ARIA: "no ARIA is better than bad ARIA".
- Don't flag a library's built-in behaviour as a violation; flag only custom overrides that break it.
