---
name: lean-audit
description: >
  Find where a project can shrink: dependencies replaceable by native/stdlib
  features, dead code, duplicates, repeated snippets that one shared mechanism
  replaces, reinvented platform features, over-abstraction. Every finding is
  counted in net lines saved (plus size, build and complexity where measurable),
  grouped by impact tier and ranked. Scope is chosen up front: named areas,
  hotspots (default) or the full codebase. Writes LEAN-AUDIT.md and publishes an
  artifact page. Changes no code unless told to. Use for "lean audit", "how much
  code can we cut", "find bloat", "what can I delete", "run lean over this
  project", /lean-audit. For multi-step restructuring or naming/boundary
  changes, use refactor.
argument-hint: "[path|area ...] [--full|--hotspots] [--fix N,M]"
---

Goal: a ranked list of ways to remove code, each with a counted saving. Savings only. Neighbouring skills own their own jobs: security-audit (vulnerabilities), technical-review (is this change safe to merge), dep-audit (CVEs, licences, outdated), refactor (plans behaviour-preserving restructuring, no counted savings). This skill's job is the quantified, ranked "what can we delete or replace" list. A bug or security issue met while reading goes in one line under "Also noticed" (max 3), never as a finding.

## Phase 0: Scope (choose before reading)

Detect stack(s) from manifests (package.json, pyproject/requirements, Cargo.toml, go.mod, compose files) and read the nearest `CLAUDE.md`: documented conventions and house components are the baseline, a documented decision is not a finding. Existing `LEAN-AUDIT.md`: read it, this run diffs against it.

List the source sections (top-level dirs or packages) with file count and line count, then pick the mode:

| Mode | Reads in full | Everything else |
|------|---------------|-----------------|
| **areas** (user names paths or sections) | every source file in those areas | not touched |
| **hotspots** (default when nothing is named; recommend it) | top 10 files by churn x size, the 5 largest files, all manifests and entry points | grep only |
| **full** (`--full`) | every source file, largest first, section by section | n/a |

Interactive session and no scope given: show the section table and ask once (areas / hotspots / full). Non-interactive: print the section table in one compact block (it feeds the coverage line), then run hotspots.

Hotspots: churn = commit count per file over the last 6 months, limited to the audited path: `git log --since="6 months ago" --name-only --format= -- <path> | sort | uniq -c | sort -rn | head -20`, crossed with `wc -l`. Read the top 10 by churn x size, then add the 5 largest files; a file in both lists counts once (so fewer than 15 files is normal). No git history: say so, use size and centrality (most imported).

Coverage is stated in the report: `Read in full: X of Y files (Z% of source lines). Grep only: the rest.` Y and Z use the same denominator as the baseline (git-tracked source files; tests, config and docs excluded). A top-5 largest file may only be left unread if the user chose areas that exclude it.

## Phase 1: Measure the baseline

- **Source lines:** git-tracked source files only (code, templates, styles). Excluded and named in the report: lockfiles, generated and vendored code, config/YAML/Dockerfiles, docs. Test lines are reported on a separate line, not in the baseline.
- **Dependencies:** direct deps per manifest.
- **Weight** (only what exists; say what was skipped): installed size (`du -sh node_modules` / site-packages / vendor), lockfile package count, docker image size and layers, last build output size. Never run a build unless the user agrees; use an existing `dist/`/`.next/`.
- **Complexity:** tool if installed or in the project (`radon cc -s -a`, ESLint `complexity`, `lizard`). Else proxy, per language present: functions over 50 lines, max nesting depth, branch count in the worst 5 functions (name them with line counts). Front end with no tool: components over 150 lines and the 5 with the most `useState`/`useEffect` calls.
- Commit SHA and date.

Tag every number `measured` (from a command) or `estimated` (reasoned). Never present an estimate as measured.

## Phase 2: Hunt (category by category, inside the chosen scope)

