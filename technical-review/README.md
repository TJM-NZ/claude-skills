# Technical Review

Code review of a change or an area, focused on whether it is correct and safe to merge. Findings are labelled blocking or non-blocking and end in a ship / don't-ship verdict.

## Modes

- **Change review** (default): reviews the diff against the base branch, reads callers of what changed, and judges it against the stated intent.
- **Area audit**: reviews a chosen directory or the whole codebase.

## What it checks, in order

1. **Design**: fits the system, right place, right size
2. **Correctness**: intent match, edge cases, async and concurrency, idempotency (`references/correctness.md`)
3. **Safety**: authorisation, input handling, secrets (flags the smell; `security-audit` goes deeper)
4. **Tests**: changed behaviour is protected by assertions that can fail
5. **Conventions**: the project's documented rules, plus auth, mutation and i18n flows (`references/conventions.md`)
6. **Polish**: naming, comments, dead code in the diff, non-blocking

It also suggests the project's test, lint and type-check commands and says plainly when nothing was run.

## Output

```
[BLOCKING|NON-BLOCKING][CATEGORY] file.ext:line: what's wrong. What breaks. What to do.
```

Categories: `BUG` `DESIGN` `ERROR` `SECURITY` `TEST` `CONVENTION` `POLISH` `QUESTION`.

Ends with a verdict (Ship / Ship after fixing the blocking items / Don't ship), counts, and the single worst problem.

## Tone

Direct and specific by default, about the code, never the author. Say "roast my code" or "be brutal" for blunter wording and a skeptical starting position.

## Fix loop (opt-in)

`references/fix-loop.md`: repeated fix, verify, commit and re-review rounds. Only on explicit request, on a non-default branch, with passing tests before starting, and it stops on the first failed check.

## Related

`refactor` (structural debt) | `perf-check` | `security-audit` | `testing` | `accessibility`
