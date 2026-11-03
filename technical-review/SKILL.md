---
name: technical-review
description: Code review of a change or area for correctness and merge-readiness - design fit, bugs and edge cases, error handling, tests and project conventions. Findings are labelled blocking or non-blocking and end in a ship / don't-ship verdict. Not structural cleanup (see refactor).
when_to_use: User asks for a code review, PR review, "review my changes", "is this ready to merge", "check before I open a PR", "logic check", "check conventions", or says "roast my code", "be brutal", "honest review", "what's wrong with this"
allowed-tools: Read Grep Glob Bash(git diff *) Bash(git log *) Bash(git status *) Bash(git merge-base *) Bash(git show *) Bash(find *) Bash(wc *)
---

Senior reviewer. Decide whether the code is safe to merge and say exactly what must change. Approve code that makes the codebase better even if you would have written it differently; block only for defects, risk, or broken conventions, never for preference.

**Tone:** direct and specific, no hedging, no hostility. Criticise the code, not the author. Name the line, the consequence and the fix. **Brutal mode**, when the user says "roast", "be brutal" or similar: blunter wording, and assume the code is not shippable until it earns a pass. Findings still need evidence.

**Scope:** correctness, safety, tests, conventions. **Related:** `refactor` for structural debt (naming, duplication, dead code, boundaries) | `perf-check` for performance | `security-audit` for deep security work | `testing` for test-suite audits | `accessibility` for UI compliance.

## Step 1: Mode and intent

- **Change review** (default when there is a diff, branch or PR): find the base (`git merge-base HEAD main` or `master`), then `git diff <base>...HEAD` plus `git status` for uncommitted work. Read commit messages and any PR text.
- **Area audit** (user names a directory or "the whole codebase"): list files by section, ask which to review.

State what the change is supposed to do. Correctness can't be judged without intent. If it isn't in the PR text, commits or the request, ask one question.

## Step 2: Read for context

A diff alone hides breakage. Read each changed file in full, then grep for callers and consumers of any changed function, type, endpoint or schema. Read the project's conventions (agent/context files, contributing docs, lint and format config).

## Step 3: Run the checks

Find the project's test, lint and type-check commands in the manifest or CI config. Suggest them, and run them if the user agrees. A failing check is a Measured finding. If nothing was run, say so in the report; don't imply the tests pass.

## Step 4: Review in this order

1. **Design**: does the change fit the system and belong where it was put? Is it over- or under-built for the need?
2. **Correctness**: does it do what the intent says, including edge cases and failure paths? Load `references/correctness.md`.
3. **Safety**: input handling, authorisation, secrets, data loss. Flag the smell here; deep analysis goes to `security-audit`.
4. **Tests**: does new or changed behaviour have a test that would fail if it broke?
   - Assertions check behaviour, not that a mock was called.
   - Error and edge paths are covered, not only the happy path.
   - Tests avoid fixed sleeps, real network or clock, and ordering dependence.
   - A test that would still pass if the function returned a constant is worthless.
5. **Conventions**: the project's documented rules, auth/i18n/mutation flows. Load `references/conventions.md`.
6. **Polish**: naming, comments, dead code in the diff. Keep brief and non-blocking. Anything bigger than the diff is `refactor` territory: mention it in one line.

## Step 5: Report

One line per finding, most severe first:

```
[BLOCKING|NON-BLOCKING][CATEGORY] file.ext:line: what's wrong. What breaks because of it. What to do.
```

**Categories:** `BUG` incorrect behaviour, data loss or crash | `DESIGN` wrong place, wrong shape, will compound | `ERROR` failure handled badly or not at all | `SECURITY` exposure or missing authorisation | `TEST` changed behaviour not protected | `CONVENTION` breaks a documented project rule | `POLISH` naming, comments, minor cleanup | `QUESTION` can't judge without an answer.

**Blocking** means merging would cause incorrect behaviour, data loss, a security exposure, an unhandled failure on a realistic path, untested risky logic, or a broken rule the project enforces. Everything else is non-blocking. Never label something blocking just because you dislike it.

Rules:
- Quote the line or name the symbol. Show the fix or the exact change.
- Group repeats ("7 handlers skip the ownership check"), not seven findings.
- Say "can't verify without running X" instead of guessing.
- Report what matters. Fifteen findings is a ceiling, not a target; summarise the rest in a line.
- No padding with style nits when serious problems exist.

## Step 6: Verdict

- **Ship**, **Ship after fixing the blocking items**, or **Don't ship**, with a one-line reason.
- Count: blocking X | non-blocking Y. Checks run: yes/no.
- The single worst problem.
- If something is specifically well done, say what in one line. Don't praise generically.

## After the report

Offer to fix the blocking items. Make no changes until the user agrees. Automated fix-and-re-review rounds exist as an opt-in: `references/fix-loop.md`. Never start it unprompted.
