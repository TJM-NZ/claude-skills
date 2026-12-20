# Kinds and Measured Defaults

Decide the kind first; it sets what leads the screen. Defaults below are starting points for marketing pages (dashboards and tools skip the page-level ones: headline, word budget, hero, section count). Any project's design system or stated constraints override them.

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
| Sections | a marketing page has 6-7 including hero and close (software, tech, product, place 7; service, gaming 6), each doing a different job |
| Icons | one set, one stroke width, one colour; logos keep their own colours |
| Pictures and mockups | see `media.md` |
| Motion | final state renders without script and under reduced motion; no scroll-jacking (a pin is not), no bounce, no decorative particles |

## Layout rhythm

From 7 sections, use at least 4 distinct forms (full-bleed picture, split, list, table, quote, single statement). At most 2 adjacent splits; change the form before a third. Change width (wide, content, reading) at least twice on a long page; a background change alone doesn't count. The plan's section lines state each section's form so this can be checked.

## Hero

- A headline of 5+ words never sits at 80px or larger; the headline is at least 36px at 1440.
- At most 2 actions. One screen shows the same action twice at most.
- Place and product pages show the subject in the first screen (`media.md`).

## Copy first

Write the primary action's label, the headlines, the lead and the button labels before laying anything out. Layout then fits real words instead of the reverse. Buttons are a verb plus an object, 1-5 words, and say what happens ("Send" must send). Not "Learn more", "Read more", "Discover", "Explore", "More", "Click here". At most about 10 different labels per page. A close heading never repeats the heading above it. No exclamation marks, no links to `#`, no all-caps labels. Never invent outcomes, timings, prices, claims or proof.

## Signature

Each direction names one signature: `<what a visitor remembers> | <how it is built>`. If it can't be said in one line, the direction has no identity yet.

## Honest content

Mark any fact, price, photo or claim you inferred rather than were given (a code comment or `data-assumed` attribute, or a visible placeholder). End the handover with **Client must supply**: the list of those items.

## Verification

1. Screenshot at 1440 and 390 wide; scroll the whole page.
2. Look for clipped or orphaned headlines, two competing focal points in one viewport, and overflow.
3. Render once with scripts off and once with reduced motion.
4. Record results in the gate table (`gate.md`), which also sets the fix rounds.
