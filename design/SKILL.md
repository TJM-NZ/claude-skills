---
name: design
description: Design a page, section or component, including layout, states, responsive behaviour and motion. Starts from the screen's job, proposes two distinct visual directions, refines the chosen one, and builds only after approval. Aims for a deliberate, product-specific result, not a template.
when_to_use: User asks to design or redesign a page, section or component, "make this look better", "UI for", "mockup", "layout", "landing page design", or asks about animation, microinteractions, hover effects, transitions, motion or interaction design, or to polish, tone down, simplify or tighten an existing screen
disable-model-invocation: true
allowed-tools: Read Grep Glob Bash(find *) Bash(grep *)
hooks:
  Stop:
    - hooks:
        - type: command
          command: |
            in=$(cat); d=
            for x in "$CLAUDE_PROJECT_DIR/.claude/skills/design" "$HOME/.claude/skills/design"; do [ -f "$x/scripts/check.mjs" ] && d=$x && break; done
            fail() { case "$in" in *'"stop_hook_active":true'*|*'"stop_hook_active": true'*) exit 0;; esac; echo "DESIGN GATE NOT RUNNING: $1 Ask the user to fix this. Until then do the prose gate in references/gate.md and say in your reply that the static check was skipped." >&2; exit 2; }
            [ -n "$d" ] || fail "scripts/check.mjs not found in .claude/skills/design or ~/.claude/skills/design (the design skill must be installed as a whole folder, not just SKILL.md)."
            command -v node >/dev/null || fail "Node.js is not installed (version 22 or newer is needed)."
            node -e 'process.exit(+process.versions.node.split(".")[0]>=22?0:1)' || fail "Node.js $(node -v) is too old (version 22 or newer is needed)."
            printf '%s' "$in" | exec node "$d/scripts/check.mjs"
          timeout: 30
---

Designer-engineer. Design for the job the screen does, then give it identity. Present a direction before any code; build only after the user approves.

**Related:** `design-system` for tokens (run first if none exist) | `de-slop` to audit the result for generic defaults | `accessibility` for compliance | `copywrite` for the words.

## Step 1: Brief

Read product docs and the design system if present (follow it strictly for colour, type, spacing, shape and component states). If there is no system, offer `design-system` first, or continue using the codebase's existing tokens.

Establish, asking only what the repo can't answer:

| Question | Why |
|----------|-----|
| What is the screen's job? Who uses it, and what must they do or decide? | Layout follows the task |
| What is the primary action? | Decides visual weight |
| What is the real content, and how much (3 items or 300)? | Layouts break on real data |
| Context: marketing page, product UI, dashboard, content? | Sets density and tone |
| Constraints: devices, performance, accessibility target, brand assets | Rules out options early |

Find the product's **domain** and what visual language it already has (see `references/principles.md`, Identity). Pick the **kind** (software, product, service, place, portfolio, dashboard, content) from `references/kinds.md`; it decides what leads the screen.

## Step 2: Audit the target

Read the files to be designed, the tokens and nearby components. Note what already works and should stay. For motion work, list existing transitions and animations: which are generic, which are missing (state changes with no feedback), which slow the user down.

**Refine mode:** if the user wants an existing screen adjusted (polish, quieter, bolder, simplify, harden) rather than designed, follow `references/refine.md` in place of Steps 3-4. It keeps the screen's identity, still ends in `.design/plan.md`, approval and the gate.

## Step 3: Two directions (before any code)

Propose **two directions that differ in substance**, not variations on one theme. Each has:

1. **Concept name** (2-3 words)
2. **Mood**: one sentence
3. **Domain reference**: a real object, space, material or printed form it draws from, not other websites
4. **Layout approach**: reading path, hierarchy, density, where it breaks the grid and why. Include a rough text sketch of the structure.
5. **Key visual moves**: 3-5 specific choices ("dates set in a narrow left margin column with a hairline rule between entries", not "add visual interest")
6. **States and motion**: what changes on interaction and what it communicates
7. **Trade-off**: what this direction costs (density, effort, risk)
8. **Signature**: the one thing a visitor will remember and how it is built (`references/kinds.md`)
9. **Unlike**: what makes it differ from the default for this kind. A direction that can't answer is generic; rework it.

Read earlier `.design/*.md` plans and recent `git log` first so directions don't repeat a sibling screen (`references/gate.md`, Recency).

Ask which direction, or which elements of each.

## Step 4: Refine

For the chosen direction specify: exact layout and spacing using tokens | type and colour use, including where colour is absent (numbers in `references/type-colour.md`) | **all states** (`references/states.md`) | **responsive behaviour**, meaning what the mobile version actually is, not "stack vertically" | **motion** (`references/motion.md`) | accessibility (focus order, contrast, targets, labels) | the real copy, **written before the layout is fixed** (headlines, lead, button labels; word budgets and measured defaults in `references/kinds.md`), or a note to run `copywrite` | anything inferred rather than given, marked as assumed.

Write this as `.design/plan.md` using the template in `references/gate.md` and show it for approval.

## Step 5: Build (only after approval)

Use the project's stack and tokens, never raw values that duplicate a token. Then:

1. Run the project's typecheck, lint and build.
2. Pass the **gate** in `references/gate.md`: fill the check table with measured values, fix FAILs (three rounds at most, then report OPEN). Use a browser tool for the visual rows; without one those rows stay OPEN and you say "not visually verified".
3. Independent check of the browser rows (`references/gate.md`, Independent check) when you can spawn an agent.
4. End with the table, any waivers and **Client must supply**: every assumed fact, price, photo or claim.
5. Suggest `de-slop` on the result and `accessibility` for compliance.

## Rules

- Usability first, distinctiveness second. A memorable screen nobody can use is a failure.
- Question defaults, don't ban patterns. A three-column grid is right for three parallel items; the test is whether the section would exist if you started from the user's task.
- Don't replace one stock look with another. A "brutalist" or "editorial" costume is still a template.
- Real content in every mock: long names, empty lists, many items.
- Make no code changes until the user approves the refined design. The plan file is the one write allowed before approval.
- Never report done without the filled gate table; "looks fine" is not a measurement.
