---
name: dep-audit
description: Dependency audit — CVE vulnerabilities, outdated packages and EOL runtimes, unused dead dependencies, and license compliance risks. Supports Node.js, Python, Rust, Ruby, Go.
when_to_use: User mentions "dependency audit", "dep audit", "outdated packages", "npm audit", "vulnerable dependencies", "unused dependencies", "license compliance", "dependency vulnerabilities", "depcheck", "dependencies out of date", "dependency health"
allowed-tools: Read Glob Grep Bash
---

Audit-only skill. Runs package-manager-specific tools to surface vulnerabilities, outdated versions, dead dependencies, and license risks. Produces a prioritized report with specific remediation steps.

**Related:** `security-audit` for application-level security (injection, auth, crypto) | `resilience` for dependency failure handling (timeouts, circuit breakers).

---

## Step 1: Detect package manager and runtime

```bash
# Identify package managers
ls package.json package-lock.json yarn.lock pnpm-lock.yaml bun.lockb pyproject.toml requirements.txt Cargo.toml Gemfile go.mod 2>/dev/null

# Runtime versions
node --version 2>/dev/null
python --version 2>/dev/null || python3 --version 2>/dev/null
cargo --version 2>/dev/null
ruby --version 2>/dev/null
go version 2>/dev/null

# Dependency count
cat package.json 2>/dev/null | python3 -c "import sys,json; d=json.load(sys.stdin); print('deps:', len(d.get('dependencies',{})), '| devDeps:', len(d.get('devDependencies',{})))" 2>/dev/null
pip list 2>/dev/null | wc -l
```

## Step 2: Determine scope

Ask in one message:

**What should I audit?**

- **A) Full audit** — vulnerabilities, outdated packages, unused deps, and license risks
- **B) Vulnerabilities only** — CVEs and security patches
- **C) Outdated packages** — version staleness and EOL runtimes
- **D) Unused dependencies** — dead packages that can be removed
- **E) License compliance** — copyleft and commercial-use risk
- **F) Custom** — describe scope

Quick scan (default if unspecified): vulnerabilities + outdated.

---

## Step 3: Load reference files

```
dep-audit/references/dep-vulnerabilities.md  — CVE detection, severity triage, fix strategies
dep-audit/references/dep-outdated.md         — Version staleness, EOL runtimes, upgrade strategy
dep-audit/references/dep-unused.md           — Dead dependencies, depcheck/knip, removal process
dep-audit/references/dep-licenses.md         — License classification, copyleft risk, CI enforcement
```

Load all four for a full audit. For scoped runs, load only the relevant reference(s).

---

## Step 4: Execute

Run the detection commands from each loaded reference. For multi-language projects, run commands for every package manager detected.

Report per-area findings:

### Vulnerabilities

For each CVE found: package name, severity (Critical/High/Medium/Low), what it enables (e.g., "arbitrary code execution via crafted input"), whether it's in a direct or transitive dependency, and the fix (upgrade target or workaround).

Stop and flag immediately if any Critical severity CVE is found — do not bury it in a summary.

### Outdated packages

Flag: 2+ major versions behind, EOL runtimes, deprecated packages. Include the installed version, latest version, and whether the gap crosses a major version boundary.

### Unused dependencies

List packages confirmed unused (high confidence) separately from packages that may be false positives (dynamic requires, peer deps, config-file plugins). Do not recommend removing a package without noting the false-positive risk.

### Licenses

Flag GPL/AGPL, no-license, and CC BY-NC packages immediately. Summarize the license distribution (e.g., "94% MIT/Apache, 3 packages unlicensed, 1 LGPL").

---

## Step 5: Report

Structure findings by priority:

**Critical** — CVEs with CVSS ≥ 9.0 | GPL/AGPL in commercial product | No-license packages in use
**High** — CVEs with CVSS 7.0–8.9 | EOL runtime | 2+ major versions behind on security-sensitive packages
**Medium** — CVEs with CVSS 4.0–6.9 | 1 major version behind on active frameworks | Significant unused dependency count
**Low** — Patch/minor version staleness | Minor license attribution gaps | Small unused dev deps

End with: suggested priority order for remediation, and which findings should be automated in CI (vulnerability scanning + license allowlist enforcement are the two that give continuous protection).
