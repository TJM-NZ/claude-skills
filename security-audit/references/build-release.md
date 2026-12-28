# Build and Release Integrity

Can an attacker change what you ship, or publish as you? This module covers the **publishing side**: how artifacts are built, signed, published and deployed, and how the pipeline's credentials and runners are protected. What you **consume** (lockfiles, install scripts, typosquatting, vulnerable versions) belongs to `dep-audit`; pin-by-SHA for third-party actions is checked there and in `infra.md`.

Apply to what exists: a library published to a registry, a container image, a deployed web app, a mobile or desktop build. Skip sections the project has no equivalent of.

## Why it matters (recurring attack patterns)

| Pattern | What happened in practice | Check |
|---------|---------------------------|-------|
| Stolen publish token reused | npm worm waves (Shai-Hulud, 2025 onward) used a harvested maintainer or CI token to republish trojanised versions of every package that token could publish | Long-lived registry tokens in CI secrets or on developer machines; token scope covers many packages |
| Mutable action tags | `tj-actions/changed-files` (March 2025): tags were repointed to a malicious commit that dumped runner secrets into logs; SHA-pinned users were unaffected | Unpinned third-party actions in any workflow that holds secrets |
| Transitive pipeline compromise | The same incident started from a compromise of a different action the first one depended on | Actions and reusable workflows that themselves call unpinned actions |
| `pull_request_target` "pwn request" | Untrusted PR code run with base-repo secrets and an OIDC token, then used to publish | Workflows that check out or execute fork code under a privileged trigger |
| Valid provenance, malicious content | A worm obtained a runner OIDC token and published with genuine provenance | Provenance proves where a build ran, not that the publish was authorised or the source trustworthy; limit who and what can trigger the publish job |
| Install-time execution | Payloads moved between preinstall, postinstall and module-load as defences appeared | Your own packages' lifecycle scripts; consumers' exposure goes to `dep-audit` |

Dates and details of recent incidents come from secondary reports; verify against registry and GitHub advisories before citing in a report.

## Source to build

- Builds run in CI from a clean checkout of a known commit or tag, not from a developer laptop. The deployed or published artifact is the one that was built and tested, not rebuilt later from a branch.
- Release trigger is constrained: protected tags or branches, required reviewers or environment approval for the publish job, no publish on `pull_request`, `pull_request_target` or `issue_comment` events.
- Build inputs are pinned and fetched from lockfiles: base images by digest, tool versions, build plugins, scripts downloaded with `curl | sh` (flag these).
- Build is isolated from untrusted input: caches and artifacts are keyed so a fork or PR build cannot poison the cache used by a release build; artifacts passed between jobs are verified (hash or attestation) before use; release jobs do not restore caches written by untrusted jobs.
- Self-hosted runners are ephemeral and not shared with public or untrusted repositories; a persistent runner that builds pull requests is a standing foothold.
- Reproducibility is a bonus, not a gate: if the build is reproducible (same inputs, same digest), say so and recommend independent rebuild checks for high-value artifacts.

## Credentials in the pipeline

| Check | Fix |
|-------|-----|
| Long-lived registry, cloud or deploy tokens stored as CI secrets | Short-lived OIDC federation or the registry's trusted publishing (npm, PyPI, crates.io, RubyGems and others support it; confirm current status per registry) |
| One token can publish many packages or deploy to every environment | Scope per package or per environment; separate staging and production credentials |
| Registry accounts without hardware-backed 2FA; shared publisher accounts | Per-person accounts, 2FA, publisher list reviewed, former maintainers removed |
| Secrets available to every job and step | Scope secrets to the environment and the single step that needs them; protected environments with required reviewers for production |
| `GITHUB_TOKEN` or equivalent with default write access | Declare `permissions:` per job, read-only by default; `id-token: write` only on the publish job |
| OIDC trust policy too broad (`repo:org/*`, any branch) | Bind cloud roles and registry trust to the exact repo, workflow file, branch or environment |
| Secrets echoed or encoded into logs, or uploaded in artifacts | Mask, avoid printing environment; scan logs and artifacts; treat any exposure as a rotation event |

## Signing, provenance and verification

