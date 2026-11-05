# Keeping Documentation True

Most documentation fails by going stale, not by being badly written. Maintenance means attaching docs to the things that change them, making wrongness detectable, and deleting what no one will keep true.

## Docs as code

Treat docs like source:
- **In the repo,** next to the code they describe, changed in the same pull request.
- **Reviewed** like code; the PR template asks "does this change need a docs update?" and CODEOWNERS routes doc paths to owners.
- **Built and published** by CI from the same revision (static site generator, rendered Markdown, hosted reference). Broken builds fail the pipeline.
- **Versioned** with the software when behaviour differs between versions; old versions' docs stay reachable.

Hosted wikis and external tools are not wrong, but they are invisible to code review and drift faster. If the project uses one, list each page as Unverified in the docs map and recommend which content should move into the repo (setup, config, runbooks, decisions).

## Make drift detectable

Prefer checks that fail when docs go wrong. Name the category and check what the project already uses before recommending a tool.

| Risk | Check |
|------|-------|
| Broken links and anchors | Link checker over the built site or Markdown |
| Broken or outdated examples | Run code samples as tests where the language supports it (doc tests, notebook execution, snippets extracted from tested files) |
| Quick start no longer works | CI job that follows the setup steps in a clean environment |
| Config docs differ from code | Generate the config table from a typed schema, or test that the documented keys match the schema |
| API docs differ from routes | Generate the spec from code, or contract-test the server against the spec; lint and diff the spec in CI (`api-design/evolution.md`) |
| Reference differs from public API | Generate from source comments and types; fail the build on undocumented public symbols if that is the policy |
| Style and structure | Markdown and prose linters with a small agreed rule set |
| Spelling and terminology | Spell-checker with a project dictionary |
| Diagrams stale | Diagrams as code, rendered in the build |
| Stale pages | A report of docs not touched since their code changed |

Keep the checks quick and the failure messages actionable, or people will disable them.

## Ownership and review triggers

- Every doc has an owner: a person, a team, or CODEOWNERS. Orphans are candidates for deletion.
- Put a **last reviewed** date and owner in pages where accuracy matters (runbooks, security, onboarding) and review them on a schedule.
- Define triggers that require a docs update: new or changed config keys, endpoints, CLI flags, error types, infrastructure, dependencies' major versions, onboarding steps, and incident follow-ups (every incident should improve a runbook or troubleshooting page).
- Release checklist includes changelog, migration notes and deprecation notices.
- Track documentation requests (support questions repeated, newcomer confusion) as issues and close them with a doc, not just an answer in chat.

## Reducing what needs maintaining

- **One source of truth:** link instead of copying. Search for the same instructions in more than one file.
- **Generate** what is mechanically derivable: reference from code, config tables from schemas, CLI help into docs, dependency lists.
- **Delete** docs nobody reads, owns or can verify. State the deletion in the changelog or redirect the URL. A shorter set of true docs beats a larger set of probably true ones.
- **Archive** historical docs clearly labelled as such (dated, with "superseded by"), outside the main navigation.
- **Avoid time-relative language** ("recently", "now") and unqualified version claims; use dates or versions.
- **Prefer stable references:** link to symbols and files via permalinks or generated anchors rather than line numbers.

## Findability

Docs nobody finds are as good as missing:
- A navigation or index that mirrors reader tasks; the README links to everything important.
- Search works on the published site; titles use the words readers use (error messages, commands).
- Consistent file naming; no duplicate topics; redirects after moves.
- Error messages and CLI `--help` link to the relevant doc.
- Accessibility of published docs: headings in order, text alternatives for images and diagrams, sufficient contrast, link text that makes sense out of context (`accessibility`).

## Measuring

Without invented targets: look at what readers actually do. Support questions that docs should have answered, newcomer time-to-first-change, search queries with no result, pages with the most abandonment (if analytics exist), CI doc-check failure rates, age of last review on critical pages. Pick one or two signals the team will really watch.

## Audit checks

- Are docs in the repo and in the PR flow? Is there a CODEOWNERS entry or other owner?
- What fails if a doc becomes wrong? If nothing, say so.
- Which docs have drifted from the code (per the docs map)?
- Is there a docs build in CI, and does it check links and examples?
- Are there duplicated sources of truth, or orphan pages?
- Is there a deprecation and deletion habit?

## Anti-patterns

- A one-time documentation sprint with no process behind it
- Docs in a separate system updated "when someone remembers"
- CI checks so noisy they are ignored or turned off
- A docs site that looks complete because pages exist, not because they're correct
- Keeping every historical page in the main navigation
