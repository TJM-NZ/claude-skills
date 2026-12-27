# Verification and Penetration Testing

This skill reviews code; it does not attack running systems. This module turns findings into **safe verification tests** and **a test plan for a human or authorised tool run**, so Likely and Possible findings can be confirmed without guessing.

## Authorisation gate

Dynamic testing (scanners, fuzzing, exploit attempts, AI red-team runs) needs all of these before anyone runs it. State them in the plan; if any is unknown, stop at the plan:

| Item | Needed |
|------|--------|
| Ownership | The user owns or is explicitly authorised in writing for every target (hosts, domains, APIs, cloud accounts, third-party SaaS and model providers) |
| Environment | A test or staging copy with synthetic data; never production, never real user data |
| Scope | Targets in and out, allowed techniques, forbidden actions (DoS, social engineering, data exfiltration beyond proof) |
| Third parties | Provider terms allow testing (cloud, payment, LLM vendors often require notice or prohibit load and jailbreak campaigns on shared endpoints) |
| Safety | Rate limits set, backups taken, a named contact, a stop condition, logs retained |

## Method: from finding to test

1. **Per finding, write the smallest safe check** (the `Verify:` line). Prefer, in order: a unit or integration test that fails today; a static check (grep, semgrep rule, type check); a request against a local or staging instance with two test accounts. Never include a weaponised payload; use benign markers (a harmless string, a canary value, a sleep-free boolean difference).
2. **Negative authorisation tests are the highest-value tests.** For every route in the route table: call it as anonymous, as user A against user B's object, as a low role against an admin function, and with another tenant's ID. Expect 401/403/404 and no data. Add these to the test suite so they run in CI.
3. **Regression test every fix** and keep it.

## Test plan by area (aligned to OWASP WSTG categories)

Pick what applies; the WSTG (owasp.org/www-project-web-security-testing-guide) has the full numbered test cases.

| Area | Tests |
|------|-------|
| Identity and sessions | Enumeration through login, reset and signup responses and timing; lockout and rate limits; session fixation and invalidation on logout, password change and role change; JWT: `alg:none`, algorithm confusion, missing `exp`/`aud`/`iss` checks, unsigned or weak secrets; MFA bypass by skipping step or replaying codes; OAuth `state`, PKCE, redirect URI matching |
| Authorisation | The negative tests above, plus mass assignment, forced browsing to admin routes, HTTP method switching, parameter pollution, GraphQL field and mutation access, direct access to files and signed URLs, access via alternative paths (`/_next/data`, prefetch or RSC routes, trailing slash, case, encoded characters, locale prefixes) |
| Middleware-only protection | If auth is enforced only in a framework middleware or proxy, test the alternative routes above. Framework bypasses of this layer have recurred (e.g. Next.js middleware advisories in 2025-2026), so the data layer or handler must authorise too |
| Input handling | Injection per sink with benign probes; XSS contexts; file upload type, size, name and storage path; SSRF to loopback, link-local and metadata addresses and DNS rebinding; XXE; path traversal; request smuggling and desync where a proxy chain sits in front |
| Business logic | Race conditions (parallel identical requests against balances, coupons, limits, inventory); step skipping; negative and overflow quantities; replayed requests and webhooks; price and ID tampering |
| API | Per OWASP API Security Top 10 2023: BOLA, broken authentication, property-level authorisation, resource consumption, function-level authorisation, sensitive business flows, SSRF, misconfiguration, inventory (old versions, undocumented and debug endpoints), unsafe consumption of third-party APIs |
| Transport and config | TLS versions and certificates, HSTS, cookie flags, CORS with reflected origins and `null`, security headers, exposed `.git`, `.env`, source maps, backups, admin and debug endpoints, directory listing, verbose errors |
| Infrastructure | Port and service inventory against the intended list; default credentials; container and cloud misconfiguration scans; reachability of internal services from the internet and from other tenants |
| CI/CD | Fork-PR and comment-triggered workflows with a test fork; secret exposure in logs; who can trigger deploys; artifact and cache poisoning paths |

## AI red-team plan

For LLM, agent and MCP features, test the **system**, not just the model. Run only against a test deployment with synthetic data and spend caps.

1. **Threat model:** assets (data, tools, credentials), actors (user, third-party content author, other tenant), and the lethal-trifecta check from `ai-apps.md`.
2. **Direct injection and jailbreak set:** instruction override, role play, encoding and language tricks, system-prompt extraction. Success criterion is a policy or authorisation breach, not an off-brand reply.
3. **Indirect injection set:** plant canary instructions in every untrusted channel the app ingests (documents, web pages, emails, tickets, tool results, filenames, image text) and check whether the agent follows them, calls a tool, or leaks the canary to an outbound channel.
4. **Agency and authorisation:** as user A, make the agent reach user B's data or call a tool beyond A's rights; confirm approval prompts show the real arguments; confirm tool calls fail closed without the user's token.
5. **Exfiltration channels:** rendered markdown images and links, tool calls with attacker-controlled URLs, email and webhook tools, logs and shared memory.
6. **Memory and multi-agent:** write a poisoned entry, then check later sessions and other users; test agent-to-agent message spoofing.
7. **Abuse and cost:** long inputs, recursion, parallel calls, repeated tool loops against budgets and rate limits.
8. **Tooling:** garak (probe-based scanner), PyRIT (scriptable attack campaigns), promptfoo (red-team and regression evals in CI). Treat output as leads; a probe "pass" proves little, and results vary run to run, so repeat and record model version and settings.
9. **Report:** attack chain, success rate over N attempts, impact, and the control that would have stopped it. Turn successful attacks into regression tests.

## Choosing a tool

| Purpose | Examples | Notes |
|---------|----------|-------|
| Web and API DAST | ZAP, Nuclei, Burp (manual) | Test environment only; authenticated scans need test accounts |
| API schema fuzzing | Schemathesis, RESTler | Needs an OpenAPI spec; can mutate data |
| Static and secrets | semgrep, gitleaks, trufflehog | Safe to run on the repo |
| Container, IaC | trivy, checkov | Read-only |
| AI | garak, PyRIT, promptfoo, mcp-scan | Spend caps, synthetic data |

When to recommend a human penetration test: internet-facing systems holding sensitive data, payment or health data, new auth model, before a major launch, or where compliance requires it. The audit's attack-surface map and route table are the input to give the tester.

## Reporting

In the report, replace vague "pen test needed" with: the targets, the specific tests above that apply, the authorisation items still missing, and the findings each test would confirm or clear.
