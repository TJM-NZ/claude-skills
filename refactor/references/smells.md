# Code Smells

Patterns that make code harder to read and change. Each is a lead: read the code and confirm before reporting.

## Size and responsibility

- Files or modules doing more than one job. Test: can the name describe it without "and"?
- Functions over roughly 40 lines, or with more than one level of nesting doing different things. Long isn't automatically wrong; long with several reasons to change is.
- UI components mixing data fetching, state, business rules and display.
- Long parameter lists, and boolean flags that switch a function between two behaviours (split into two functions).

## Coupling

- **Feature envy:** a function mostly uses another module's data. Move it there.
- **Shotgun surgery:** one conceptual change forces edits in many files.
- **Divergent change:** one file changes for several unrelated reasons.
- **Data clumps:** the same 3-4 values travel together everywhere. Make them a type.
- **Primitive obsession:** raw strings and numbers standing for domain concepts (IDs, money, status).
- **Inappropriate intimacy:** modules reaching into each other's internals.

## Naming

- Vague names: `data`, `result`, `temp`, `value`, `item`, `obj`, `res`, `info`, `handle`.
- Functions named for one of the two things they do.
- `Manager`, `Handler`, `Helper`, `Util`, `Service` with no domain meaning.
- One concept with several names, or one name for several concepts.
- Mixed conventions in the same module.

## Dead code

- Exported symbols nothing imports. Verify with a repo-wide search, including tests, scripts and dynamic use.
- Commented-out blocks, unused imports and variables, unreachable branches.
- Flags and env checks that are permanently on or off.
- Compatibility code for versions no longer supported.

## Types and validation (typed languages)

- `any`, `object`, `unknown` casts or equivalent used as shortcuts.
- Suppressions (`@ts-ignore`, `# type: ignore`, `eslint-disable`) without an explanation.
- Shapes defined inline in one file but used in several; put them in shared types.
- Validation schemas repeating fields instead of composing (`extend`, `merge`, inheritance).

## Inconsistent patterns

- The same operation done two or three ways: error handling, logging, API calls, data access.
- Similar functions that signal failure differently (one throws, one returns `{error}`, one returns `null`).
- Equivalent routes or components using framework features differently.

Pick the dominant pattern or the best one, and plan the migration.

## Speculative generality

Abstractions built for hypothetical needs: plugin systems for one plugin, config for one value, interfaces with a single implementation that will never vary, parameters nothing passes.

## AI-generated code tells

Common in assistant-written code, and worth hunting as a group:

- Abstractions or layers added "for flexibility" with one caller.
- `utils/`, `helpers/`, `common/` created because nothing had a home.
- Comments restating the code (`// loop through items`) or prose like "Note: this implementation...".
- Defensive checks on values the type system or caller already guarantees.
- Three catch branches that all do the same thing.
- A helper re-implemented because the existing one wasn't found (search for it first).
- Handling six variants of a case that can only occur one way.
- Unexplained suppressions, and `any` where the type was one lookup away.
