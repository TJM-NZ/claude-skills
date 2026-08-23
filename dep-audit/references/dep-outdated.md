# Outdated Dependencies

Being behind on versions isn't inherently a problem — obsessively upgrading every patch release wastes time. The risk accumulates when you fall multiple major versions behind: security patches stop backporting, community support drops, and eventual upgrades become migrations rather than upgrades.

## Detection Commands

```bash
# Node.js
npm outdated 2>/dev/null
# For a cleaner view of major-version gaps
npx npm-check-updates 2>/dev/null | head -60

# Python
pip list --outdated 2>/dev/null
# or with pip-review
pip-review 2>/dev/null | head -40

# Rust
cargo outdated 2>/dev/null | head -40

# Ruby
bundle outdated 2>/dev/null | head -40

# Go
go list -m -u all 2>/dev/null | grep "\[" | head -40
```

## Severity by version gap

| Gap | Risk | Action |
|-----|------|--------|
| 2+ major versions behind | High — security patches may not be backported | Plan upgrade within the quarter |
| 1 major version behind | Medium — depends on project activity and release cadence | Upgrade when convenient |
| Minor/patch versions behind | Low — usually safe to upgrade | Include in routine maintenance |

## End-of-life (EOL) runtimes

An EOL runtime stops receiving security patches regardless of your dependency versions. Check:

```bash
# Node.js — is the current version still under LTS?
node --version
# Check against: https://nodejs.org/en/about/previous-releases
# Actively maintained LTS releases only; odd versions (17, 19, 21) are short-lived

# Python
python --version || python3 --version
# Python 3.8 EOL: Oct 2024 | 3.9: Oct 2025 | 3.10: Oct 2026 | 3.11: Oct 2027

# Check what the project declares as its minimum
grep -rn "engines\|python_requires\|requires-python" package.json pyproject.toml setup.cfg 2>/dev/null | head -10
```

EOL runtime = immediate flag regardless of other findings.

## Signals of a problematic outdated dependency

Not all outdated dependencies carry equal risk. Flag higher when:

- The package has **known CVEs in the current installed version** (cross-reference with vulnerability scan)
- The maintainer has **deprecated** the package or transferred it to a new name
- The gap includes **breaking changes** that affect API surface you use
- The package is a **framework or runtime** (Next.js, Django, Rails, Express) — these receive active security patches that old versions don't get backported

```bash
# Check if a package is deprecated (Node.js)
npm info <package> deprecated 2>/dev/null

# Check last publish date — long gaps may indicate abandonment
npm info <package> time.modified 2>/dev/null
```

## Reading npm outdated output

```
Package         Current  Wanted  Latest  Location
react           17.0.2   17.0.2  18.3.1  myapp
typescript       4.9.5    4.9.5   5.4.2  myapp
next            13.5.6  13.5.6  14.2.3  myapp
```

- **Current** — installed version
- **Wanted** — latest version satisfying your semver range (e.g. `^17`)
- **Latest** — absolute latest on the registry

`Current === Wanted` but `Latest` is much higher = your range pin is keeping you on an old major. Evaluate upgrading.

## Upgrade strategy

Upgrade dependencies one at a time (or in related groups), run tests after each:

```bash
# Upgrade a single package to latest
npm install <package>@latest

# Upgrade all to wanted (respects semver ranges — safe)
npm update

# Interactive upgrade picker
npx npm-check-updates --interactive

# Python — upgrade a single package
pip install --upgrade <package>
```

Never bulk-upgrade everything at once without tests — when something breaks you won't know which package caused it.

## Pinned versions vs ranges

Pinned (`"react": "18.2.0"`) means you never get patches automatically; you must upgrade manually. Ranges (`"react": "^18.0.0"`) get patch/minor automatically within the major.

For **applications**: ranges on patch/minor are fine; control major upgrades explicitly.
For **libraries**: pin as loosely as possible to avoid peer dependency conflicts for consumers.

Lock files (`package-lock.json`, `poetry.lock`, `Cargo.lock`) record exact installed versions — commit these to ensure reproducible builds.
