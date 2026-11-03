# UX Microcopy

In-product text. The reader is mid-task: every word is friction, so brevity and clarity beat personality. Search the codebase for similar patterns first (existing errors, empty states, buttons) and match their tone, casing and terminology.

For each item, provide **2 options** unless noted.

## Buttons and links

- 2-4 words, verb first, verb plus object: "Save recipe", "Invite teammate".
- Never "OK", "Submit", "Yes/No". The label should make sense out of context.
- Include counts and targets when it prevents error: "Delete 5 files", not "Delete selected".
- Match the verb to the consequence: "Delete" if permanent, "Archive" or "Hide" if reversible.
- Link text must make sense alone ("View billing history", not "click here").

## Error messages

Formula: **what happened + what to do next**.

- "Couldn't save your changes. Check your connection and try again."
- No blame: "That doesn't look like a valid email", not "You entered an invalid email".
- Be specific: "That email is already registered. Log in instead?" beats "Invalid input".
- Say which field and what format is expected, next to the field.
- No error codes or stack jargon in the message. Put a reference code at the end only if support needs it.
- No humour, "oops" or exclamation marks. The reader is already frustrated.
- Never leave a dead end: always give a next step or a way to reach help.

## Empty states

Three kinds, written differently:

| Kind | Job |
|------|-----|
| First use | Say what will appear here and how to start |
| No results | Say nothing matched, and how to widen or reset the search |
| Cleared or done | Confirm it's finished; don't push new work |

Each option: headline (3-8 words), body (10-20 words), action label (2-4 words). No sad faces, cute filler or "Nothing to see here".

## Forms

- Labels outside the field, always. A placeholder is not a label: it vanishes on typing and fails some screen readers.
- Placeholders for format examples only ("name@company.com").
- Helper text: one short line answering "why do you need this?" or "what format?".
- Mark optional fields rather than asterisking required ones, when most fields are required.

## Confirmation dialogs

- Title states the action: "Delete this project?", not "Are you sure?".
- Body states the consequence and whether it can be undone.
- Buttons mirror the title: "Delete project" / "Keep project", never "OK" / "Cancel".
- Reserve dialogs for destructive or irreversible actions; offer undo instead where possible.

## Tooltips and helper text

One sentence. Answer "what is this?" or "why?", not "how" (that's documentation). No "Please note that".

## Onboarding, success and loading

- Short and actionable: "Add your first project", not "Welcome to the project management experience".
- Disclose progressively; don't explain everything up front.
- Success: confirm what happened, plainly ("Project saved"). No praise ("Great job!").
- Loading: say what is happening if it takes more than a moment ("Importing 240 contacts").
- Permission and paywall states: say what the reader can't do, why, and how to get access.

## Cross-cutting rules

- **One word per concept.** If it's "workspace" once, it's never "project" or "space" elsewhere. Check terminology docs.
- **Casing:** match the codebase (sentence vs title case).
- **Active voice:** "We couldn't save that", not "The save could not be completed".
- **Plain verbs:** "save", "show", not "persist", "display".
- **Cut:** please, just, simply, easily, really, very.
- **Localisation:** don't build sentences by joining fragments; use whole strings with placeholders. Leave room for roughly 30% longer text in other languages.
- **Accessibility:** don't rely on colour or position ("click the red button") to convey meaning. Link alt text and screen reader specifics: use the `accessibility` skill.

## Audit checks

Generic button labels | errors that blame or dead-end | "Something went wrong" with no next step | placeholder used as label | inconsistent terminology or casing | confirmation titles that don't name the action | exclamation marks or humour in errors.

## Present

Group by type (buttons, errors, empty states, dialogs), 2 options each, with a one-line rationale. Include the string's location so the user can map it back to the UI.
