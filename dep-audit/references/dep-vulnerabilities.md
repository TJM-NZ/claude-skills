# Dependency Vulnerabilities

Known advisories in the packages you depend on. A flaw in a transitive dependency can matter as much as one in code you wrote, but only if it is reachable. Triage by exploitation signals, not by CVSS alone.

## Detection

Use the tool for each package manager found. Output is trimmed here; use `--json` and read the whole result when a project is large.

```bash
# Node.js (npm / yarn / pnpm)
npm audit --json 2>/dev/null | head -200
yarn audit --json 2>/dev/null | head -200
pnpm audit --json 2>/dev/null | head -200

# Python (pip-audit preferred; install only with the user's approval)
pip-audit --format json 2>/dev/null | head -200

# Rust
cargo audit --json 2>/dev/null | head -200

# Ruby (bundler-audit refreshes its advisory database over the network)
bundle-audit check --update 2>/dev/null | head -100

# Go (reports only vulnerabilities in code paths actually called)
govulncheck ./... 2>/dev/null | head -100
```

Advisory data comes from the ecosystem's database (GitHub Advisory Database, OSV, RustSec, Go vulndb). Run it against the lockfile so the installed versions are what is tested.

## Triage

For each advisory, collect:

| Item | Where |
|------|-------|
| Package, installed version, fixed version | scanner output |
| What it enables (RCE, injection, ReDoS, DoS, info leak) | advisory text |
| Direct or transitive, and the path | `npm ls <pkg>`, `pip show <pkg>` (Required-by), `cargo tree -i <pkg>`, `go mod why` |
| Runtime or build/dev-only | which dependency group it belongs to |
| **Reachability** | does the application call the affected function or feature, with input an attacker controls? |
| **Known exploited** | is the CVE in the CISA Known Exploited Vulnerabilities catalogue (cisa.gov, KEV)? |
| **Exploit likelihood** | EPSS score for the CVE (first.org/epss) |
| CVSS | severity from the advisory |

How the signals combine (a synthesis of current practice, not a standard):

1. **Known exploited, or reachable in production with exposed input and high impact:** act first.
2. Order the remaining reachable items by EPSS, then CVSS. Published EPSS cut-offs in articles (for example 10% as elevated, 50% as urgent) are individual suggestions; set your own.
3. **Build-time or dev-only, or provably unreachable:** Low, but record it.
4. KEV presence alone can overstate risk for a particular deployment (the vulnerable component may not be present), and KEV lags behind new exploits, so don't treat absence from KEV as safe.

Reachability is a judgement from reading the code. If you can't establish it, say "reachability unknown" and rate on the other signals. Go's `govulncheck` is reachability-aware by design; for other ecosystems, read the advisory for the affected function and search for its use.

## Direct vs transitive

- **Direct** dependencies are the team's responsibility: upgrade or replace.
- **Transitive:** upgrade the direct dependency that pulls it in; or force a patched version with an override or resolution (`overrides` in npm, `resolutions` in yarn/pnpm, constraints in pip/Poetry, `[patch]` in Cargo) and test; or confirm the vulnerable path is not exercised.

## Applying fixes

```bash
npm audit fix --dry-run      # preview non-breaking fixes
npm audit fix                # apply them (only when asked)
npm audit fix --force        # allows semver-major changes; review carefully
```

Make fixes one at a time or in related groups, run the tests after each, and read changelogs for major bumps.

## When no fix is available

1. Check whether the vulnerable code path is reachable here.
2. Apply the advisory's workaround if there is one (configuration flag, input limit, disabling a feature).
3. Replace the dependency.
4. Accept the risk with a written reason, an owner and a recheck date, in the repo (for example `SECURITY.md`), not silently.

## Reading severity

CVSS bands: Critical 9.0-10.0, High 7.0-8.9, Medium 4.0-6.9, Low 0.1-3.9. They describe impact if exploited, not likelihood, and scores vary between sources. Use them as one input.

## Automation

Audits go stale. Recommend continuous coverage:

- An update bot (Dependabot or Renovate) with grouped, scheduled pull requests and security updates enabled.
- A CI step that fails on new high-severity findings (`npm audit --audit-level=high`, `pip-audit`, `cargo audit`, `govulncheck`).
- Alerts in the repository host's security settings.
- An SBOM (CycloneDX or SPDX) generated on release, so affected builds can be identified when a new CVE appears.
