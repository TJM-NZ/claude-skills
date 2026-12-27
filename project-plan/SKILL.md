---
name: project-plan
description: Plan and structure any project (software, business, physical, personal) as a tiered lifecycle - Frame, Shape, Plan, Deliver, Close - with a charter, success criteria, appetite, deliverables breakdown, RAID log, decision records, gates and retro. Modes: new, review, gate, close. Outputs to the Obsidian vault.
when_to_use: User says "plan a project", "new project", "structure this project", "project charter", "scope this", "is this project on track", "review my project", "close out / retro a project", "go/no-go", "RAID log", or /project-plan
allowed-tools: Read Grep Glob Write Edit Bash(ls *) Bash(find *) Bash(date *) Bash(mkdir *)
---

Co-created planning method for Teo + Claude. Domain-neutral core; software/business/physical packs add extras. Goal: the smallest structure that keeps a project honest, no more. Method rationale + sources: `references/method.md`.

## Modes

`new <name>` | `review [project|all]` | `gate [project]` | `close [project]`. No mode given → ask which, default `new`.

## Vault layout

Projects: `~/Obsidian-vault/Projects/<Name>/` | Business-level work: `~/Obsidian-vault/Businesses/<Name>/` (same artifacts, business's own Overview) | Index: `Maps/MOC - <area>.md` + `MOC - Projects` | Kanban: `Kanban.md` in project (Kanban plugin format, reuse `Projects/Templates/Kanban Template.md`)

Templates: this skill's `templates/` (new artifacts) + `~/Obsidian-vault/Projects/Templates/` (Kanban, Decisions, Spec, Fix - reuse, don't duplicate).

## Lifecycle

| Stage | Question answered | Artifacts | Gate out |
|---|---|---|---|
| 1 Frame | Is this worth thinking about? | `Overview` (charter-lite), `Problem & Success` | G1 Worth shaping? |
| 2 Shape | What's the shape of a solution, within what appetite? | `Plan` (approach, appetite, no-gos), `Decisions`, `RAID` | G2 Bet / commit? |
| 3 Plan | What are the deliverables, order, owners? | `Deliverables` (breakdown + milestones), `Kanban` | G3 Ready to start? |
| 4 Deliver | Are we on track? | Kanban, RAID reviews, `Decisions`, Specs/Fixes (software pack) | G4 Done by definition? |
| 5 Close | What did we learn, what's next? | `Retro`, status → Shipped/Archived, MOC update | - |

**Appetite, not estimate:** decide how much time/money the problem deserves *before* designing. If the solution doesn't fit, cut scope or kill - don't stretch the appetite silently.

## Tiers (chosen at Frame, revisitable at any gate)

| Tier | Size signal | Required | Gates |
|---|---|---|---|
| S | ≤ ~1 week, solo, reversible | Overview (incl. done-when + appetite), Kanban | Self-check line in Overview |
| M | weeks, some risk or money, maybe others involved | S + Problem & Success, Plan, RAID, Decisions, Deliverables | Checklist, go/no-go line per gate |
| L | months, significant money/people, hard to reverse | M + full charter (stakeholders, budget, constraints), milestones, retro | Written go/no-go with date + decider in Overview gate log |

Upgrade tier when a gate shows the project grew. Never downgrade silently.

## Packs (add at Frame by domain; ask if unclear)

| Pack | Adds |
|---|---|
| Software | Specs (`Spec Template - Simple` or `- Contract`), Fixes, test/acceptance criteria in Deliverables, repo link |
| Business | Customer/market assumption in RAID, budget + revenue/cost lines in Overview, owner-per-deliverable |
| Physical | Bill of materials / budget, lead times in Deliverables, safety + reversibility note in RAID |
| Personal | Why-it-matters line, time-box in appetite, no stakeholder section |

## Workflow: new

1. **Intake (ask once, batched):** name | one-line why | domain pack | rough size → propose tier and confirm | appetite (time + money) | who decides (default Teo).
2. **Check:** `ls Projects/ Businesses/` for a name clash or an existing home; if exists → offer `review` instead. Never overwrite.
3. **Scaffold** the tier's artifacts from templates, fill what intake answered, leave `<...>` only for things Teo must supply. Set Overview frontmatter (`tier`, `stage: Frame`, `status: Idea`, `area`, `priority`, `last_reviewed` = today).
4. **Drive Frame** now: draft Problem & Success with Teo (evidence, success criteria measurable, explicit out-of-scope). Stop at G1.
5. **Index:** add to the right MOC (`area` field), confirm with Teo before editing a MOC.
6. Report: tier, files created, what's open, next gate.

## Workflow: gate

Read Overview + current-stage artifacts → run the gate checklist (`references/gates.md`) for the tier → report pass/fail per item with evidence from the files, never from assumption → recommend **Go / Go with conditions / Pause / Kill**. Teo decides; record the outcome (S: one line; M/L: gate log row with date, decision, reason) and advance `stage`. Killing a project early is a success, not a failure - say so.

## Workflow: review

Scope: one project or all under `Projects/` + `Businesses/`. Read-only. For each: tier (stated or inferred), stage, artifacts present vs required, frontmatter gaps, stale `last_reviewed` (>30d Active), RAID unreviewed, Kanban stuck/blocked, decisions undocumented, gate not recorded. Output a table `project | tier | stage | missing | stale | verdict` plus top fixes, ranked. Change nothing; offer a pilot migration.

## Workflow: close

Confirm G4 passed (or record why closing early) → fill `Retro` (what worked, what didn't, surprises, estimate vs actual, follow-ups → new Kanban cards or new projects) → set `status` Shipped/Archived, `stage: Close` → move Overview link in MOC → ask before moving the folder to `Archive/`.

## Rules

- Evidence over opinion: a gate item passes only if a file shows it
- Append-only decisions: supersede, never edit or renumber
- One source of truth: status/stage/tier live in Overview frontmatter only
- Ask before editing MOCs, moving folders or touching existing projects; creating new project files is fine
- Dates absolute (`YYYY-MM-DD`)
- Prefer deleting a template section to leaving it empty
- Outward-facing parts (budget, stakeholders) need Teo's numbers - never invent them
