# Threat Modelling

A short model of what can go wrong, built before or alongside the code review so the review looks in the right places. Produce one page, not a document set. Reuse the attack-surface map from `method.md`; this module adds the "what could an attacker want, and how" layer. For a new design (no code yet), build the model and stop: it is the deliverable.

Frame: the four questions (Shostack; adopted by the Threat Modeling Manifesto): **What are we working on? What can go wrong? What are we going to do about it? Did we do a good job?**

## 1. What are we working on

Sketch a data-flow diagram in text: external actors, processes (services, functions, jobs, agents), data stores, data flows, and **trust boundaries** (internet to app, user to admin, tenant to tenant, app to third party, app to model or tool, CI to production). A boundary is anywhere data or authority changes hands. List:
- Assets worth attacking: credentials and keys, personal and payment data, the ability to run code, money movement, reputation, availability.
- Actors: anonymous, user, other tenant, admin, insider, compromised dependency, third-party content author, an AI agent acting on injected text.
- Assumptions that, if false, break the model ("the database is not internet-reachable", "the queue only holds our own messages"). Check each assumption against the code and config; a false one is a finding.

## 2. What can go wrong

Walk each trust-boundary crossing and each store with STRIDE:

| Threat | Question | Typical control |
|--------|----------|-----------------|
| **S**poofing | Can someone pretend to be another user, service or webhook sender? | Authentication, signed requests, mutual TLS |
| **T**ampering | Can data or code be changed in transit, at rest, or in the pipeline? | Integrity checks, authorisation on writes, signed artifacts |
| **R**epudiation | Could an actor deny an action because no trustworthy record exists? | Audit logs with actor, action, target; tamper-resistant storage |
| **I**nformation disclosure | Where can data leak: responses, errors, logs, caches, backups, model context? | Access control, minimisation, encryption, redaction |
| **D**enial of service | What is cheap to request and expensive to serve; what has no limit? | Rate limits, quotas, timeouts, queue bounds |
| **E**levation of privilege | Can a low-privilege actor reach a higher one (IDOR, role bypass, SSRF to metadata, container escape, tool misuse)? | Server-side authorisation, least privilege, sandboxing |

Add per system type:
- **Privacy (LINDDUN):** linkability, identifiability, unawareness, non-compliance for personal data.
- **AI and agents:** goal hijack, tool misuse, memory poisoning, data exfiltration (`ai-apps.md`).
- **Abuse cases:** what a legitimate user could do maliciously (scraping, fraud, referral abuse, bulk deletion) (`business-logic.md`).
- **Supply chain:** a compromised dependency, action, base image or maintainer account (`process.md`, `dep-audit`).

Write threats as "an [actor] can [action] because [weakness], giving [impact]". Cap the list: rank by impact and likelihood and keep the top 10-15. A long flat list hides the ones that matter.

## 3. What are we going to do about it

For each ranked threat choose one: **mitigate** (name the control and where it lives), **eliminate** (remove the feature or data), **transfer** (managed service, insurance, contract), **accept** (owner and reason written down). A mitigation counts only if it is enforced in code or config you can point to; a policy statement is not a control.

## 4. Did we do a good job

Map every top threat to either evidence the control exists (file and line, test, config) or a gap. Gaps become audit findings with the threat as their attack scenario. List what the model did not cover, so absence of a finding isn't read as assurance. Re-run the model when a trust boundary, data type, auth method, or major dependency changes.

## Output

```
## Threat model: [system] | [date]
Assets: ... | Actors: ... | Assumptions checked: N (M false)
Diagram (text): actor -> process [boundary] -> store ...
| # | Threat (STRIDE) | Boundary | Impact | Likelihood | Control and evidence | Status |
Not covered: ...
```

Feed each Status of "gap" into the module that owns it (`authn-authz.md`, `input-injection.md`, and so on) and report it there with its normal finding format.

## Tools and references

OWASP Threat Modeling Cheat Sheet, OWASP Threat Dragon (diagramming), Microsoft Threat Modeling Tool, draw.io, Shostack's Four Question Framework; alternatives when STRIDE fits poorly: PASTA (risk-centric), LINDDUN (privacy), attack trees (single high-value goal). Pick one and say which; none is the official OWASP method.
