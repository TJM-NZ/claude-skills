# Security Audit

Defensive security review of a codebase you own or are authorised to assess. It maps the attack surface, traces untrusted input to dangerous operations, and reports findings with severity, confidence and a concrete fix. It does not write exploits or probe live systems.

## Modules

| Module | Covers |
|--------|--------|
| `method.md` | Attack-surface mapping, source-to-sink tracing, severity model, standards mapping, tooling, redaction |
| `authn-authz.md` | Missing auth, object-level and function-level access, mass assignment, tenant isolation, sessions, passwords, tokens, OAuth, reset flows |
| `input-injection.md` | SQL/NoSQL/command/template/XML injection, XSS, path traversal, uploads, SSRF, open redirect, deserialisation |
| `web-api.md` | CSRF, CORS, security headers and CSP, cookies, rate limiting, data exposure, webhooks, GraphQL |
| `crypto-secrets.md` | Algorithms, keys, TLS, randomness, hardcoded and committed secrets, personal data |
| `data-stores.md` | Database privileges, row-level security, exposure, default credentials, backups |
| `infra.md` | Containers, network exposure, cloud config, CI/CD pipelines, host hardening |
| `client-side.md` | DOM XSS, postMessage, framing, browser storage, third-party scripts, service workers |
| `edge-dns-email.md` | Proxy and CDN trust, request smuggling, cache poisoning and deception, subdomain takeover, DNS, SPF, DKIM, DMARC |
| `stacks.md` | Framework escape hatches and production config for Next.js, Node, Python, Rails, PHP/Laravel, Spring, .NET, Go, Supabase/Firebase, serverless |
| `business-logic.md` | Races, tampering, workflow bypass, replay, abuse limits |
| `ai-apps.md` | Prompt injection, lethal trifecta, excessive agency, MCP security, agent memory and inter-agent trust, coding agents and AI in CI, model supply chain |
| `threat-model.md` | Four-question threat model: data-flow and trust boundaries, STRIDE walk, ranked threats mapped to controls |
| `process.md` | Secure-development process: branch protection, review, CI gates, release integrity, vulnerability handling, incident readiness |
| `build-release.md` | Publishing-side supply chain: CI credentials, trusted publishing, signing and provenance, release triggers, runner and cache isolation, deploy verification |
| `testing.md` | Authorisation gate, safe verification tests, test plan by area, AI red-team plan, when to commission a pen test |

Dependencies are handled by `dep-audit`.

## How it works

1. **Context:** what the system is, who uses it, exposure, data sensitivity.
2. **Attack-surface map:** entry points, trust boundaries, assets, and a route table of authentication and authorisation per route.
3. **Scope:** Full, Quick (auth, injection, web/API, crypto and secrets) or Targeted.
4. **Trace:** untrusted source to dangerous sink, checking every hop for a real mitigation before reporting.
5. **Chain:** combine findings into attack chains rated by end state.
6. **Report:** severity from impact, likelihood and exposure; confidence of Confirmed, Likely or Possible.

## Principles

- **Secrets are redacted** in reports. A secret found in history is treated as compromised: rotate first.
- **Standards are cited with their edition.** CWE IDs plus OWASP Top 10:2025, API Top 10:2023, LLM and Agentic Top 10 as relevant.
- Attack scenarios are described in prose; verification is suggested only for test environments.
- Possible-confidence items go under "Needs verification", not in the main findings.

## Related

`dep-audit` | `technical-review` | `resilience` | `data-validation` | `accessibility`