- **Signing:** release artifacts, container images and tags are signed (Sigstore/cosign or the platform's equivalent) with keys the build job cannot extract: keyless signing bound to the workflow identity, or keys held in a KMS/HSM.
- **Provenance:** build attestations record source repo, commit, builder and inputs. SLSA Build track levels, as a vocabulary: L1 provenance exists (may be unsigned); L2 hosted build platform signs the provenance; L3 builds are isolated and signing material is unavailable to user-defined build steps. Recommend a level the project can reach, not the top one by default.
- **Verification is the control:** signing without a verifier changes nothing. Check that consumers do verify: deploy pipelines verify the image signature or digest before rollout; Kubernetes admission policy (or equivalent) rejects unsigned or unexpected images; installation docs tell users how to verify checksums and signatures; deployment references images by digest, not `latest`.
- **Tags and releases:** release tags protected and immutable where the platform supports it; no re-tagging of published versions; yanking and deprecation process exists.
- **SBOM:** generated at build time (CycloneDX or SPDX) and stored with the release so affected builds can be found when a new CVE lands. Regulators such as the EU Cyber Resilience Act require a machine-readable SBOM for in-scope products (obligation dates in secondary sources vary; check the regulation text if the user ships to the EU).

## Deployment

- Deploy credentials live in the CD system, not on laptops; manual production access is break-glass and logged.
- Promotion between environments reuses the same artifact; production deploy needs approval from someone other than the author where the team size allows.
- Rollback is a tested, one-step action to a previous signed artifact.
- Infrastructure code (Terraform, Helm, workflow files) goes through the same review and branch protection as application code (`process.md`); apply credentials are scoped and plan output is reviewed.
- Web delivery: third-party scripts loaded from CDNs carry Subresource Integrity or are self-hosted; build output and source maps are not served unintentionally (`infra.md`).
- Auto-updaters in desktop and mobile apps: update manifests signed, HTTPS only, no downgrade to older vulnerable versions, signing keys offline or in HSM.

## Ownership and namespace

Package names, container repositories, GitHub organisations, domains used for updates and email on registry accounts are held by the project and monitored for expiry (domain expiry hijack gives control of registry account recovery). Reserve obvious names in the registries the project's users might confuse.

## Incident readiness for the pipeline

Written steps to: revoke and rotate all CI and registry credentials, unpublish or deprecate bad releases, identify which builds used a compromised action or dependency (via SBOM and workflow run history), and notify users. A worm-style compromise spreads in minutes; the first hour is rotation, not investigation.

## Severity guide

| Finding | Typical severity |
|---------|-----------------|
| Privileged trigger running fork code with secrets or OIDC | Critical |
| Long-lived publish token with broad scope accessible to CI jobs that run untrusted input | High to Critical |
| Unpinned third-party action in a job with production secrets | High |
| No signature or digest verification on deploy of a production artifact | Medium to High |
| No provenance or SBOM for a library others depend on | Medium |
| Mutable release tags, no protected environments | Medium |
| Missing SBOM for an internal app | Low |

Raise severity when the artifact is widely consumed (a popular library) or deployed to many environments; lower it for private, single-environment projects.

## Reporting

Report location (workflow file and job, registry setting, deploy script), the attack scenario (who gets what: publish rights, secrets, code execution in production or in consumers' builds), and the fix as concrete configuration (permissions block, trusted-publisher setup, signing step, admission policy). Settings that live only in the registry or hosting UI go under **Needs verification** with where to look. CWE-494 (download of code without integrity check), CWE-829, CWE-1357 (insufficiently trustworthy component), CWE-522 and CWE-798 for credentials; OWASP A03:2025 Software Supply Chain Failures and A08:2025 Software or Data Integrity Failures. Hand dependency-side findings to `dep-audit`.

## References

SLSA (slsa.dev), Sigstore, OpenSSF Scorecard (automated repo checks such as Token-Permissions, Dangerous-Workflow, Pinned-Dependencies, Signed-Releases; confirm current check list in its docs), NIST SSDF (SP 800-218), GitHub Actions security hardening guide, each registry's trusted-publishing documentation.
