---
type: project
tier: S
stage: Frame
status: Idea
pack: 
area: 
priority: Medium
owner: Teo
appetite: 
last_reviewed: 
---

# <Project Name>

_One or two sentences: what this is and why it exists._

**Stage:** `= this.stage` · **Tier:** `= this.tier` · **Status:** `= this.status` · **Appetite:** `= this.appetite` · **Reviewed:** `= this.last_reviewed`

**Done when:** <one measurable line>

## Start here
- [[Problem & Success]] _(M/L)_
- [[Plan]] — approach, appetite, no-gos _(M/L)_
- [[Deliverables]] — breakdown + milestones _(M/L)_
- [[RAID]] — risks, assumptions, issues, dependencies _(M/L)_
- [[Decisions]] — ADRs
- [[Kanban]] — live tasks
- [[Retro]] — at close _(L; M optional)_
- `Specs/`, `Fixes/` — software pack

_Delete lines for artifacts this tier doesn't use._

## Charter _(L only; M: Constraints line is enough)_
**Sponsor/decider:** | **Stakeholders:** | **Budget:** | **Constraints:** | **Success owner:**

## Gate log
| Gate | Date | Decision (Go / Conditions / Pause / Kill) | Decider | Reason |
|---|---|---|---|---|

_S tier: one line per gate is fine._

## Notes
<External links, related MOCs, one-off context.>

## Frontmatter reference
| Field | Values |
|---|---|
| `tier` | `S` \| `M` \| `L` |
| `stage` | `Frame` \| `Shape` \| `Plan` \| `Deliver` \| `Close` |
| `status` | `Idea` \| `Active` \| `Paused` \| `Shipped` \| `Archived` \| `Killed` |
| `pack` | `software` \| `business` \| `physical` \| `personal` (comma-separate for several) |
| `area` | matches the domain MOC |
| `appetite` | e.g. `2 weeks / $200` |
| `last_reviewed` | `YYYY-MM-DD`; confirm status/stage are still true |
