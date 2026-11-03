# AI and LLM Application Security

For applications that call a language model, run agents, use retrieval, or expose tools to a model. Use alongside the other modules: the model is another component that handles untrusted input.

Reference: OWASP Top 10 for LLM Applications (2025 edition lists prompt injection as LLM01 and excessive agency as LLM06; verify the current list at the OWASP GenAI project).

**Core principle:** there is no complete defence against prompt injection today. Design so that a manipulated model can do **limited harm**: least privilege, confirmation for irreversible actions, and authorisation enforced outside the model.

## Map it first

Add to the attack-surface map (`method.md`): every place untrusted text reaches a prompt (user messages, retrieved documents, web pages, emails, tool outputs, file contents, other agents' output), every tool or action the model can trigger, and where its output goes.

## Prompt injection (direct and indirect)

- Untrusted content is placed in the same context as instructions, with the model able to act on it. Indirect injection arrives through documents, web pages, emails or tool results the model reads, not just the user's message.
- Check: what is the worst action a hijacked model could take with the tools and data it has? That worst case sets the severity.
- Mitigations to look for: separating and labelling untrusted content, constrained tool schemas, confirmation steps, output checks. Treat them as reducing risk, not eliminating it.

## Excessive agency

- Tools with broad permissions (shell, file system, email send, payments, database writes, admin APIs) where narrow ones would do.
- Destructive or external actions executed without human confirmation, or auto-approved.
- Credentials given to the agent with more scope than the task needs.
- Fix: least-privilege tools and credentials, read-only by default, allowlists, human approval for irreversible or outward-facing actions, sandboxed code execution, per-task scoped tokens.

## Insecure output handling

Model output treated as trusted and passed into HTML (XSS), SQL, shell commands, file paths, URLs or other tools without validation or encoding. Apply the same rules as any untrusted source (`input-injection.md`). Markdown images or links rendered from model output can exfiltrate data through crafted URLs; restrict or proxy them.

## Authorisation outside the model

Access decisions must not rest on the model's judgement ("only answer if the user is allowed"). Enforce permissions in code and in the retrieval layer.
- Retrieval (RAG) filters results by the **requesting user's** permissions before they reach the prompt; shared vector stores don't mix tenants.
- Tools check the caller's authority on each call, not the agent's.

## Sensitive data

- Secrets, API keys or internal data placed in system prompts or context where the model can repeat them. Assume system prompts can be extracted.
- Personal data sent to third-party model providers without a basis, retention checked, or logging of prompts containing personal data.
- Memory or conversation stores that persist one user's data into another's context.

## Abuse and cost

Unbounded tokens, loops or tool calls; no per-user budgets or rate limits; recursion between agents. Fix with limits, timeouts and spending caps (`web-api.md`, `perf-check`).

## Supply chain and data poisoning

Third-party models, plugins, MCP servers, prompts and datasets of uncertain origin; retrieval stores that ingest unvetted content; tool descriptions from external servers that may contain instructions. Pin and review what the agent loads and what it can call.

## Reporting

State the concrete chain: untrusted source, how it reaches the model, the tool or output it can trigger, and the impact. Severity follows the worst reachable action and the data it exposes. CWE-77/74 (injection), CWE-285 (improper authorisation), CWE-200, CWE-345 as applicable.
