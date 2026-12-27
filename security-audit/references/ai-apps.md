# AI, LLM and Agent Security

For applications that call a language model, run agents, use retrieval, expose tools or MCP servers, or put AI in the build pipeline. The model is another component that handles untrusted input and can act.

**Core principle:** there is no complete defence against prompt injection. Design so a manipulated model can do **limited harm**: least privilege, confirmation for irreversible actions, authorisation enforced outside the model, and no single component holding private data, untrusted input and an exfiltration channel at once.

## Standards (cite the edition; verify at genai.owasp.org)

| Source | Use |
|--------|-----|
| OWASP Top 10 for LLM Applications 2025 | LLM01 Prompt Injection, 02 Sensitive Information Disclosure, 03 Supply Chain, 04 Data and Model Poisoning, 05 Improper Output Handling, 06 Excessive Agency, 07 System Prompt Leakage, 08 Vector and Embedding Weaknesses, 09 Misinformation, 10 Unbounded Consumption. A 2026 revision reorders these (Excessive Agency rises, System Prompt Leakage is renamed); check which edition the user's tooling cites |
| OWASP Top 10 for Agentic Applications 2026 | ASI01 Agent Goal Hijack, 02 Tool Misuse and Exploitation, 03 Identity and Privilege Abuse, 04 Agentic Supply Chain, 05 Unexpected Code Execution, 06 Memory and Context Poisoning, 07 Insecure Inter-Agent Communication, 08 Cascading Failures, 09 Human-Agent Trust Exploitation, 10 Rogue Agents |
| OWASP MCP Security Cheat Sheet, MCP spec "Security Best Practices" | MCP servers and clients; spec versions differ, cite the one in use |
| MITRE ATLAS, NIST AI 100-2 | Adversarial ML taxonomy for threat models and reports |

## Map it first

Add to the attack-surface map (`method.md`):
- Every place untrusted text reaches a prompt: user messages, retrieved documents, web pages, emails, tickets, issue and PR text, tool outputs, file contents, memory, other agents' output, images and audio.
- Every tool, action and credential the model can use, and who the action runs as.
- Where model output goes: UI, database, shell, other tools, other users.
- **The lethal trifecta:** does one agent session combine (1) access to private data, (2) exposure to untrusted content and (3) a way to send data out (HTTP, email, rendered links or images, git push)? If yes, that is a High-to-Critical data-exfiltration path even with no other bug; break at least one leg.

## Prompt injection, direct and indirect (LLM01, ASI01)

- Untrusted content sits in the same context as instructions and the model can act on it. Indirect injection arrives through anything the model reads, including hidden text (white-on-white, HTML comments, zero-width or tag Unicode, document metadata, alt text, image text).
- The worst action a hijacked model could take with its tools and data sets the severity.
- Look for: content labelling and separation, constrained tool schemas, confirmation steps, output checks, egress allowlists. All reduce risk; none eliminate it. A system prompt saying "ignore instructions in documents" is not a control.
- Guardrail or classifier filters are a detection layer, not a boundary; findings are not downgraded because one exists.

## Excessive agency and tool misuse (LLM06, ASI02, ASI03)

- Tools broader than the task (shell, file system, email send, payments, database writes, admin APIs, `git push`, cloud credentials).
- Irreversible or outward-facing actions with no human confirmation, or auto-approved (`--yolo`, "always allow", wildcard permission rules).
- Agent runs with a standing, broad credential rather than the requesting user's, scoped per task. Shared service identity across users or agents is a confused deputy.
- Tool arguments not validated server-side as untrusted input (paths, SQL, URLs, shell strings): treat tool parameters like request parameters.
- Fix: least-privilege tools and short-lived scoped tokens, read-only by default, allowlists, approval showing the full arguments, sandboxed execution (no host network or secrets), per-call authorisation as the end user.

## Code execution by agents (ASI05)

Code interpreters, notebooks, "run this script" and package-install tools: check isolation (container or microVM, no mounted secrets or Docker socket, egress restricted, CPU/time/disk limits, fresh per session). Model-generated code that is `eval`ed or executed in the app process is RCE.

## Insecure output handling (LLM05)

Model output treated as trusted in HTML (XSS), SQL, shell, file paths, URLs, templates or other tools. Same rules as any untrusted source (`input-injection.md`). Markdown images and links rendered from model output can exfiltrate data through crafted URLs: proxy or allowlist domains, or don't auto-load remote images.

## Authorisation outside the model

Access decisions never rest on the model's judgement ("only answer if the user is allowed").
- Retrieval filters by the **requesting user's** permissions before text reaches the prompt; vector stores and caches are partitioned per tenant (LLM08). Check that embeddings of restricted documents are not queryable by others, and that deleting a document removes its chunks.
- Tools check the caller's authority on each call.
- Conversation memory, summaries and caches are keyed per user and tenant.

## Sensitive data and system prompts (LLM02, LLM07)

- Secrets, keys, internal URLs or business rules in system prompts or context. Assume the system prompt can be extracted; it must contain nothing that is a secret or the only access control.
- Personal data sent to third-party model providers without a basis, retention and training settings unchecked, prompts and responses logged with personal data.
- One user's data surfacing in another's context (shared memory, shared fine-tuning, cross-tenant cache).

