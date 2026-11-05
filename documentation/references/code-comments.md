# Code Comments, Docstrings and TODOs

Code says what it does; comments earn their place by saying what the code cannot: why, constraints, consequences and surprises. A useless comment is noise, and a stale one is a lie that doesn't fail the build.

`technical-review` and `refactor` flag bad comments in a change or structure. This module covers where comments are **missing**, where public interfaces need docstrings, and how to keep them honest. Follow the project's own conventions and language idioms first; some ecosystems expect a docstring on every public symbol (and generate reference from them), others expect almost none.

## Comments worth writing

- **Why, not what:** the reason for a non-obvious choice, with the alternative that was rejected.
- **Invariants and preconditions:** ordering requirements, thread-safety, "must be called after X", units, ranges, ownership of resources.
- **Workarounds:** the external bug or limitation, a link to the issue, and the condition under which it can be removed.
- **Business and legal rules:** the policy behind a constant or branch, and who owns the decision ("limit is contractual, not technical").
- **Performance decisions that look wrong:** what was measured and why this path was chosen (`perf-check` for the measurement).
- **Security-relevant behaviour:** why a check is deliberately placed or skipped; what an attacker would try.
- **Non-obvious algorithms:** the source (paper, spec, RFC) and the idea, in a sentence.
- **Regexes, bit twiddling, magic numbers:** what they match or mean, with an example, or a named constant instead.
- **Public API behaviour not visible in the signature:** side effects, errors, units, nullability, performance characteristics, stability.

## Docstrings and doc comments for public interfaces

Needed where other people call the code without reading it: library exports, public module boundaries, shared internal packages.

Include what the signature can't say: purpose in a sentence, constraints on inputs, what is returned (units, empty vs null), errors or exceptions, side effects, an example for anything non-trivial. Skip parameter lists that only restate names and types, unless the project's tooling requires them.

Check:
- Do the exported/public symbols have docs? Is the public/private boundary explicit (exports, naming, visibility)?
- Do docstrings match the current signature and behaviour (parameters renamed, behaviour changed)?
- Is generated reference built and published, and does it show the intended public surface?
- Are types carrying information (`Duration`, `UserId`) that would otherwise need prose?

## Leads, not rules

Grep patterns find candidates; read the code before reporting:

- Exported functions or classes with no doc comment in a library or shared package.
- Numeric literals, regexes and sleeps with no name or comment. Expect noise: ports, HTTP statuses and array indices are fine.
- Type-escape hatches (`any`, `unknown` casts, type-ignore pragmas, lint disables, unsafe blocks): each needs a reason on the line or above; many without one is a signal.
- Suppressed test failures or skipped tests with no reason.
- Large commented-out blocks (delete them; history has them).
- Comments referencing removed things (old function names, closed tickets, "temporary" from years ago). Compare with `git log` age.
- TODO/FIXME/HACK/XXX with no context, owner or tracker reference.

## TODO and FIXME hygiene

A TODO is a promise to the next reader. Good ones say what, why it is deferred, and where it is tracked or who knows.

```
// TODO(#234): switch to streaming once the edge runtime supports it; blocked on platform support
```

Report: TODOs older than the project's tolerance with no tracker link (age via `git blame`/`git log`), TODOs describing work that appears done, and FIXMEs on security- or money-relevant code. The remedy is to file the issue, link it, or delete the comment; don't write new TODOs while documenting.

## Not worth a comment

- Restating the line below it; narrating the control flow.
- Docstrings that copy the signature or the function name in prose.
- Banner comments splitting a file into sections (split the file or rename).
- Change history and authorship (version control has them).
- Commented-out code.

When a comment is needed to explain confusing code, consider whether a better name, a small function or a named constant removes the need (`refactor`). Report it that way.

## Language notes

Use each ecosystem's native form so tooling works: JSDoc/TSDoc for JavaScript and TypeScript, docstrings with a declared style for Python, Javadoc for Java and Kotlin, doc comments for Rust (`///`, with examples that run as tests), Go doc comments beginning with the symbol name, XML doc comments for .NET, and so on. Examples inside docstrings that the toolchain executes (Rust doc tests, Python doctest) stay correct automatically; prefer them where the project supports it.

## Write mode

Add comments only where the code or tests prove the reason. Where the why is not discoverable, ask the user or leave a visible `TODO(verify)`. Show a summary of the planned additions by file first; don't comment-spam to raise a coverage number.

## Anti-patterns

- A docstring on every function, most saying nothing
- Comments that contradict the code after a change
- Guessing at intent ("probably because ...")
- Hidden knowledge in commit messages only
- TODOs as a substitute for issues
