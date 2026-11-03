# Dep Audit

Audit-only dependency review. Runs the package manager's own tools, then ranks findings by how likely they are to cause real harm rather than by CVSS alone.

## Modules

| Module | Covers |
|--------|--------|
| `dep-vulnerabilities.md` | Advisory scanning, triage by known exploitation, reachability, exploit likelihood and severity; fixes and accepted risks |
| `dep-outdated.md` | Version staleness, end-of-life runtimes and frameworks (checked live), upgrade strategy |
| `dep-unused.md` | Dead dependencies, false positives, removal process |
| `dep-licenses.md` | Licence classification, copyleft risk, CI enforcement |
| `dep-supply-chain.md` | Lockfiles, install scripts, dependency confusion, typosquatting, provenance, pinned CI actions |

Supports Node.js, Python, Rust, Ruby and Go.

## How it works

1. Detects package managers, runtimes, workspaces, lockfile state and whether an update bot or CI audit exists.
2. Scope: Full, Quick (vulnerabilities, outdated and EOL, supply-chain basics), or one area.
3. Runs read-only detection commands; tools that aren't installed are reported as not run.
4. Ranks findings: **known exploited**, **reachable in production**, **exploit likelihood (EPSS)** and **CVSS**, together.
5. Reports with a suggested order of work, an accepted-risk list, and the automation to add.

## Principles

- **Audit only.** Nothing is changed unless you ask.
- Anything that downloads and runs third-party code (`npx`, `pip install`) needs your go-ahead.
- End-of-life status is checked live (endoflife.date), never from remembered dates.
- Critical findings are flagged immediately, not buried in a summary.
- Accepted risks are recorded with a reason and a recheck date.

## Related

`security-audit` | `resilience` | `refactor`
