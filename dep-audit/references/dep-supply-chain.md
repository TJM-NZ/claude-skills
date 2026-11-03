# Supply Chain Hygiene

How dependencies reach the build, and how an attacker could slip something in. OWASP's 2025 list made Software Supply Chain Failures its own category (A03), reflecting attacks seen in production. Findings here are about exposure and controls; confirm any specific package concern by looking at the package itself.

## Lockfiles and reproducible installs

- A lockfile exists for every manifest and is **committed** (`package-lock.json`/`pnpm-lock.yaml`/`yarn.lock`, `poetry.lock`/`uv.lock`/`requirements` with hashes, `Cargo.lock` for applications, `Gemfile.lock`, `go.sum`).
- Not listed in `.gitignore`. Check: `git ls-files | grep -E "lock|go.sum"`.
- CI and deploys install **from the lockfile** and fail if it is out of sync: `npm ci`, `pnpm install --frozen-lockfile`, `yarn install --immutable`, `cargo build --locked`, `pip install --require-hashes -r requirements.txt` where hashes are used.
- Missing lockfile: Medium (builds drift, a malicious new release is picked up automatically). In CI/CD for a production app, High.

## Version ranges and unusual sources

- `*`, `latest`, or very wide ranges for important packages.
- Dependencies installed straight from git branches, tarball URLs or local paths in production manifests.
- Pinning exact versions (or digest-pinned container images) for the most critical packages, with an update bot handling upgrades.

## Install-time code execution

- npm lifecycle scripts (`preinstall`, `install`, `postinstall`) run arbitrary code on install, as do Python `setup.py` builds and Ruby native extensions. Review scripts of unfamiliar packages.
- Where practical, disable scripts in CI (`npm ci --ignore-scripts`) and run only those that are needed, or use a package manager that gates scripts by allowlist.
- Install in CI with minimal secrets available; don't expose deploy credentials to the install step.

## Dependency confusion (CWE-427)

An internal package name that also exists, or can be registered, on the public registry lets an attacker publish a higher version that gets installed instead.

- Use scoped names for internal packages (`@company/utils`) and pin the scope to the private registry in `.npmrc`.
- **Python:** `pip --extra-index-url` makes pip consider all indexes and pick the highest version, which is the confusion risk. Prefer a single index (a private proxy that mirrors the public one with controlled rules), or a resolver with index pinning.
- Reserve your internal names on the public registry where possible.

## Typosquatting and malicious packages

When adding or reviewing a dependency, check: spelling against the intended name, publish date and download volume, maintainer history, repository link matching the package, and whether the package does anything surprising on install. Be wary of very new, very small packages that wrap popular ones, and of recent maintainer changes on established packages.

## Maintenance and trust

- Unmaintained (no releases in years, archived repo), single-maintainer packages in critical positions, packages that moved ownership.
- Many small single-function packages where a few lines of code would do.
- Registry tokens and credentials committed in `.npmrc`, `.pypirc` or CI files.

## Provenance and integrity

- Registry integrity hashes recorded in lockfiles are verified on install.
- Where the ecosystem supports it, prefer packages published with provenance attestations (npm provenance, Sigstore) and verify signatures for critical artifacts.
- Generate an SBOM (CycloneDX or SPDX) for releases.

## CI and automation

- Third-party CI actions and reusable workflows pinned to a **full commit SHA**, not a mutable tag (`security-audit`, `infra.md`).
- An update bot configured with grouped PRs; consider a short delay before adopting brand-new releases, since many malicious releases are detected and pulled within days (a practitioner heuristic).
- Build and release credentials scoped narrowly, ideally short-lived (OIDC) rather than long-lived tokens.
- Build caches and artifacts from untrusted branches don't feed release builds.

## Vendored and copied code

Copied third-party code that no scanner sees: note licences (`dep-licenses.md`) and whether it still receives upstream fixes.

## Reporting

CWE-829 (inclusion of functionality from untrusted control sphere), CWE-427, CWE-1104 (unmaintained third-party component), CWE-494 (download without integrity check). State what control is missing and what an attacker could do with it, and give the exact config change.
