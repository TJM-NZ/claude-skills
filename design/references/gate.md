# Plan and Gate

The plan is written before building; the gate is passed before reporting done. Numbers come from `kinds.md` unless the design system sets its own.

## Plan file

Save at `.design/plan.md` (next to earlier ones as `.design/<screen>.md` if the project has several). Show it with the refined design; build only after approval. Keep it under 60 lines.

```
# <screen>
Kind: <kind> | Primary action: <label> -> <target>
Direction: <concept name> | Signature: <what is remembered> | <how built>
Unlike: <what differs from the default for this kind>
Tokens: <design system doc or "codebase tokens in <path>">
Files: <comma-separated files or folders that hold the markup, relative to the project root>
Overrides: <numbers from the defaults this project changes, with the reason, or "none">

## Copy
H1: ... | Lead: ... | Buttons: ... (2-4 words each)

## Sections (in order, one job each)
1. <name>: <job> | <layout> | <real content>
...

## Responsive
<what the phone version actually is>

## Assumed (client must supply)
- <fact, price, photo or claim inferred, not given>

## Waivers
- <check id>: <reason, a full sentence>
```

**Recency:** before choosing directions, read earlier `.design/*.md` files and recent `git log` for the project. Don't repeat a concept, signature or section structure already used on a sibling screen unless the user asks for consistency.

## Gate

Before reporting done, measure each row and fill the table in the reply. Measured means a value read from the code, a grep result or a browser reading, never "looks fine". No measurement possible: write `not measured` (counts as OPEN).

| Check | Applies | Rule | How to measure |
|-------|---------|------|----------------|
| Plan match | all | built sections equal the plan's, in order | list built sections against the plan |
| Headlines | marketing | 2-7 words; over 11 is a FAIL | read h1/h2 text |
| Word budget | marketing | hero 32, lead 18, card 18, section 40, page 650 (software 800) | count words per block |
| Slop words | all | 0 hits | `grep -rniE` with the pattern in `de-slop/references/tells-copy.md` |
| Token use | all | no raw colour, size or radius that duplicates a token | grep the changed files |
| Contrast | all | body 7:1 target, 4.5:1 minimum, both themes; WARN below 16px body text | `measure.js` `contrast` |
| Type and colour | all | body 16px or more, prose 45-75 characters, headings balanced, no grey text on colour, controls and focus ring 3:1 | computed styles, grep the changed styles, `type-colour.md` |
| Tap targets | all | 44px or more; under 32px is a FAIL | `measure.js` `targets` |
| Overflow | all | none at 1440 or 390; no clipped headline | `measure.js` `overflow` plus screenshot |
| Heading lines | all | h1 at most 2 lines at every width; h2 at most 2 at 1440, 3 at 390 | `measure.js` `headings` |
| Section spacing | marketing | padding top and bottom 104px or more on quiet sections at 1440 (64 at 390); under 72 (56 at 390) is a FAIL | `measure.js` `sections` |
| Hero | marketing | headline of 5+ words under 80px; at least 36px at 1440; at most 2 actions | `measure.js` `hero` |
| Pictures | marketing | no repeats; files within weight caps; sharp at the size shown; source marked; place and product pages show the subject in the first screen at 45% or more (FAIL below) | `measure.js` `pictures`, `media.md` |
| Mockups | all | phone screen 70 words at most, window 150; no glow or satellites | count words in the mockup, `media.md` |
| Buttons and copy | all | verb plus object, none of the banned labels, no `#` links, no exclamation marks | `check.mjs` (`button-label`, `exclamation`, `dead-link`) |
| Section forms | marketing | from 7 sections, 4 distinct forms and at most 2 adjacent splits | the plan's section lines, `kinds.md` |
| States | all | empty, loading, error, long content present | `states.md` list |
| Without script / reduced motion | all | final state renders | reload with scripts off; emulate reduced motion |
| Assumed content | all | every inferred item is marked and listed | compare code to the plan's Assumed list |

Result per row: PASS | WARN | FAIL | OPEN (not measured) | N/A (row doesn't apply to this kind).

**Applies:** `marketing` rows are for pages that sell or introduce something (software, product, service, place, portfolio and similar). Dashboards, tools and content screens mark them N/A. Mockup, picture and measurement rows apply wherever the thing exists.

**Numbers are defaults, not law.** The project's design system, brand rules or stated constraints override them. Record each override in the plan (`Overrides:`) with its reason, and measure against the override. `check.mjs` thresholds are fixed, so an override it would flag needs a waiver.

Browser rows: with a browser tool, load the page at 1440 wide and at 390 wide, paste the contents of `scripts/measure.js` into the page's JS evaluation and read the JSON it returns (it judges nothing; apply the rules above). Image backgrounds are skipped for contrast, so check those by eye. Headless Chrome won't go below 500 wide; use the browser tool's real resize for 390.

## Independent check

The builder grades its own work, so the browser rows get a second reader. With an agent tool, once the table is filled, start a fresh agent and give it only: the plan file, the built file paths, the page URL or how to run it, the rules in the table above for the rows Contrast, Type and colour, Tap targets, Overflow, Heading lines, Hero, Pictures and States, and the `scripts/measure.js` instructions. Do not pass your table or your conclusions; it measures and looks for itself and returns one line per row (PASS, WARN, FAIL with the value read).

Compare. Where its result is worse than yours, the row is FAIL until re-measured and the difference explained. Where it can't measure (no browser), the row stays as you had it and the reply says "not independently checked". No agent tool: say "self-checked".

## Rounds

1. FAIL rows: fix, then re-measure only the affected rows. Three rounds at most.
2. After round three, report remaining FAILs as **OPEN**; don't keep looping.
3. A FAIL may be waived only by a written reason of at least a sentence in the reply and the plan. Contrast under 4.5:1, tap target under 32px, and keyboard or focus failures can't be waived.
4. More than five waivers means the plan is wrong; go back to Step 4.

End the reply with the table, the waivers, then **Client must supply**.

## Automatic check

`scripts/check.mjs` runs as a Stop hook (declared in `SKILL.md`) and checks the static rows without a browser: plan fields, slop words, placeholder data, stock copy, banned button labels, exclamation marks, `#` links, em dashes (budget 2), headline length and section count against the plan, plus style tells (WARN only) in stylesheets and markup: `gradient-text`, `transition-all`, `bounce`, `side-stripe`, `hard-shadow`, `tight-tracking`, `marquee`, `justified`. `Files:` may list `.php` templates, `.css` and `.scss` as well as markup; stylesheets get only the style tells. It reads `.design/plan.md`, is silent when none exists, and blocks finishing for three rounds before letting go. Check ids for waivers: `slop`, `placeholder`, `stock-copy`, `em-dash`, `button-label`, `exclamation`, `dead-link`, `headline`, `plan-match`. `plan-fields` can't be waived. Node 22+ only, no dependencies. The hook finds the script at `.claude/skills/design/` in the project or `~/.claude/skills/design/`, because `${CLAUDE_SKILL_DIR}` doesn't expand in hook commands (tested on Claude Code 2.1.312); if it isn't there, or Node is missing or older than 22, the hook blocks once with `DESIGN GATE NOT RUNNING: ...` so the agent tells the user what to install, then lets go (it never loops). Until fixed, run the prose gate and say the static check was skipped. The browser rows (contrast, tap targets, overflow, heading lines, spacing, pictures, states, no-script render) use `measure.js` and the model's own checks.