| # | Category | How to find it |
|---|----------|----------------|
| 1 | **Dependency replaceable by platform/stdlib** | For each direct dep, grep its import sites. Few call sites + native equivalent = candidate (date picker lib → `<input type="date">`, moment/dayjs → `Intl`/`Date`, lodash → built-ins, axios → `fetch`, uuid → `crypto.randomUUID`, requests → urllib where trivial) |
| 2 | **Hand-written widget or util the platform or house code has** | Custom modal, tooltip, dropdown, date/number formatting, deep clone, URL parsing, retry, rate limit, CSV, email regex: `dialog`, `details`, `popover`, `URLSearchParams`, `structuredClone`, house components |
| 3 | **Unused dependency** | Declared, no import found. Before calling it unused check indirect use: code mounted or shared into the container (compose volumes, `sys.path`/`PYTHONPATH`/`NODE_PATH` edits), plugin entry points, dynamic imports, scripts, CLI use in Dockerfiles/cron |
| 4 | **Dead code** | Unused exports/functions/files, unreachable branches, flags always on/off, commented-out blocks, stale scripts. Grep whole tree incl. tests, config, string/dynamic refs. Endpoints named in `CLAUDE.md`/compose/cron but with no caller in the repo may have an external caller: list as `check`, never as confirmed |
| 5 | **Repeated snippet → one shared mechanism** | The same inline shape at 3+ sites: identical `except` blocks, same cast/null-guard expression, same fetch+loading boilerplate, same validation. Grep the signature, count the sites. `net = sites x lines removed - lines of the shared mechanism - changed call lines`. Check the sites really behave the same: differences between them go in Parity |
| 6 | **Duplicate helpers and near-copy files** | Two helpers doing one job, near-copy components/modules that change together. Keep one, name its path |
| 7 | **Over-abstraction** | Interface with one implementation, factory with one product, pass-through wrapper or re-export, base class with one subclass |
| 8 | **Speculative options/config** | Options, env vars, params nobody sets or passes a non-default value for |
| 9 | **Committed boilerplate** | Vendored/generated code that can be regenerated or installed, copied snippets of a library already installed |

Never propose removing: validation at trust boundaries, error handling that prevents data loss, security checks, accessibility, hardware calibration, anything the user asked for. A replacement keeps these.

## Phase 3: Verify each candidate

- **Evidence:** grep results proving "unused", or the list of every site of the repeated thing
- **Snippet:** the actual replacement code. Dead code: "delete" is the snippet
- **Parity:** what the replacement loses or changes (formatting, locale, browser support, edge cases, per-site differences). Check supported targets
- **Cost check:** wrong abstraction (code that looks alike but changes for different reasons: keep the duplicate), a new call/await on a hot path, merged lazy chunks or a barrel defeating tree-shaking, lost type narrowing, changed public surface (exported API, URL, event, schema). Any of these fails the finding: drop it or mark `check`
- Not sure it is a drop-in: list it, mark `check: <what to verify>`. Anything that changes serialisation or output shape (number/date formatting, null vs 0, key order, error bodies, log lines, headers) is never drop-in: `check` or `behaviour change`. So is a shared mechanism that reaches wider than the sites it replaces (middleware, decorator, base class, global handler): name every route/caller it newly covers and mark `check`
- A finding that is only partly `check` is split into a drop-in finding and a `check` finding, each counted on its own
- A finding that changes output shape is estimated on its behaviour-preserving form from the start (one converter or argument per field that behaves differently today). The shorter form that would change output is mentioned in the finding, but only the preserving form is counted; the unsafe saving goes in "If checks pass". An estimate built on the unsafe form overstated one real finding by 29%
- A `shortcut:` comment naming its limit is a decision, skip it

## Phase 4: Count

From real line ranges, never guesses:
- `removed` = exact lines deleted, incl. now-useless imports, tests and CSS for it
- `added` = lines of the replacement + changed call sites
- Whitespace-only changes (re-indenting a body after removing a `try:`/wrapper) and blank lines do not count: count as `git diff -w --ignore-blank-lines` would. For a planned change, count lines with real content
- The estimate includes the imports, logger setups and helpers the change leaves unused (they are deleted in apply mode, so they must be counted here)
- `net = removed - added`; drop findings with net ≤ 0 unless they remove a dependency
- `deps` = direct dependencies removed (transitive count from the lockfile if shown)
- Secondary savings, each tagged measured/estimated, only when the finding changes them: **install/bundle MB**, **build/CI time** (always `estimated` before applying), **complexity** before → after, **surface** (files, exports, options, config keys removed)
- **Bundling:** one finding per cause. Small deletions of the same kind in the same module may share a finding (tier by the bundled net); different kinds stay separate
- Findings marked `check` that depend on an external caller or unverified parity are counted in a separate subtotal: `Confirmed -X lines | If checks pass -Y more`

