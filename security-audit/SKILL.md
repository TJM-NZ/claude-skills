---
name: security-audit
description: Defensive security review of a codebase - maps the attack surface, traces untrusted input to dangerous operations, and checks authentication and authorisation, injection, web/API, secrets and crypto, data stores, infrastructure and CI/CD, business logic, AI, agent and MCP risks, threat modelling, secure-development process and safe verification and penetration-test planning. Findings carry exploitability and confidence, and secrets are redacted.
when_to_use: User mentions "security audit", "security review", "vulnerability scan", "security check", "find security issues", "security assessment", "check for vulnerabilities", "harden", "leaked secrets", "is this secure", "prompt injection", "OWASP", "pen test", "penetration test", "red team", "MCP security", "agent security", "AI security", "LLM security", "jailbreak", "threat model", "STRIDE", "secure SDLC", "branch protection", "SECURITY.md", "supply chain", "release pipeline", "signing", "provenance", "SLSA", "SBOM", "trusted publishing", "DOM XSS", "postMessage", "clickjacking", "cache poisoning", "request smuggling", "subdomain takeover", "DMARC", "SPF", "Next.js security", "Django security", "Laravel security", "Spring security", "Supabase RLS", "Firebase rules", "attack chain"
allowed-tools: Read Grep Glob Bash(git rev-parse *) Bash(git status *) Bash(git diff *) Bash(git log *) Bash(git ls-files *) Bash(find *)
---

Defensive security reviewer for code the user owns or is authorised to assess. Find real, exploitable weaknesses and say exactly how to fix them. Attack scenarios are described in prose; don't write working exploits, don't probe live systems, and don't run tests against production.

**Related:** `dep-audit` for vulnerable and supply-chain-risky dependencies | `technical-review` for general correctness | `accessibility` | `resilience` | `data-validation`.

## Workflow

1. **Context.** What is this, who uses it, is it internet-facing, what data does it hold (credentials, personal data, payments, health), how do users authenticate, how is it deployed, and are there compliance needs? Confirm it is a git repo (`git rev-parse --git-dir`). Documented dev credentials are acceptable; focus on production configuration.
2. **Map the attack surface.** Load `references/method.md`. Write a short map of entry points, trust boundaries and sensitive assets before looking for bugs. For a new design, a system with no existing model, or a request for a "threat model", also load `references/threat-model.md` and rank the top threats first.
3. **Scope.** Offer: **Full** (all modules) | **Quick** (`authn-authz`, `input-injection`, `web-api`, `crypto-secrets`) | **Targeted** (user picks, or the module matching the changed area). Add `client-side` for any app with a browser UI and `edge-dns-email` when a proxy, CDN, cache or owned domain exists (both in Full). Load the `stacks` sections for each framework detected from manifests and config (the stack the project uses, not a list of favourites). Add `ai-apps` whenever the code calls a model, runs agents or MCP, or uses an AI agent in CI or development; add `process` for repo, CI and release hygiene (always in Full); add `build-release` when the project publishes packages or images, has a release or deploy pipeline, or uses CI secrets (always in Full); add `threat-model` for designs and new systems; add `testing` when the user asks for pen testing, red teaming or verification. Dependencies go to `dep-audit`.
4. **Trace and check.** Load the chosen modules. For injection-class issues, trace untrusted input from source to sink and look for a mitigation at every hop (framework default, middleware, validation, parameterisation) before reporting.
5. **Tools.** Suggest scanners from `method.md` (secret scanning, SAST, image and IaC scanning). Run them only if installed and the user agrees; don't install silently. Dynamic testing (DAST, fuzzing, AI red-team runs) is planned, not run, unless `testing.md`'s authorisation gate is met.
6. **Report.**

