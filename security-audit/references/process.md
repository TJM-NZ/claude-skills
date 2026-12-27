# Secure Development Process and Repository Hygiene

Checks whether the project has the practices that keep vulnerabilities from shipping and make them fixable when found. Evidence comes from the repo, CI config and (when the user can show it) repository and organisation settings. Settings that can't be seen from files are listed under "Needs verification", never assumed.

Frameworks: NIST SSDF (SP 800-218; v1.1 final, a 1.2 draft exists, check NIST for status), OWASP SAMM (maturity by practice), OpenSSF Scorecard (automated repo checks). Treat them as reference lists, not a compliance verdict. Scale expectations to the project: a personal tool needs a handful of these; a product holding customer data needs most.

## Source control and review

| Check | Look for | Gap means |
|-------|----------|-----------|
| Protected default branch | Branch protection or rulesets: no force-push, no deletion, required status checks. Visible via `gh api` or settings; not in files | Any account with write access, or a stolen token, can change production code unreviewed |
| Required review | At least one approving review by someone other than the author; `CODEOWNERS` covering auth, payments, CI, infra and agent config | Single point of compromise; a malicious or mistaken change merges alone |
| Signed or verified commits and tags (release branches) | Commit signature enforcement or at least signed release tags | Spoofable authorship |
| Access hygiene | Least-privilege collaborators, 2FA required for the org, no shared accounts, offboarding, deploy keys read-only and per repo, personal access tokens fine-grained and expiring | Stale or over-broad access |
| History hygiene | No secrets, `.env`, keys, dumps or `.pem` files in history (`crypto-secrets.md`); `.gitignore` covers them | Treat as compromised: rotate |

## Automated checks in CI

| Check | Look for |
|-------|----------|
| Secret scanning, ideally blocking on push (push protection) and in CI | gitleaks or trufflehog config, or platform secret scanning |
| SAST on every PR | semgrep, CodeQL or language scanner, with a defined triage owner; results that nobody reads don't count |
| Dependency and licence checks, automated update PRs | Dependabot or Renovate config; lockfile committed and used with a frozen install (`dep-audit`) |
| Container and IaC scans | trivy or checkov on images and manifests |
| Tests include security cases | Negative authorisation tests for each route, regression tests for past vulnerabilities (`testing.md`) |
| Required checks block the merge | A scanner that can be ignored is a report, not a gate |
| CI itself is hardened | Pinned actions, least-privilege tokens, no secrets on untrusted triggers, no unreviewed AI agent steps (`infra.md`, `ai-apps.md`) |

## Build and release integrity

- Builds run in CI from a clean checkout, not from a developer machine; the artifact deployed is the artifact built and tested.
- Dependencies pinned and installed from a lockfile; base images pinned by digest; build scripts and install hooks reviewed.
- Release artifacts signed or given provenance attestations (Sigstore/cosign, SLSA provenance) where consumers verify them; an SBOM is generated if customers or regulation ask.
- Publishing credentials: short-lived OIDC or trusted publishing instead of long-lived registry tokens; 2FA on registry accounts; maintainers listed and current.
- Deployment: separate credentials per environment, manual or approved promotion to production, rollback tested.
- Registry and domain ownership: package names, container repos and domains the project depends on are held by the project, so they can't be squatted.

## Vulnerability handling

| Check | Look for |
|-------|----------|
| Reporting channel | `SECURITY.md` (supported versions, how to report, response expectations); private vulnerability reporting enabled on the host; `/.well-known/security.txt` (RFC 9116) with contact and expiry for public services |
| Triage and fix targets | A written target by severity (for example Critical in days, not months), an owner, and a record of past advisories and fixes |
| Patch path | Can an urgent fix reach production quickly (one command or pipeline run)? Is there a list of what runs where and at what version? |
| Disclosure | A way to publish advisories and notify users (GitHub advisories, CVE request, changelog notes) |

## Incident readiness

- A short runbook: who decides, how to revoke and rotate credentials, how to take a service offline or roll back, how to preserve logs, who to notify (customers, regulators with deadlines such as GDPR's 72 hours where personal data is involved).
- Logging that would let you reconstruct an incident: authentication events, authorisation failures, admin actions, secret and config access, deploys (`observability`).
- Backups that are tested, off-site and protected from the same credentials that run production (`data-stores.md`).
- Secrets rotation is practised and documented, not just possible.

## People and ownership

- Someone owns security for the project (a named maintainer or a security champion), with time for it; threat modelling and review of risky changes have an owner.
- Developers have the basics: a short secure-coding guide or checklist for the stack, onboarding that covers secrets, auth and dependency handling.
- Third parties and contractors: access scoped, time-limited, and removed at the end of the work.

## What to report

Process gaps are usually Medium or Low alone and High when they remove the only control over a Critical path (for example an unprotected default branch plus a deploy-on-merge pipeline holding production secrets). Report as findings with the same format: location (file or setting), the attack scenario (who gains what from the gap), and a concrete fix (the setting or file to add). Group related gaps into one finding. List settings you could not see under **Needs verification** with the exact place to check.

Quick wins to recommend when many gaps exist, in order: rotate and block secrets, protect the default branch with required review, pin and least-privilege CI, add a `SECURITY.md`, enable dependency update PRs and secret scanning, write the one-page incident runbook.

## Reporting

CWE-1104 (unmaintained components), CWE-693 (protection mechanism failure), CWE-829 and CWE-494 for pipeline and download integrity; OWASP A03:2025 Software Supply Chain Failures, A06:2025 Insecure Design, A08:2025 Software or Data Integrity Failures, A09:2025 Logging and Alerting Failures.
