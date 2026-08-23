# Dependency Vulnerabilities

Known CVEs in dependencies are the highest-priority finding in any audit. A critical vulnerability in a transitive dependency can expose the entire application to remote code execution, data exfiltration, or denial of service with no change to your own code.

## Detection Commands

Run the appropriate tool for the package manager detected:

```bash
# Node.js / npm
npm audit --json 2>/dev/null | head -200
# or yarn
yarn audit --json 2>/dev/null | head -200
# or pnpm
pnpm audit --json 2>/dev/null | head -200

# Python (pip-audit, preferred over safety)
pip-audit --format json 2>/dev/null | head -200
# fallback
pip install pip-audit 2>/dev/null && pip-audit

# Python (safety, alternative)
safety check --json 2>/dev/null | head -200

# Rust
cargo audit --json 2>/dev/null | head -200

# Ruby
bundle-audit check --update 2>/dev/null | head -100

# Go
govulncheck ./... 2>/dev/null | head -100
```

## Severity Levels (CVSS-based)

| Severity | CVSS | Action |
|----------|------|--------|
| Critical | 9.0–10.0 | Fix immediately — block deployment |
| High | 7.0–8.9 | Fix within 24–48 hours |
| Medium | 4.0–6.9 | Fix within sprint |
| Low | 0.1–3.9 | Schedule for next maintenance window |

## Triage: Direct vs Transitive

A vulnerability in a **direct** dependency (listed in `package.json` / `pyproject.toml`) is your team's responsibility to fix.

A vulnerability in a **transitive** dependency (a dependency of a dependency) may require:
- Upgrading the direct dependency that pulls in the transitive one
- Using an override / resolution to force a specific version
- Checking whether your code actually triggers the vulnerable code path

```bash
# Find which direct dependency pulls in the vulnerable package
npm ls <vulnerable-package> 2>/dev/null
pip show <package> 2>/dev/null | grep "Required-by"
```

## Interpreting npm audit output

```bash
# Summary only
npm audit 2>/dev/null | tail -20

# Fix what can be fixed automatically
npm audit fix 2>/dev/null

# Show what breaking-change fixes are available
npm audit fix --dry-run 2>/dev/null
```

Key fields to report:
- **Package name** — what is vulnerable
- **Severity** — critical/high/medium/low
- **Vulnerability** — what the CVE is (e.g., ReDoS, prototype pollution, SSRF)
- **Via** — the chain from your direct dependency to the vulnerable package
- **Fix available** — yes (automatic), yes (semver-major), no

## When a fix isn't available

If no patched version exists:
1. Check if the vulnerable code path is actually reachable in this application (e.g., a server-side vuln in a client-only package)
2. Apply a workaround if the advisory describes one
3. Replace the dependency with an alternative
4. Accept the risk with a documented rationale and a date to recheck

Document accepted risks with a comment in the package file or a `SECURITY.md` note — not silently.

## Automation

Vulnerabilities should be caught in CI, not only in manual audits:

- **GitHub Dependabot** — auto-PRs for vulnerable dependencies; enable in repo settings → Security → Dependabot alerts
- **Snyk** — more detailed than `npm audit`; integrates with CI pipelines
- `npm audit` in CI: add `npm audit --audit-level=high` to CI — fails the build if high or critical vulns are detected

```yaml
# Example: GitHub Actions step
- name: Audit dependencies
  run: npm audit --audit-level=high
```