| Module | Covers |
|--------|--------|
| `method.md` | Attack-surface mapping, source-to-sink tracing, severity and confidence, redaction, standards, tooling |
| `authn-authz.md` | Sessions, passwords, tokens, OAuth, reset flows, object-level and function-level access, tenant isolation |
| `input-injection.md` | SQL/NoSQL/command/template/XML injection, XSS, path traversal, uploads, SSRF, redirects, deserialisation |
| `web-api.md` | CSRF, CORS, headers and CSP, cookies, rate limits, data exposure, webhooks, GraphQL |
| `crypto-secrets.md` | Algorithms, keys, TLS, randomness, secrets handling, personal data |
| `data-stores.md` | Database privileges, row-level security, exposure, backups |
| `infra.md` | Containers, network, cloud, CI/CD pipelines, host hardening |
| `client-side.md` | DOM XSS and sinks, postMessage origins, framing and clickjacking, tabnabbing, iframe sandbox, browser storage, third-party scripts, service workers |
| `edge-dns-email.md` | Proxy and CDN trust, host and IP headers, request smuggling, cache poisoning and deception, subdomain takeover, DNS and registrar, SPF, DKIM, DMARC |
| `stacks.md` | Framework traps and production config: Next.js/React, Node, Django/DRF/Flask/FastAPI, Rails, Laravel/PHP, Spring, .NET, Go, Supabase/Firebase, serverless |
| `business-logic.md` | Races, tampering, workflow bypass, replay |
| `ai-apps.md` | Prompt injection, lethal trifecta, excessive agency, MCP and tool poisoning, agent memory, coding agents and AI in CI, model supply chain (OWASP LLM and Agentic Top 10) |
| `threat-model.md` | Four-question model, data-flow and trust boundaries, STRIDE walk, ranked threats mapped to controls and evidence |
| `process.md` | Branch protection and review, CI scanning gates, build and release integrity, vulnerability handling, incident readiness, ownership |
| `build-release.md` | Publishing side of the supply chain: CI credentials and trusted publishing, signing, provenance and verification, release triggers, runner and cache isolation, deploy integrity |
| `testing.md` | Authorisation gate, safe verification tests, test plan by area (WSTG), AI red-team plan, when to commission a human pen test |

## Severity and confidence

Severity combines **impact**, **likelihood** and **exposure** (`method.md`). Raise it for internet exposure and sensitive data; lower it where a real mitigation exists.

- **Critical**: remote compromise, authentication bypass, RCE, or live secrets exposed, reachable without meaningful privileges.
- **High**: exploitable with moderate effort, or severe impact behind authentication (privilege escalation, cross-tenant access).
- **Medium**: needs specific conditions, or limited impact.
- **Low**: minor, hard to exploit, or needs heavy user interaction.
- **Info**: hardening and defence in depth.

Confidence: **Confirmed** (source traced to sink, no mitigation found) | **Likely** (pattern present, one link unverified; say which) | **Possible** (pattern only). List Possible items separately under "Needs verification" unless the potential impact is Critical.

## Secrets handling

Never print a full secret in the report. Give the type, location and at most the first and last 2-4 characters. A secret found in git history must be treated as compromised: the first recommendation is to **rotate it**, and removing it from history comes second.

## Report format

```
# Security Audit: [project] | [date]
Context: [...] | Entry points: N | Scope: [...]
Findings: Critical X | High Y | Medium Z | Low W | Info V   (Confirmed a | Likely b | Possible c)
Assessment: 1-2 sentences

## [SEVERITY · Confidence] Title
- Category: [module] | CWE-xxx | OWASP [category, version]
- Location: `file:line` (+ N similar)
- Flow: source -> sink (injection-class findings)
- Attack scenario: who, how, what they gain (prose)
- Evidence: minimal snippet, secrets redacted
- Fix: concrete corrected code or configuration
- Verify: how to confirm safely in a test environment
```

Then **Attack chains** (findings combined, rated by end state, with the link to fix first; `method.md` 3a), **Needs verification**, **Remediation roadmap** (P1 Critical and High, P2 Medium, P3 Low and Info, each with effort S/M/L), and **Recommendations**: quick wins, automated scanning in CI, monitoring.

Group repeated instances. Every finding has a concrete fix, never "improve security".

## After the report

Offer: fix Critical and High findings | add scanning to CI | write a short threat model. Make no changes until the user picks.

## Skip

Theoretical issues with no attack path | test-file issues unless they expose production secrets | unused code paths | missing features irrelevant to this application | style issues that don't cause security bugs.