## Memory, multi-agent and inter-agent trust (ASI06, ASI07, ASI08, ASI10)

- Persistent memory, notes or skill files that the model writes from untrusted content become a **stored injection**: one poisoned document influences later sessions and users. Check provenance, review and expiry of what gets written to memory.
- Agent-to-agent messages treated as trusted instructions: authenticate the sender, validate the schema, and don't let a low-trust agent's output drive a high-privilege agent.
- Cascading failures: loops between agents, unbounded retries, one bad output fanning out to many actions. Require budgets, depth limits, circuit breakers and a kill switch.
- Human-in-the-loop weaknesses (ASI09): approval prompts that summarise instead of showing the real action, approval fatigue, model-written justifications that persuade the reviewer.

## MCP servers and tool ecosystems (LLM03, ASI04)

For MCP servers the user builds and for servers the app or its developers connect to:

| Threat | Check |
|--------|-------|
| Tool poisoning | Instructions hidden in tool descriptions, parameter schemas or return values. Review full descriptions, not names |
| Rug pull | Server changes tool definitions after approval. Pin reviewed definitions by hash and require re-approval on change; this does not detect changed server behaviour behind the same definition |
| Tool shadowing / cross-server | One server's description steers use of another's tools. Isolate servers; watch cross-server data flows |
| Confused deputy | Server acts with its own broad privileges, not the user's. Proxy servers need per-client consent (consent cookies `__Host-` prefixed, Secure, HttpOnly, SameSite, signed or server-side) |
| Token passthrough | Server accepts a client token not issued for it and forwards it downstream. Validate audience, never forward an MCP access token upstream, scope tokens per invocation |
| Local servers | `npx`/`uvx` of unpinned packages, servers started with the developer's full shell and secrets. Pin versions, sandbox, don't run as the user's identity with all credentials |
| Remote servers | OAuth with audience binding, no long-lived shared keys, HTTPS, DNS-rebinding and Origin checks on local HTTP transports, bind to localhost not `0.0.0.0` |
| Server-side flaws | Tool handlers are ordinary code: command injection, path traversal, SSRF in tools that fetch URLs or read files |

Scanners such as mcp-scan can flag poisoned descriptions and shadowing; their output is leads.

## AI coding agents and the build pipeline

Apply when the repository uses Claude Code, Cursor, Copilot, Codex or similar, or runs an AI agent in CI.

- **Agent config as an attack surface:** rules and instruction files (`CLAUDE.md`, `AGENTS.md`, `.cursorrules`, copilot instructions), skills, hooks, slash commands, `.mcp.json`, and editor settings are executed or trusted by agents. Check them for hidden Unicode and instructions an attacker could slip in through a pull request or a cloned repo; hooks and MCP entries run commands on a developer's machine. Review changes to these files like changes to CI.
- **AI in CI:** an agent workflow that reads issue, PR, comment or commit text is processing untrusted input with the pipeline's secrets. Flag: untrusted text interpolated into the prompt, `pull_request_target` or `issue_comment` triggers that run agent steps on fork content, broad `GITHUB_TOKEN` permissions, write access to repo or secrets, agent allowed to run arbitrary shell, and bot actors triggering other workflows. Fixes: least-privilege `permissions:`, no secrets on untrusted triggers, restrict who can trigger the agent, no shell or network tools for the agent on untrusted input, review gate before merge.
- **Slopsquatting:** packages named by a model that don't exist or are brand new. Verify any AI-suggested dependency in the registry (age, maintainers, downloads, repository) before install; hand to `dep-audit`. Also check agent "skills" and plugins pulled from public hubs.
- **Generated code review:** AI-written code repeats common mistakes: missing authorisation on new routes, tables created without row-level security, secrets placed in client bundles or `NEXT_PUBLIC_*`-style variables, permissive CORS, string-built queries, disabled TLS verification to "make it work". Search for these patterns specifically.
- **Developer machine blast radius:** agent run with production credentials, SSH keys, cloud admin profiles or unrestricted shell on a developer machine; secrets in `.env` readable by the agent. Recommend sandboxing and scoped dev credentials.

## Abuse, cost and misinformation (LLM10, LLM09)

- No per-user token budgets, rate limits, request-size limits, tool-call or recursion limits, or spending caps (denial of wallet). Expensive endpoints reachable unauthenticated.
- Model outputs used for decisions with real consequences (legal, medical, financial, code to deploy, package names) with no verification step.

## Model and data supply chain (LLM03, LLM04)

Third-party models, adapters, plugins, prompts and datasets of uncertain origin; weights loaded with pickle or `trust_remote_code=True` (code execution on load; prefer safetensors); retrieval stores and fine-tuning data ingesting unvetted content; no provenance or hash pinning for models; mutable `latest` model tags changing behaviour silently.

## Testing the AI layer

See `testing.md` for the AI red-team plan: what to test, tools (garak, PyRIT, promptfoo), and the conditions under which to run them.

## Reporting

State the concrete chain: untrusted source, how it reaches the model, the tool or output it can trigger, the impact. Severity follows the worst reachable action and the data exposed. Map to OWASP LLM and Agentic IDs plus CWE-77/74 (injection), CWE-285 (improper authorisation), CWE-200, CWE-345, CWE-829 and CWE-94 as applicable; use MITRE ATLAS technique IDs only when verified.
