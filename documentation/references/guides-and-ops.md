# Guides, Troubleshooting, Runbooks, Changelogs

The docs that sit between a README and reference: they teach a task, help a person recover, or tell readers what changed.

## Tutorials (learning by doing)

For newcomers who don't yet know what to ask. A tutorial is a guided lesson that ends with something working.

- One path, no branching and no choices to understand; the reader follows and learns by doing.
- State what they will build and the prerequisites first; show the expected result after each step.
- Every step is tested, repeatable, and works from a clean state; remove the "it depends".
- Don't explain everything; link to explanation and reference for the curious.
- Check: can a newcomer finish without help? If you can't run it, mark it Unverified.

## How-to guides (achieving a goal)

For readers who know the basics and need a specific outcome: "rotate the database credentials", "add a new endpoint", "run a migration", "set up SSO for a tenant".

- Title says the goal. Steps are numbered and ordered; assume competence, skip the lecture.
- Each step is an action with a verifiable result. Warn before destructive or irreversible steps, and give the undo.
- Cover realistic variations only where they matter (platform differences); otherwise link.
- Check for the high-frequency tasks: does a how-to exist for each thing people ask in chat or support repeatedly? Ask the user for the top questions, or mine issue and PR templates and FAQ threads if available.

## Explanation (understanding)

Why the system is shaped as it is, concepts, trade-offs, history. No steps, no lookup tables. Architecture overviews and decision records live here (`decisions-architecture.md`). Keep it short, dated where it records a point in time, and link from the places confused readers land.

## Troubleshooting

The thing readers need most when something has already gone wrong.

- Organise by **symptom** (the error text or behaviour) rather than cause: "Error: `ECONNREFUSED` on startup", "Login loops after redirect".
- For each: likely causes in order of probability, how to confirm each, the fix, and when to escalate.
- Source the content from real incidents, support threads, and error messages in the code (grep for user-facing error strings to see which ones have no explanation).
- Link from the error messages themselves where practical.
- Check: are the top startup/config/auth errors covered? Do documented fixes still apply to the current version?

## Runbooks (operations)

For operators, often under stress, so accuracy and scannability matter most. One runbook per alert or recurring operational task.

Contents:
- **Trigger:** the alert or situation it applies to, and how to tell it apart from lookalikes.
- **Impact and severity:** what is affected and who needs to know.
- **Diagnosis:** first checks with exact commands or dashboard links, what normal looks like, what each result means.
- **Actions:** numbered steps with expected output, warnings on risky steps, rollback for each change. Mark steps that need elevated access and who can approve.
- **Verification:** how to confirm recovery.
- **Escalation:** who, how, when; links to other runbooks.
- **Follow-up:** what to record, and the link to the post-incident review.

Checks:
- Does every paging alert link to a runbook (`observability/metrics-alerting.md`)?
- Are commands current, copy-pasteable, and safe to run (no placeholders that become destructive when pasted)? Never run runbook commands against live systems during an audit.
- Do the dependencies, hostnames, dashboards and owners named exist? Is there an owner and a last-reviewed date?
- Has it been exercised (game day, drill, a real incident) since the system last changed?
- Where the system has restore or failover procedures, has the restore actually been tested? Untested recovery docs are Unverified.
- No secrets in runbooks; reference where credentials are obtained.

Standard operational docs for a service: deployment and rollback, configuration and secrets handling, dependencies and their failure behaviour (`resilience`), backup and restore, on-call ownership, capacity notes.

## Changelogs and release notes

For consumers deciding whether and how to upgrade.

- Reverse chronological, one entry per release with a date and version; group entries (added, changed, deprecated, removed, fixed, security). The "Keep a Changelog" format and Semantic Versioning are widely used conventions; adopt them if the project has none, and verify current guidance at their sites.
- Write for the consumer: what changed for them and what to do, not commit messages. Flag **breaking changes** prominently with migration steps.
- Generated changelogs from commits only work when commit discipline holds; check the output reads sensibly.
- Check: does every breaking change in the diff history have an entry? Compare tags to changelog entries.

## Migration and upgrade guides

For each breaking change or major version: who is affected, what changed, before/after examples, the steps in order, how to verify, how to roll back, and timing (deprecation dates, `api-design/evolution.md`). Provide codemods or scripts if they exist and say how they were tested.

## Onboarding documentation

A new person's first week: access requests, local setup (links to the README), repo and architecture map, how work flows (branching, review, deploy), who to ask, a first safe task. Check it by asking: could someone do their first change without a person walking them through it? Gaps here are tribal knowledge; list the questions newcomers ask.

## Anti-patterns

- Tutorials that stop to explain, or how-tos that open with a history lesson
- Troubleshooting organised by internal component, not by the symptom the reader sees
- Runbooks with placeholders, stale hostnames, or steps no one has run since the migration
- Changelog entries that say "various fixes" or omit breaking changes
- Migration guides that appear after the release
- Onboarding docs that assume access nobody has yet
