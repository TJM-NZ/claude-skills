# README and Onboarding

A README is the front door. It should let a reader decide in under a minute whether this is what they need and, if so, get started. It is an entry point, not the documentation: link to deeper docs rather than holding them.

## What a README must answer, by project type

| Project type | The reader must learn |
|--------------|-----------------------|
| Application / service | What it does and for whom; how to run it locally; required config; how to test; where deeper docs and deployment notes live |
| Library / package | What problem it solves; install; a minimal working example; where the API reference is; supported versions and platforms; stability/versioning policy |
| CLI tool | What it does; install; the 2-3 most common commands with output; where the full command reference is |
| Internal service | What it owns; who owns the team/on-call; how to run and deploy; dependencies and consumers; dashboards and runbooks (links) |
| Monorepo | What lives where (a map of packages/apps); how to bootstrap the whole thing; how to work on one package; shared tooling |
| Data / ML pipeline | Inputs and outputs; how to run; schedules; data sources and access; how to validate results |
| Template / starter | What you get; how to create from it; what to change first |

Not every README needs every section; an internal script can be five lines. Match size to the reader's task.

## Essential content

1. **Name and one-sentence purpose.** What it does for whom, in plain words. A reader should be able to tell it apart from similar projects.
2. **Status or audience** if relevant: experimental, maintained, internal only, deprecated (with the replacement).
3. **Get started.** The shortest path to a working result, copy-pasteable, with prerequisites (runtime versions, system dependencies, accounts, services) named **before** the steps. State the expected result so the reader knows it worked.
4. **Configuration.** Where config lives; every required environment variable or setting: name, meaning, where to get the value, required or optional, safe example value. A maintained `.env.example` (or config schema) beside the README satisfies this if the README points at it; check it matches what the code reads.
5. **Usage.** For libraries and CLIs, a real example that runs. For applications, the 3-5 core capabilities or workflows, not a feature list.
6. **Development.** How to run tests, lint and build; branch and PR expectations; link to `CONTRIBUTING` if long.
7. **Where to go next.** Links to reference, guides, architecture, runbooks, issue tracker, support or contact.
8. **License and ownership** (file link; a named owner or team for internal projects).

Optional and useful when true: architecture sketch for non-trivial systems (a paragraph and a diagram, or a link to one), troubleshooting for the three most common failures, supported platforms, security reporting (`SECURITY.md`).

## Accuracy checks (verify, don't skim)

- Do the prerequisites match the manifests, CI and base images (runtime versions, package manager)?
- Does every command exist (script names, Make targets, CLI flags)? Does the order work from a clean checkout? Steps the author does automatically (copying `.env`, starting a database, running migrations, seeding) are the usual omissions.
- Does the documented port, URL and default credential match the config? (Never document real credentials; use clearly fake placeholders and tell readers how to create real ones.)
- Is the environment-variable list complete and free of dead entries? Compare against code and `.env.example` (`method.md` §4).
- Do examples match current names and signatures? Do badges point at the right repo and workflow?
- Are links alive and anchors correct, particularly after file moves?
- Does the quick start still work on the platforms claimed (macOS/Linux/Windows)? Mark it Unverified if you can't run it.

If the user approves, running the quick start in a clean directory is the strongest check. Otherwise report the static results and say the run was not done.

## Quality problems worth reporting

- **No purpose statement,** or only a framework label ("A Next.js app") instead of what it does.
- **Instructions requiring hidden knowledge** ("set up your database") with no detail or link.
- **Machine-specific steps:** absolute paths, one OS's commands only, private registry or VPN requirements unstated.
- **Out-of-date content:** old names, removed features, instructions for tools the project no longer uses.
- **Too long:** reference, changelog, design rationale or tutorials living in the README. Move and link.
- **Vague promotional language** ("blazing fast", "powerful") with no specifics. Replace with a fact or delete it. (Judge by whether it tells the reader something; tone is otherwise a preference.)
- **Duplicated source of truth:** the same instructions in README, wiki and `docs/` that disagree. Choose one and link.
- **Secrets, internal hostnames, personal data or customer names** in the README or examples (`security-audit`).

## What does not belong

- Full changelog (use `CHANGELOG`), full API reference (use reference docs), licence text, long design discussions (use explanation docs or decision records), exhaustive feature lists (landing page), stale TODO lists (use the tracker).

## Write mode

Read the manifests, entry points, scripts, CI config, config schema and any existing docs before drafting. Draft only sections the sources support; mark inferred items `TODO(verify)`. Keep it short and link outward. For an existing README, edit in place and preserve useful content and the project's voice.

## Anti-patterns

- A README as a marketing page with no way to run the project
- Setup steps that only work on the author's machine
- Env vars discovered by reading source
- "See the wiki" where the wiki is unreachable or untouched for years
- A table of contents longer than the content
