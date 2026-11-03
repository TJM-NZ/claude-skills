# Duplication and Boilerplate

Look for patterns repeated across the codebase, not pairs of similar lines. Count instances, read three examples, and confirm they do the same thing before proposing a shared version.

**Rule of three.** Two copies are a coincidence unless identical and growing; at three, extract. **Wrong abstraction.** If the copies differ in behaviour or change for different reasons, merging them creates a function full of flags. Leave them duplicated.

**Threshold.** Report when a pattern appears in 3+ places, saves ~50+ lines, or removes a layer. Report as High at 10+ places.

## Cross-cutting concerns copied into handlers

Search for the same preamble in many routes, handlers or services: authentication, loading a resource and checking ownership, input validation, `try/catch` plus error serialisation, logging or tracing setup, permission checks.

```
grep -rl "<auth call or error-shape pattern>" <source dirs> | wc -l
```

Fix: middleware, decorator, higher-order wrapper or a shared base so each handler contains only its own logic and error shapes are produced in one place.

## The same shape defined at several layers

One entity described as a database model, a validation schema, a domain type, an API response type and a UI prop type. Count the definitions for each main entity.

Fix: define once and derive the rest (infer types from the schema, use generated types, pick/omit from a base). Keep separate types only where the layers truly differ (for example, hiding internal fields in an API response).

## Parallel CRUD

Services, repositories or controllers per entity whose bodies are identical except for the entity name.

Fix: a generic repository or service factory for the shared behaviour, with per-entity files only for real differences. Only when they are truly identical; otherwise stop at a shared helper.

## Near-duplicate files and components

Files with the same structure and different literals (similar pages, forms, cards, tables, config files).

Fix: parameterise by props, config or data. For merged lazy-loaded modules, check the cost (see the main skill's cost check).

## Branch chains and manual loops

- `if/else` or `switch` of 5+ branches keyed on a string or enum that map to values or functions: replace with a lookup table.
- Hand-written loops reproducing `map`/`filter`/`reduce`/comprehensions. Report only when it recurs in 5+ places.

## The same utility in several modules

`formatDate`, `formatCurrency`, `slugify`, `debounce`, `retry` defined in multiple places. It signals badly drawn module boundaries. Fix: one shared home plus a lint rule or convention so it isn't recreated (`structure.md`).

## Framework or library features reimplemented by hand

Count manual versions of something the stack already provides (custom data-fetching hooks for what the framework's loader does, hand-rolled validation, date handling, query caching, retry logic). Fix: switch to the built-in. High at 10+ instances. Check the installed version actually has the feature.

## Boilerplate that tests repeat

Identical setup in many test files: extract fixtures and builders (`testing` skill).
