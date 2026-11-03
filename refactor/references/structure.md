# Structure, Layers and Boundaries

Understand the architecture first; structural problems can't be seen file by file.

## Map the layers

Write the chain from data source to user: for example `db -> repository -> service -> controller -> client fetch -> component`. Count the layers. For one main entity, trace a value end to end and note every place it is reshaped. Each layer should earn its place by transforming, validating, authorising or isolating something.

## Pass-through layers

A method that only calls the layer beneath with the same arguments:

```
getUser(id) { return this.repo.getUser(id) }   // no logic added
```

Pass-throughs add imports, indirection and test burden. If an entire service or adapter is pass-throughs, remove the layer and let callers use the one below. Keep it only if it is a deliberate seam (an interface you mock, a boundary for a future swap you actually plan).

## Transformation chains

Mapping code that converts a value to another shape and then back, or maps field by field with no change in meaning. Collapse to one mapping, or share the type.

## Module boundaries

- **Dumping grounds:** `utils`, `helpers`, `common`, `shared` containing unrelated things. Group by domain instead.
- **Reaching in:** imports of another module's internal files rather than its public entry point.
- **Wrong dependency direction:** core or domain code importing UI, framework or infrastructure code. Dependencies should point inward.
- **Circular dependencies:** modules importing each other directly or through a chain. Break by moving the shared piece down or inverting one dependency. Use a dependency-graph tool for the stack to find cycles rather than eyeballing.
- **God modules:** one file everything imports, or an index that re-exports the world.
- **Duplicated utilities** are a symptom that a boundary is in the wrong place.

## Public surface

- Exports nothing imports.
- Barrel files that re-export everything: they hide dependencies, slow tooling and can defeat tree-shaking. Prefer direct imports for large modules.
- Internal helpers exported only for tests.

## Configuration and flags

- Feature flags, env switches and options that are permanently set one way.
- Config read in many places instead of one typed config module.
- Constants and magic values repeated rather than named once.

## Consistency of structure

Equivalent features organised differently (one by type, another by feature). Pick one convention, write it down, migrate gradually.

## What not to report here

Query-count, waterfall and over-fetching problems are `perf-check` territory; mention them there. Bugs go to `technical-review`.
