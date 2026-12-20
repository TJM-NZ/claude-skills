# Kinds and Measured Defaults

Decide the kind first; it sets what leads the screen. Defaults below are starting points, and the design system overrides them.

## What leads, by kind

| Kind | Leads with | Avoid leading with |
|------|-----------|--------------------|
| Software / SaaS | Its own UI as live, large markup or a real screenshot | Abstract illustration, device mockup of nothing |
| Product (physical) | The product in use, then detail | Lifestyle stock photo |
| Service | The outcome, who it is for, how to start | A list of capabilities |
| Place (venue, shop, studio) | The place itself, what it serves, the visit or booking | A tagline over a dark overlay |
| Portfolio | The work, large, with a one-line context each | A biography |
| Dashboard / tool | The task, inside the working view | A marketing hero or welcome banner |
| Content | The first piece of content, readable at once | A newsletter capture |

Test: a stranger names the offer and the next step within three seconds.

## Measured defaults

| Rule | Value |
|------|-------|
| Headlines | 2-7 words; no label or eyebrow above them unless it carries information |
| Word budget | hero 32 | lead 18 | card 18 | section 40 | page 650 (software 800) |
| Hero height | 72-100svh on marketing pages; none on tools |
| Section spacing | one rhythm, stated in tokens, e.g. 144px between quiet sections, 56px heading to content, about 88px at 390 wide |
| Sections | a full marketing page has at least eight distinct sections including the opening, each doing a different job |
| Icons | one set, one stroke width, one colour; logos keep their own colours |
| Pictures | one picture language per page; a stand-in photo must show the right subject |
| Motion | final state renders without script and under reduced motion; no scroll-jacking (a pin is not), no bounce, no decorative particles |

## Copy first

Write the primary action's label, the headlines, the lead and the button labels before laying anything out. Layout then fits real words instead of the reverse. Button labels are 2-4 words and say what happens ("Send" must send). Never invent outcomes, timings, prices, claims or proof.

## Signature

Each direction names one signature: `<what a visitor remembers> | <how it is built>`. If it can't be said in one line, the direction has no identity yet.

## Honest content

Mark any fact, price, photo or claim you inferred rather than were given (a code comment or `data-assumed` attribute, or a visible placeholder). End the handover with **Client must supply**: the list of those items.

## Verification

1. Screenshot at 1440 and 390 wide; scroll the whole page.
2. Look for clipped or orphaned headlines, two competing focal points in one viewport, and overflow.
3. Render once with scripts off and once with reduced motion.
4. Record results in the gate table (`gate.md`), which also sets the fix rounds.
