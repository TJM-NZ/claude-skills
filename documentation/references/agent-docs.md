# Agent-Facing Docs (AGENTS.md, CLAUDE.md, llms.txt)

Coding agents read project files at the start of a session. A good agent file tells them what they cannot work out from the code: how to build, test and run, the conventions that aren't obvious, and the traps. The sources for these formats are mostly vendor documentation and community write-ups, not formal standards; check the tool's own current documentation before relying on the specifics below (marked "verify").

## The files

| File | Purpose | Notes (verify) |
|------|---------|----------------|
| `AGENTS.md` | Vendor-neutral "README for agents" read by several coding tools | An open convention, not a ratified standard |
| `CLAUDE.md` | Claude Code's project memory file | Claude Code is reported to read `CLAUDE.md` rather than `AGENTS.md`; a common approach is a `CLAUDE.md` that imports `AGENTS.md` with the `@` import syntax so there is one source |
| Other tool-specific files | Rules files for specific editors or agents | Keep them thin pointers to the shared file |
| `llms.txt` | A proposed convention: a Markdown index at a site root pointing language models to the key docs | A community proposal; support varies, and it is for published documentation sites rather than repos |

If the project already has one of these, extend it rather than adding a parallel file. A separate skill, `clean-claude-md`, exists for pruning an existing CLAUDE.md; hand that task there.

## What belongs

- **Commands the agent can't guess:** install, build, run, test (including how to run a single test), lint, typecheck, format, migrate, with the exact invocation and the package manager in use.
- **Repository map:** where things live, one line per top-level area; which directories are generated or vendored and must not be edited.
- **Conventions that differ from defaults:** naming, error handling, module boundaries, testing style, commit and PR rules.
- **Constraints and traps:** things that look wrong but are intentional; services that must not be touched; destructive operations to avoid; environments and what is safe to run.
- **Definition of done:** what must pass before finishing (tests, lint, types).
- **Pointers, not copies:** link to the README, architecture and reference docs rather than pasting them.

## What does not

- Anything the agent can infer by reading the code or manifests (language, framework, folder names that are self-evident).
- Long prose explanations, style essays, aspirational guidance, or a full README copy.
- Secrets, credentials, personal data or machine-specific paths (`security-audit`).
- Rules the tooling already enforces (linters, formatters, CI); say how to run them instead.
- Temporary notes ("currently working on...") that go stale.

## Size and structure

Shorter is better: bloated files dilute the instructions that matter. One commonly cited guideline is to keep each file to a couple of hundred lines at most (verify against the tool's current guidance, and treat any quoted study results as unverified). Use headings and short bullets or tables; put the most-used commands first; split large instructions into scoped files that load only for the relevant directory where the tool supports it.

## Accuracy is the whole value

A wrong command in an agent file produces confident wrong behaviour. Verify:
- Every command exists in the manifest or Makefile; the documented single-test invocation matches the test runner.
- Paths and directory descriptions exist.
- Conventions stated match the code and lint config; flag contradictions with the README or with each other.
- Nothing documents an environment or tool the project no longer uses.
- Instructions don't conflict between nested files.

Running commands to prove them needs the user's approval, per command.

## Audit checks

- Is there an agent file, and is it the shared one other tools can reach?
- Does it hold only non-obvious, verifiable facts? Is it short?
- Does it duplicate the README? Which is canonical?
- Does it warn about destructive or environment-specific risks?
- Is there an owner and a trigger to update it (new tooling, changed commands)? See `maintenance.md`.

## Write mode

Read manifests, scripts, CI, lint and test config and existing docs. Draft the commands, map, conventions and traps the files **prove**. For unwritten conventions, ask the user ("what do reviewers repeatedly correct?") rather than inferring; mark unknowns `TODO(verify)`. Keep it short enough to read in a minute.

## `llms.txt` for published docs

If the project publishes a docs site and wants model-friendly access: an index file listing the key pages with one-line descriptions, plus clean Markdown versions of pages where feasible. Only worth doing when the docs themselves are in good shape; it does not fix poor documentation. Verify the proposal's current form at its source.

## Anti-patterns

- A giant agent file that restates the README
- Commands that no longer work
- Style preferences masquerading as constraints
- Separate agent files for each tool that drift apart
- Credentials or internal URLs in the file
