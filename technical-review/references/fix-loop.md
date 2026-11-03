# Fix Loop (opt-in)

Repeated rounds of: fix findings, verify, commit, re-review with a fresh agent. Only run when the user explicitly asks for it. It changes files and creates commits, so every precondition below must hold.

## Preconditions

1. The user asked for a loop and gave (or accepts defaults for):
   - **Section** to review
   - **Severities** to fix: `BLOCKING` | `BLOCKING + NON-BLOCKING` | specific categories
   - **Max iterations**: default 3, ceiling 10
2. Working tree is clean, or the user confirms the uncommitted changes may be included.
3. Current branch is **not** the default branch (`main`/`master`). If it is, ask to create a branch first.
4. A test command exists and passes **before** starting. If there are no tests, say so and get explicit confirmation to proceed without that safety net, or stop.

## Each iteration

1. **Review** the section (Steps 1-6 of the main skill) and select findings matching the chosen severities.
2. **Fix** them with edits. Re-read each file before editing. Skip anything needing cross-file design judgement, and note each skip with a one-line reason.
3. **Verify:** run tests, lint and type check.
   - If anything fails: revert this iteration's changes (`git restore` the files touched), report what failed, and **stop the loop**.
4. **Commit:** stage only the files changed, message `review(loop N/MAX): fix <severities> in <section>`. Never amend, force-push or touch the default branch.
5. **Re-review** with a fresh agent (a new agent, not a fork) if N < MAX:

   > You are continuing a technical-review loop. Invoke the `technical-review` skill. Pre-selected, skip the scope questions:
   > - Section: [section]
   > - Loop: yes, severities: [severities], iteration [N+1] of [MAX]
   > - Preconditions already confirmed by the user.

## Stop conditions

- No findings left in the chosen severities.
- Max iterations reached.
- An iteration made no changes (avoid spinning).
- A verification step failed.

## Final report

Iterations run | commits created (`git log` range) | findings fixed | findings skipped with reasons | checks status at the end | remaining findings, if any.
