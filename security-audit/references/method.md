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

## 4. Standards mapping

Cite a CWE ID for each finding. Map to the OWASP Top 10 as well: the **2025** edition reordered the 2021 list. Categories confirmed in the sources reviewed: A01 Broken Access Control (which now includes SSRF), A02 Security Misconfiguration, A03 Software Supply Chain Failures, A04 Cryptographic Failures, A10 Mishandling of Exceptional Conditions. **Verify the full current list at owasp.org/Top10** before citing other category numbers, and label which edition you cite.

Other references: OWASP API Security Top 10 for API issues, OWASP Top 10 for LLM Applications for `ai-apps.md`, and OWASP ASVS as a requirements checklist.

## 5. Tooling (suggest; run only with consent)

| Purpose | Examples |
|---------|----------|
| Secrets, including git history | gitleaks, trufflehog |
| SAST | semgrep, plus language-specific scanners (bandit, gosec, brakeman) |
| Images, IaC, filesystem | trivy, checkov |
| Dependencies | `dep-audit` |
| DAST | ZAP or similar, **only against a test environment you own** |

Tool output is leads, not findings. Confirm each by reading the code.

## 6. Evidence and safe verification

- Quote the smallest snippet that shows the problem, with secrets redacted.
- Show the fix as code or configuration.
- Suggest verification as a test in a development environment (a unit or integration test demonstrating the missing check), never against production.
- Prefer one finding with a count over many repeats.
