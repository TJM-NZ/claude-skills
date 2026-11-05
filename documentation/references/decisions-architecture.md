# Decision Records and Architecture Docs

Code shows what the system does. These docs preserve why, and the shape of the system at a level code can't convey cheaply.

## Decision records (ADRs)

A decision record captures one significant decision, its context and its consequences, so later readers don't re-litigate it or undo it unknowingly.

**When to write one.** A useful test (attributed to Martin Fowler): a decision you wish you could get right early, one that is expensive to reverse or that shapes other decisions (database or framework choice, auth model, service boundaries, data ownership, a build-vs-buy call, a deliberate deviation from convention). Skip trivial, easily reversed choices.

**Format.** Keep it short and in the repo near the code (commonly a `docs/decisions/` or `adr/` folder, numbered files like `0007-use-postgres-for-queue.md`, so history is sortable). MADR (Markdown Architectural Decision Records) is a lean, maintained template; its sections are roughly:

- Title (a decision, stated as the choice)
- Status (proposed, accepted, deprecated, superseded by NNNN)
- Context and problem statement
- Decision drivers (the forces and constraints)
- Considered options, with pros and cons
- Decision outcome and the reason
- Consequences (good and bad, including follow-up work)
- Confirmation (how compliance will be checked: review, a test, a fitness function)

Verify the current template at the MADR project; use a lighter format if the team already has one.

**Rules.**
- **Immutable once accepted:** record a new decision that supersedes the old one and update statuses; don't rewrite history.
- Date it and name the deciders. Write it near the time of the decision; reconstructed records are labelled as such.
- Include the rejected options and why; that is the most valuable and most often missing part.
- Link to the code, issue or discussion, and from the code to the record where a surprising choice lives.

**Audit checks.**
- Are there records at all for the decisions the codebase makes obvious (framework, database, queue, auth, deployment model)? List the undocumented big decisions and offer to reconstruct them with `TODO(verify)` marked by the user's recollection, **never from guesswork**.
- Are statuses current? Is anything marked accepted that the code contradicts? Is something superseded but still marked accepted?
- Are decisions stuck as "proposed" for months?
- Do records state consequences and a way to check compliance?

**Write mode.** Gather the context from the code, commit history and the user. Ask what alternatives were considered and why; don't invent them. Mark unknowns, and save the record only after review.

## Architecture overview

One document that lets a newcomer form a correct mental model in 15 minutes.

Contents:
- **Context:** what the system is for, its users and the external systems it touches.
- **Building blocks:** the main components or services, their responsibilities and ownership; where each lives in the repo.
- **Runtime view:** how the main requests, jobs or data flows move through them (two or three key scenarios).
- **Data:** the main entities, where each is stored, who owns writes, retention.
- **Cross-cutting:** authentication and authorization, observability, deployment, configuration, error handling, tenancy (links to the specific docs).
- **Deployment and environments:** what runs where; how it is released.
- **Constraints and quality goals:** scale, latency, availability, compliance, cost.
- **Risks and known debt**, and links to decision records.

Structured models help: the C4 model's levels (context, containers, components) and the arc42 template are common, optional ways to organise. Use them if they fit; a one-page doc beats an unfinished template.

**Checks.**
- Does the described structure match the repository layout, deployment config and dependency manifests? Compare each named component with a real directory, service definition or package.
- Are there components in the code not in the overview, or documented ones that no longer exist?
- Are data ownership and trust boundaries stated? (`security-audit`, `data-validation`)
- Is the date or version it describes stated? Does it say how to tell if it is stale?

## Diagrams

- Prefer text-based diagrams (Mermaid, PlantUML, Graphviz, D2) kept in the repo and rendered by the docs build; they diff in review and get updated with the code. Exported images with no source go stale unnoticed.
- One diagram, one purpose and audience; label arrows with what flows and the protocol; show trust and ownership boundaries where they matter.
- Say what the diagram is not (e.g. "simplified; omits retries and caches").
- Verify against code: every box and arrow should be traceable to a service, module or call. Report mismatches.
- Include alt text or an adjacent description for accessibility (`accessibility`).

## Other architecture-adjacent docs

- **Data model / schema docs:** generated from migrations where possible (`reference-and-api.md`).
- **Threat models and security design notes:** where they exist, date and owner them (`auth-design`, `security-audit`).
- **System contracts between teams:** API specs, event schemas, SLAs and SLOs (`observability`).
- **Glossary:** domain terms used in code and docs, one definition each. Cheap and high value in complex domains.

## Anti-patterns

- Decision records written once for the first decision and never again
- Edited-in-place records that no longer say what was decided then
- Architecture docs that describe the system as planned, not as built
- Diagrams as unversioned images
- A template filled with "TBD"
- Reconstructed rationale presented as the original reasoning
