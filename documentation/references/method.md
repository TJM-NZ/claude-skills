# Method: Readers, the Docs Map and Verification

## 1. Readers and their tasks

Start with who, not what. For each reader group list the tasks that matter and what a failure costs.

| Reader | Typical tasks | Failure looks like |
|--------|---------------|--------------------|
| New contributor | Run it, change something, run tests, open a PR | Days lost on setup; wrong conventions in first PR |
| Maintainer / future you | Understand why it is this way; change it safely | Repeated debates; fragile changes; lost context |
| Operator / on-call | Deploy, configure, monitor, recover | Slow or wrong incident response |
| API/library consumer | Integrate, handle errors, upgrade | Support tickets; abandoned integrations; breakage on upgrade |
| End user | Accomplish goals in the product | Support load; churn |
| Security/compliance reviewer | Understand data flows, access, retention | Delayed audits; undocumented risk |
| Coding agent | Build, test, follow conventions | Wrong commands; invented conventions (`agent-docs.md`) |

Ask the user only what the repo can't answer: who are the readers, and what is the most common question they ask. If a project has one reader group (a solo internal tool), say so and keep the docs small.

## 2. The docs map

Create the map before judging anything. Columns: doc, audience, type, owner, last changed, drift.

- **Find docs:** README and Markdown files, `docs/`, generated reference output, inline docs, OpenAPI/AsyncAPI/GraphQL schemas, `CHANGELOG`, `CONTRIBUTING`, `SECURITY`, `LICENSE`, `.env.example`, decision records, runbooks, issue/PR templates, agent files. Hosted wikis or tools you can't see go under "Unverified".
- **Last changed:** `git log -1 --format=%cs -- <file>`. **Drift:** compare with the last change to the code it describes (`git log` on the relevant paths). A doc untouched for a year describing code changed last month is a lead, not yet a finding; read both.
- **Owner:** a named person or team, `CODEOWNERS` entry, or "none".
- **Missing docs:** from the readers table, which tasks have no doc? Typical gaps by project type are in `readme.md` and `guides-and-ops.md`.

## 3. Doc types: Diataxis as a lens

Diataxis (diataxis.fr; adopted by several large projects) sorts documentation by what the reader needs:

| Type | Reader need | Form |
|------|-------------|------|
| Tutorial | Learn by doing, guided, safe | A lesson that ends with a working result |
| How-to guide | Achieve a specific goal, already competent | Steps for a task |
| Reference | Look up facts | Complete, accurate, consistent, structured like the thing it describes |
| Explanation | Understand why | Discussion, context, design reasoning |

Use it as a diagnostic, not a mandate: you don't need four sections. The common defects it exposes:

- **Mixed types:** a how-to stuffed with background explanation; a tutorial that stops to list every option; a reference with opinions. Split or link.
- **Missing type:** reference everywhere and no way in (no tutorial or quick start), or tutorials with no reference.
- **Wrong place:** setup steps buried in an architecture doc; rationale hidden in code comments no one reads.

Classify each doc in the map and flag mismatches between type and the reader's need. Decision records, runbooks and changelogs are additional types (see their modules).

## 4. Verification techniques

Compare docs to the code, not to your expectation. Order from cheapest to most intrusive.

**Static (default)**
- **Commands:** every command in setup docs corresponds to a real script, target or CLI (`package.json` scripts, `Makefile`, `pyproject` entry points, `Taskfile`). Flags exist. Version requirements match manifests and CI (`engines`, `python_requires`, `.tool-versions`, Docker base images).
- **Paths and names:** files, directories, modules, endpoints and config keys mentioned in docs exist (`Glob`, `Grep`).
- **Config and environment variables:** collect what the code actually reads (search for the platform's environment access, config loaders and schema files; each language differs, see `frameworks.md`) and compare to what is documented and what `.env.example` contains. Report undocumented, documented-but-unused and example-file drift. Never copy real values from `.env` files into docs; read examples and code only.
- **Links:** relative links resolve to existing files and anchors; external links are listed for the user to check (don't fetch unknown URLs unprompted).
- **Examples:** snippets reference real function names, signatures and package names. Compare to current signatures and exports.
- **Generated docs:** when reference is generated (OpenAPI, typedoc, Sphinx), check the generation step exists in the build and that the committed output, if any, is current.
- **Tests and CI as ground truth:** the CI config shows how the project is really built and tested; docs should match it.

**Executed (needs consent)**
- Running an install, build, test or example command to prove a doc is right changes the machine and may touch services. Ask per command, say what it will do, and run in a clean checkout or temp directory when possible. Never run commands that deploy, migrate real databases, send messages or need production credentials. If not approved, mark the claim Unverified.

## 5. Evidence rules

- A finding names the doc location **and** the code location it disagrees with.
- State the reader impact in one line ("a new hire following step 3 gets `command not found`").
- Distinguish "wrong" (contradicts code) from "missing" (no doc) from "unverifiable" (cannot be checked from the repo).
- Don't judge prose style beyond clarity problems that block the task. Preferences (badge counts, heading wording, emoji use) are Low at most and say they are preferences.
- Check a rule against the project's own conventions first. A project that documents in a wiki isn't wrong for having a short README.

## 6. Write-mode procedure

1. Confirm the reader and the task each document serves.
2. Read the source of truth: manifests, entry points, config, tests, CI, existing docs. Note facts with file references.
3. Outline: sections, order, what is intentionally left out, what will link elsewhere.
4. Draft. Facts that the code proves are written plainly; anything inferred carries `TODO(verify): ...` and goes to the open-questions list. Examples use values that work and are obviously fake for secrets.
5. Show the outline and draft; on approval write the files with the Write tool, then report what was written, what was left out and the open questions.
6. Offer maintenance steps (`maintenance.md`) so the docs stay true.

## 7. Hand-offs

- Contract design problems found while documenting an API → `api-design`.
- Comments that cover for unreadable code → `refactor`; misleading comments in a change under review → `technical-review`.
- Exposed secrets or internal details in docs → `security-audit`.
- User-facing marketing or product copy → `copywrite`.
