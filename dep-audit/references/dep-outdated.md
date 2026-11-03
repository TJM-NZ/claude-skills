# Outdated and End-of-Life Dependencies

Being behind isn't a problem in itself, and churning every patch release wastes time. The risk builds when a dependency falls several major versions behind: security fixes stop being backported, support disappears, and an eventual upgrade becomes a migration.

## Detection

```bash
# Node.js
npm outdated 2>/dev/null

# Python
pip list --outdated 2>/dev/null

# Rust (needs cargo-outdated)
cargo outdated 2>/dev/null | head -40

# Ruby
bundle outdated 2>/dev/null | head -40

# Go
go list -m -u all 2>/dev/null | grep "\[" | head -40
```

For a cleaner view of major-version gaps in Node, `npx npm-check-updates` works but downloads and runs a package; ask first.

## Version gap

| Gap | Risk | Action |
|-----|------|--------|
| 2+ majors behind | High if the package is actively patched | Plan the upgrade this quarter |
| 1 major behind | Medium, depends on release cadence | Upgrade when convenient or when touching the area |
| Minor/patch behind | Low | Routine maintenance or let the update bot handle it |

Escalate regardless of gap when the installed version has a known vulnerability (cross-check `dep-vulnerabilities.md`).

## End-of-life runtimes and frameworks

An EOL runtime or framework stops receiving security fixes whatever your dependencies look like. **Check support status live; don't rely on remembered dates**, which go stale.

```bash
node --version
python3 --version
curl -s https://endoflife.date/api/nodejs.json | head -c 1500
curl -s https://endoflife.date/api/python.json | head -c 1500
# also: rails, django, php, ruby, go, postgresql, ubuntu, ...

# Declared minimum versions
grep -rn "engines\|python_requires\|requires-python\|rust-version\|\"go\"" package.json pyproject.toml setup.cfg Cargo.toml go.mod 2>/dev/null | head -10
```

Report the version in use, its support end date, and the date you checked. EOL runtime or framework in production is High. Only actively supported LTS lines count as maintained; odd-numbered Node.js releases are short-lived. Also check the base images in Dockerfiles and the CI runner images.

## Signals of a risky outdated dependency

Raise the priority when:

- the installed version has known CVEs;
- the package is **deprecated**, renamed or unmaintained (`npm info <pkg> deprecated`, `npm info <pkg> time.modified`; also check the repository's last commit and open security issues);
- it is a framework or runtime that receives patches only on current lines (Next.js, Django, Rails, Express, Spring);
- the upgrade gap has breaking changes affecting APIs you use.

## Reading `npm outdated`

| Column | Meaning |
|--------|---------|
| Current | Installed |
| Wanted | Newest version your semver range allows |
| Latest | Newest on the registry |

`Current == Wanted` but `Latest` much higher means your range is holding you on an old major.

## Upgrade strategy

- Upgrade one package or one related group at a time and run the tests after each, so a break has a clear cause.
- For major upgrades: read the changelog and migration guide, check for codemods, upgrade on a branch, and keep each upgrade in its own commit.
- Let an update bot propose routine minor and patch updates in grouped pull requests; keep major upgrades deliberate.
- Don't bulk-upgrade everything at once without tests.

```bash
npm install <package>@latest   # single package
npm update                     # within semver ranges
pip install --upgrade <package>
```

(These change the project; do them only when asked.)

## Pinned versions vs ranges

For **applications**, ranges on minor and patch are reasonable and the lockfile gives reproducible installs; control major upgrades explicitly. For **libraries**, keep ranges loose to avoid conflicts for consumers. Commit lockfiles in both cases (`dep-supply-chain.md`).
