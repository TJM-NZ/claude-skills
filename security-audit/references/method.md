# Method: Attack Surface, Tracing, Severity, Tooling

## 1. Map the attack surface

Before hunting bugs, write down what can be attacked. Keep it to 8-15 lines.

| Element | Find by |
|---------|---------|
| **Entry points:** HTTP routes, webhooks, WebSocket handlers, file uploads, GraphQL operations, CLI args, queue consumers, cron and background jobs, admin interfaces, third-party callbacks | Grep the framework's route definitions; list consumers and schedulers |
| **Identities and trust boundaries:** anonymous, authenticated user, admin, service-to-service, each tenant | Read auth middleware and session/token handling |
| **Assets:** credentials and keys, personal data, payment data, ability to run code or reach internal networks | Read the data model, config and integrations |
| **Data flows:** where untrusted data goes (database, shell, filesystem, browser, outbound requests, other services, LLM prompts) | Trace from entry points |

Then build a **route table** for the web or API layer: `method path | authentication | authorisation | input validation`. Gaps in that table (a route with no auth, a mutation with no ownership check) are the highest-value findings.

## 2. Trace source to sink

A finding is a path from an untrusted **source** to a dangerous **sink** with no effective **sanitiser** in between.

| Sources (untrusted) | Sinks (dangerous) | Sanitisers (effective) |
|---------------------|-------------------|------------------------|
| Request params, body, headers, cookies, uploads and filenames | SQL and NoSQL queries | Parameterised queries, ORM methods |
| Data written by other users (stored content) | Shell and process execution | Argument arrays, allowlists |
| Third-party API and webhook payloads | `eval`, template source, deserialisers | Not using the sink; safe formats |
| Environment or config an attacker can influence | File paths | Normalise then verify within a base directory |
| LLM output and retrieved documents | HTML/DOM output | Context-aware output encoding, framework auto-escape |
| Email and message content | Redirect targets, outbound HTTP (SSRF) | Allowlists |
| | Logs, email headers, XML parsers, regexes | Encoding, safe parser config, bounded patterns |

For each candidate, check every hop for a mitigation: middleware, validation schema, framework default, upstream filter. Check also for **escape hatches** that bypass defaults (`dangerouslySetInnerHTML`, `v-html`, `|safe`, `.raw()`, `shell=True`, `verify=False`). Report only paths where no effective sanitiser holds.

## 3. Severity

| Factor | Question |
|--------|----------|
| Impact | What does the attacker gain: code execution, all data, one user's data, a nuisance? |
| Likelihood | How easy is it: no skill and one request, or chained conditions and insider knowledge? |
| Exposure | Anonymous internet, authenticated users only, internal network only? |
| Mitigations | Is there another control that stops or limits it? |

Use the Critical-to-Info scale in `SKILL.md`. State the reasoning in the finding's attack scenario.

## 3a. Chained findings

Rate each finding alone first, then look for chains: findings an attacker can combine so the result is worse than any part. Scanners and per-finding ratings miss these.

| Chain | Example | Typical result |
|-------|---------|----------------|
| Information leak, then access | Verbose error or enumeration reveals IDs, emails or internal hosts, then an IDOR or reset flow uses them | Account or data takeover |
| Low-impact injection, then privilege | Stored XSS or open redirect, then a missing CSRF or session-scoped token, then an admin action | Admin takeover |
| SSRF, then credentials | Server-side fetch reaches the cloud metadata service, then the role's credentials reach storage or secrets | Cloud account compromise |
| Weak boundary, then lateral move | Mis-set CORS or parent-domain cookie, then a subdomain or third-party script, then the main origin | Session theft |
| Prompt injection, then agency | Untrusted content in a model's context, then a tool with write or send rights (`ai-apps.md`) | Data exfiltration or destructive action |
| CI foothold, then release | Untrusted PR code or action in CI, then a secret or OIDC token, then a publish (`build-release.md`) | Supply-chain compromise |
| Mass assignment, then role | Writable `role` or `tenantId` field, then admin route | Privilege escalation |

For each chain: list the finding IDs, the order, what the attacker needs at the start, and the end state. **Rate the chain by its end state** and record it as its own finding; keep the links' individual ratings so each can be fixed. Fixing the cheapest link often ends the chain, so say which one to fix first. Report only chains where every link is Confirmed or Likely; a chain through a Possible link goes under "Needs verification".

## 4. Standards mapping

Cite a CWE ID for each finding, plus the matching OWASP entry with its edition.

**OWASP Top 10:2025** (reordered from 2021; official list at owasp.org/Top10): A01 Broken Access Control (includes SSRF) | A02 Security Misconfiguration | A03 Software Supply Chain Failures | A04 Cryptographic Failures | A05 Injection | A06 Insecure Design | A07 Authentication Failures | A08 Software or Data Integrity Failures | A09 Security Logging and Alerting Failures | A10 Mishandling of Exceptional Conditions (fail-open, unhandled errors, logic errors).

**OWASP API Security Top 10:2023:** API1 Broken Object Level Authorization | API2 Broken Authentication | API3 Broken Object Property Level Authorization | API4 Unrestricted Resource Consumption | API5 Broken Function Level Authorization | API6 Unrestricted Access to Sensitive Business Flows | API7 Server Side Request Forgery | API8 Security Misconfiguration | API9 Improper Inventory Management | API10 Unsafe Consumption of APIs.

AI systems: OWASP LLM Top 10 and Agentic Top 10, MITRE ATLAS (`ai-apps.md`). Requirements checklist: OWASP ASVS. Test cases: OWASP WSTG (`testing.md`). A newer edition than the one above may exist; check the official page and say which edition you cite.

## 4a. Prioritising known-vulnerable components and framework bugs

When a finding rests on a CVE in the framework or a library, rank by exploitation signals, not CVSS alone: listed in CISA KEV or has public exploit code, a high EPSS score, whether the vulnerable feature is used, and whether the app is internet-facing. Dependency detail belongs to `dep-audit`. For auth bypasses in a framework layer (middleware, proxy, router), check the deployed version against the vendor advisory and whether the handler or data layer authorises independently, so one bypass is not a total bypass.

## 5. Tooling (suggest; run only with consent)

| Purpose | Examples |
|---------|----------|
| Secrets, including git history | gitleaks, trufflehog |
| SAST | semgrep, plus language-specific scanners (bandit, gosec, brakeman) |
| Images, IaC, filesystem | trivy, checkov |
| Dependencies | `dep-audit` |
| DAST, API fuzzing | ZAP, Nuclei, Schemathesis, **only against a test environment you own** (`testing.md`) |
| AI and agents | garak, PyRIT, promptfoo, mcp-scan (`ai-apps.md`, `testing.md`) |

Tool output is leads, not findings. Confirm each by reading the code.

## 6. Evidence and safe verification

- Quote the smallest snippet that shows the problem, with secrets redacted.
- Show the fix as code or configuration.
- Suggest verification as a test in a development environment (a unit or integration test demonstrating the missing check), never against production.
- Prefer one finding with a count over many repeats.
