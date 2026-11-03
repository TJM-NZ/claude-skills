# Conventions and Flow Checks

Verifies the change against the project's **own** documented rules, plus common flow pitfalls. Do not invent standards: if the project doesn't state a rule and no tool enforces it, don't report a violation.

## 1. Load the rules

Read the agent/context file (CLAUDE.md or similar), CONTRIBUTING, `docs/` conventions or architecture notes, and lint, format and type-check config. Note the stated:

- File layout (where actions, queries, types, components, tests live)
- Naming (files, functions, components)
- Framework, auth library, i18n library, validation library
- Error-handling, logging and API-response patterns
- Import rules (path aliases, grouping, layer boundaries)

## 2. Scope

If the user names a file, feature or area, check only that. For a change review, check the changed files and anything they affect. For an area audit, check route/page components, middleware, server actions or API handlers, and translation files if i18n is used.

## 3. Convention adherence

- Files in the directories the conventions specify.
- Names match the stated pattern; no mixed styles inside one module.
- Imports use the project's alias and grouping.
- Error handling, logging and response shapes follow the existing pattern, not a new one.
- Rules a tool enforces (lint, type check) pass; report failures as Measured.

## 4. Auth flow

Check against the framework and auth library the project actually uses, and name them in the finding so the user can verify the pattern.

- Authorisation enforced on the server, not only hidden in the UI.
- Protected handlers verify the caller before operating, not only redirect.
- Middleware doesn't accidentally protect public routes or expose private ones.
- Redirects terminate: trace each sign-in, sign-out and unauthorised redirect for loops, and for races between middleware and layout-level redirects.
- Some framework and auth-library combinations have known pitfalls (for example, session lookups inside middleware causing redirect loops). Flag these for verification against the installed versions' documentation.

## 5. Mutations (server actions, API handlers)

- Input validated against a schema before use.
- Caller authorised for this specific resource.
- Failure handled and surfaced with a useful message, not swallowed.
- After success, affected caches, queries or cached paths are invalidated or revalidated.
- UI: submit disabled or loading while in flight; optimistic updates roll back on failure.

## 6. i18n (skip if no i18n library)

- **Key parity:** every locale has the same keys at every nesting level. List the locale files and compare.
- **Hardcoded strings:** user-facing text (labels, buttons, placeholders, errors, empty states) bypassing the translation function. Ignore developer-facing text, constants and test fixtures.
- **Locale-aware routing:** direct use of the underlying router or link component where the project wraps it for locale prefixes; locale redirect applied only where intended.
- Pluralisation, dates and numbers go through locale-aware formatting.

## 7. New route, page or endpoint checklist

Authentication and authorisation | input validation | consistent error shape | loading and error states | tests | docs or route registry updated | analytics or logging per project pattern.

## Reporting

Category `CONVENTION` for rule breaks, and the matching specific category (`BUG`, `SECURITY`, `ERROR`) when a flow problem causes real misbehaviour. Cite the project document that states the rule.
