# Logic Check Skill

Systematically verify code logic, flow patterns, and convention adherence to catch common issues before they ship.

## Usage

Invoke with `/logic-check` when:
- Completing a feature and wanting to verify correctness
- Before creating a PR
- After refactoring auth, i18n, or data flow
- Adding new pages, routes, or API endpoints
- A bug was reported and you want to prevent similar issues

## Step 1: Load project conventions

Read `CLAUDE.md`, `.claude/docs/conventions.md` (or `docs/conventions.md`), `README.md`. Identify the project's stated:
- File structure conventions (where actions, queries, types, components live)
- Naming conventions (file names, function names, component names)
- Framework (Next.js App Router, Remix, Express, etc.)
- Auth library in use
- i18n library in use (if any)

These define the rules for Steps 3–6. Do not invent conventions — only check against what the project has documented.

## Step 2: Determine scope

If user specifies a file, feature, or area → check only that. Else check:
- All page/route components
- Middleware file (if any)
- Server actions or API route handlers
- Translation files (if i18n in use)

## Step 3: Auth Flow

Read the middleware file and auth-related files. Check:

**Middleware:**
- Is auth logic in middleware where the framework recommends it? Or where the framework forbids it (e.g., calling auth inside middleware triggers infinite redirects in some Next.js + auth library combinations)?
- Does middleware accidentally restrict routes that should be public?
- Are redirect targets correct and free of circular chains?

**Session handling:**
- Are auth/session checks happening on the server (not client-only)?
- Do protected route handlers verify auth before operating, not just redirect?
- Are redirect URLs after sign-in/sign-out correct?

**Redirect chains:**
- Trace each redirect: does it terminate cleanly or loop back on itself?
- Is there a race between middleware and layout-level redirects?

Flag what framework + auth library you detected so the user can verify the specific pattern is correct for their combination.

## Step 4: i18n (skip if no i18n library detected)

**Translation key parity:**
- List all locale files found (e.g., `messages/en.json`, `messages/fr.json`)
- Compare key sets: any key in one locale missing from another?
- Check nesting parity — same structure at every level, not just top-level keys

**Hardcoded UI strings:**
- Grep JSX/TSX for text nodes that appear to be user-facing UI copy and don't use the project's translation function
- Exceptions: developer-facing text, constants, test fixtures
- Check: form labels, button text, placeholders, error messages, empty state text

**Locale-aware routing:**
- Does the project use a locale-aware router wrapper? If so, check for direct use of the underlying router's navigate/Link instead (bypasses locale prefix)
- Homepage locale redirect: is it applied only to root (`/`) or accidentally to all pages?

## Step 5: Data Flow

**Mutation handlers (server actions or API routes):**
- Try/catch present with proper error handling?
- After a successful mutation: does the handler revalidate/invalidate affected queries or cached paths?
- Auth check before operating on data?
- Input validated against a schema before use?

**Loading states:**
- Do forms disable their submit button / show a spinner during async submission?
- Are optimistic updates consistent with server state on failure?

**Error handling:**
- Are errors surfaced to the user with a meaningful message, or silently swallowed?
- Are all async functions in route handlers inside try/catch?

## Step 6: Convention adherence

Using the conventions loaded in Step 1:

**File placement:**
- Are files in the directories the project's conventions specify?
- Are server actions, queries, and types in the expected locations?

**Naming:**
- Do function, component, and file names match the project's stated conventions?
- Are there inconsistencies within the same module?

**Import patterns:**
- Does the project use a path alias (e.g., `@/`)? Check for relative imports that should use it.
- Are imports grouped correctly (external → internal → types)?

Only report convention violations the project's own docs specify. Don't invent standards.

## Output Format

```markdown
## Logic Check Results

### Critical
- [Auth Flow] file:line — Problem. Fix.

### High
- [i18n] file:line — Problem. Fix.

### Medium
- [Data Flow] file:line — Problem. Fix.

### Low
- [Convention] file:line — Problem. Fix.

### Summary
Total: X | Critical: X | High: X | Medium: X | Low: X
```

Include only the categories that have findings. If a category is clean, omit it or note it as clean in a single line.