## Phase 5: Tier and rank

| Tier | Rule |
|------|------|
| **High** | net ≥ 100 lines, OR removes a dependency, OR deletes a whole module/feature file, OR halves the complexity of a worst-5 function |
| **Medium** | net 20-99 lines, OR merges duplicated modules, OR cuts install/bundle size by ≥ 1 MB |
| **Low** | net < 20 lines |

Rank by net lines inside each tier. Number findings 1..N across tiers ("fix 1 and 4"). Max 25; say how many smaller ones were left out. A finding that is really a restructuring still ranks here by its net lines, with `next step: plan with refactor`.

## Phase 6: Output

Write `LEAN-AUDIT.md` in the audited root, then publish the same content as an Artifact page (load `artifact-design` first; headline = total net lines saved and % of baseline; one ranked table, details below; private, give the user the link).

1. **Header:** project, commit, date, mode, coverage line, baseline (`N source lines (+T test lines), D direct deps, install size, bundle/image size, complexity`, each tagged)
2. **Summary table:** `# | Finding | Tier | -removed +added = net | deps | MB | build | complexity | Parity`, then `Total: Confirmed -X lines (Y% of baseline), -Z deps, -M MB, ~-T s build (estimated) | If checks pass: -W more lines`. `-` where a metric does not apply
3. **Findings**, High, then Medium, then Low:

N. **Title** (`path:Lstart-end`, + N more sites) | Tier | `-312 +14 = -298 lines` | `-1 dep`
   - **Issue:** what exists and why it is more than needed
   - **Replace with:** the snippet or the one-line instruction
   - **Impact:** what improves, with the secondary numbers, e.g. `-1.2 MB bundle (estimated) | build ~-4 s (estimated) | complexity 18 → 3 (measured)`
   - **Parity:** `drop-in` | `check: <what to verify>` | `behaviour change: <what differs>` | `verified: <how>` (only after apply mode ran a check, e.g. a characterization test and its coverage)
   - **Evidence:** the grep / call sites

4. **Since last run** (if a previous report existed): resolved, new, savings realised
5. **Also noticed:** max 3 one-liners, or omit
6. **Not checked:** what was outside the chosen scope or could not be measured

Nothing found: `Already lean. No finding above 0 net lines.` + one line on what was read.

## Apply mode (`--fix N,M`)

Implement only the named findings, one at a time, and keep the finding numbers stable (a resolved finding keeps its number).

For each finding:
1. Make the change, including deleting what it leaves unused (imports, loggers, helpers, config keys). After a scripted or bulk rewrite, read the full `git diff -w` before going on.
2. Check: the project's tests, lint (find its config: `package.json` scripts, `pyproject.toml`, `Makefile`, CI file) and a syntax check of every changed file (`python3 -I -m py_compile`, `node --check`, `tsc --noEmit`). Build only if the user agreed (Phase 1 rule). On a failure stop and report instead of patching around it.
3. Count the **actual** as non-blank content lines, excluding `LEAN-AUDIT.md`: `git diff -w --ignore-blank-lines --numstat` for modified files, plus `grep -c .` for each new file (git counts blank lines in a wholly new file). Report `estimated -298, actual -N` and explain a gap of more than a few lines. If you applied a behaviour-preserving variant instead of the finding as written, keep the number and heading, add an "As applied" note saying what differs and why, and re-tier by the actual net.
   If the finding changes output shape, write a characterization test outside the repo: feed the same fake rows to the original code (`git archive HEAD` copy) and the new code, compare the raw response text, and cover for each changed field 0, 0.0, `Decimal('0')`, `None`, empty string/list, a normal value, and dates. Report requests and variants covered and what was not covered (real database types, frontend, NaN/inf).
4. Re-measure install size, build time and complexity where the finding claimed them, using the Phase 1 method (the proxy counts when no tool exists). A metric that could not be re-measured stays `estimated`, with the reason.
5. Update `LEAN-AUDIT.md`: mark the table row and the finding heading resolved, add a "Since last run" entry with the actual figure, and recompute the Total line from scratch, printing the formula (`Confirmed = sum of unresolved confirmed + realised`, with each finding's number), so it never drifts from the rows.

Report the behaviour differences the change caused (log lines, headers, error bodies, newly covered routes) next to the numbers, and list what is left to verify before it goes to the real repo. Commit the code change separately from `LEAN-AUDIT.md`.
