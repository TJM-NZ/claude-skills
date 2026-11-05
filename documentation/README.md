# Documentation

Audit, write and maintain project documentation. Starts from who needs which answers (new contributor, operator, API consumer, user, coding agent), builds a **docs map** (what exists, for whom, what type, how current), then checks docs against the code for accuracy and finds what is missing, misplaced or stale. Write mode produces docs on approval and marks anything the code can't prove. Stack-agnostic.

## Modules

| Module | Covers |
|--------|--------|
| `method.md` | Readers, the docs map, doc types (Diataxis as a lens), verification techniques, evidence rules, write-mode procedure |
| `readme.md` | README purpose by project type, essential content, accuracy checks, what to leave out |
| `reference-and-api.md` | Reference docs, API and config documentation, errors, auth, limits, examples, deprecations |
| `code-comments.md` | Comments that earn their place, docstrings for public interfaces, TODO hygiene |
| `guides-and-ops.md` | Tutorials, how-tos, troubleshooting, runbooks, changelogs, migration guides, onboarding |
| `decisions-architecture.md` | Decision records (ADRs), architecture overviews, diagrams that stay true |
| `agent-docs.md` | AGENTS.md / CLAUDE.md / llms.txt style files for coding agents |
| `maintenance.md` | Docs-as-code, drift checks in CI, ownership, review triggers, deletion, findability |
| `frameworks.md` | Optional: where config is read per ecosystem, doc generators, monorepos, ML and infra projects |

## How it works

1. Picks the mode (Audit, Write, Maintain) and names the readers and their tasks.
2. Detects manifests, doc locations, generators and CI; builds the docs map, including docs that should exist but don't.
3. Compares docs to code: commands, paths, config keys, endpoints, links, examples. Static checks by default; running anything needs approval per command.
4. Reports findings with severity and confidence (Verified, Likely, Unverified), reader impact and a specific fix.
5. In write mode, shows an outline and draft first, writes on approval, and marks inferred facts `TODO(verify)`.

## Principles

- **Reader first.** Every doc has a named reader and task.
- **Accuracy over volume.** Wrong docs cost more than missing ones.
- **Never invent facts.** Only document what the code, config, tests or the user show.
- **One source of truth,** linked rather than copied.
- **Docs need owners and checks,** or they rot.

## Related

`api-design` | `technical-review` | `refactor` | `security-audit` | `copywrite` | `observability` | `clean-claude-md`
