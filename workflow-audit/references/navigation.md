# Navigation, Routing and Guards

How a person moves between screens and pages, and what happens at the edges.

## Search patterns

Adapt names to the framework (see `frameworks.md`).

```bash
# Route definitions
grep -rnE "createBrowserRouter|<Route\b|path:\s*['\"]/|routes?\s*=|urlpatterns|path\(|re_path|@(Get|Post|RequestMapping)|app\.(get|post|use)\(|router\.(get|post)|Route::|resources? :|get ['\"]/|\.route\(" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.vue" --include="*.py" --include="*.rb" --include="*.php" --include="*.java" --include="*.go" . | grep -v node_modules | head -50
find . \( -path "*/app/*" -o -path "*/pages/*" -o -path "*/routes/*" \) \( -name "page.*" -o -name "layout.*" -o -name "route.*" -o -name "+page*" -o -name "+layout*" -o -name "index.*" \) -not -path "*/node_modules/*" | head -50
# Navigation and redirects
grep -rnE "navigate\(|router\.(push|replace|back)|redirect\(|<Link\b|<NavLink|href=|window\.location|location\.(href|assign|replace)|history\.(push|replace|back)|goto\(|Navigator\.|startActivity|performSegue|HttpResponseRedirect|redirect_to|res\.redirect|Redirect\(" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.vue" --include="*.svelte" --include="*.py" --include="*.rb" --include="*.php" --include="*.swift" --include="*.kt" . | grep -v node_modules | head -60
# Guards and auth gates
grep -rnE "middleware|requireAuth|PrivateRoute|ProtectedRoute|beforeEach|canActivate|login_required|authenticate_user!|before_action|useAuth|useSession|getServerSession|isAuthenticated|guard" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.vue" --include="*.py" --include="*.rb" --include="*.php" . | grep -v node_modules | head -40
# Return-to after login
grep -rniE "returnTo|return_to|callbackUrl|redirectTo|redirect_uri|next=|continue=|from=" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.py" --include="*.rb" . | grep -v node_modules | head -15
# Error / not-found / empty handling
grep -rniE "not.?found|404|error\.(tsx|vue|svelte)|ErrorBoundary|errorElement|empty.?state|no results|nothing here" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.vue" --include="*.svelte" . | grep -v node_modules | head -20
```

## Checks

### Every journey step is reachable, and every screen leads somewhere
- **Dead ends:** a screen with no next action: a confirmation with no link on, an error with no retry or home path, an empty state with no way to create the first item, a terminal state (`cancelled`, `expired`) with no explanation.
- **Orphan screens that users can reach:** pages linked from emails, old bookmarks or search, but not from the app (they exist; they just aren't connected). Unreachable code with no inbound path is `refactor`'s dead code.
- **Missing screens:** the journey assumes a state the UI can't show (a failed payment, a pending review, an expired invite, a rejected upload).

### Redirects and loops
- Trace redirect chains: A to B to C where A could go straight to C. Collapse them.
- Look for loops: guard sends logged-out users to `/login`, login sends users without a profile to `/onboarding`, onboarding requires a verified email, verification link requires login. Draw the conditions as a small table of (state, destination) and check each cell leads *forward*.
- **Order of guards:** auth before onboarding before role checks; a user in state X always has exactly one destination.
- Redirect targets are not built from raw user input (open redirect, `security-audit`); validate to a same-site allowlist.

### Return-to and deep links
- A logged-out user following a deep link (an email, a shared URL, a notification) ends up at that destination after login/signup, not at home.
- Post-action destinations make sense: after creating something, show it; after deleting, return to the list with a confirmation; after cancelling a form, return where the user came from.
- The URL reflects the state that matters (selected item, filters, tab, step), so refresh, back, share and bookmark work. State kept only in memory means refresh resets the journey.
- Links and notifications from the product land on the right screen with the right data loaded, including when the app is cold-started (mobile deep links).

### Back button and history
- Back returns to the previous meaningful screen, not to an intermediate redirect, a transient "processing" page, or the same page. Use `replace` rather than `push` for redirects and transitions the user shouldn't revisit.
- Multi-step flows keep step in the URL or history so back moves one step and doesn't abandon the flow.
- After a successful POST, redirect (post/redirect/get) so refresh and back don't resubmit.
- Modals and drawers that represent navigable state can be closed with back and reopened with a link, where it makes sense.

### Guards are consistent and centralised
- The same permission check repeated in many pages will drift. One route-level guard, middleware or layout does it once. Report as a finding only if the copies already **disagree** or a page is missing the check; otherwise it's `refactor`'s duplication.
- **Client guards are UX, server checks are security.** Hiding a route in the router isn't access control (`security-audit`); but the UX should still explain denial instead of showing a blank.
- Role- and state-dependent navigation shows only what the user can do, and what's hidden has an explanation or an upgrade path where relevant.

### Entry points and redundancy
- The same action started from several places should lead to the *same* flow, not three variants with different steps and validations. List all entry points to each core action (button, menu, shortcut, email, empty state) and confirm they converge.
- Two screens that do nearly the same job, old and new versions coexisting, or settings reachable from several menus with different options: pick one and redirect the others.
- Steps that ask for information the product already has (email again after login, address entered at cart and again at checkout) or can't use. Count the fields and screens between intent and completion; each needs a reason.

### Step counts and friction
For the main journeys, count the steps and decisions between intent and first value. Flag steps that add no value to the user or the business: forced account creation before the user sees anything, confirmation screens for reversible actions, multi-page forms that could be one, repeated login prompts. Whether a step is *needed* is a product decision; report the cost and let the owner decide.

### Errors, empty and loading states as part of the flow
- Each key step has a defined pending, success, empty and failure outcome, with a way forward (retry, edit, contact, go back) that doesn't discard input.
- Not-found and permission-denied screens link somewhere useful.
- Long operations show progress and can be left and resumed (`backend-workflows.md`).
- Global error boundaries/pages exist and aren't a dead end.

### Mobile and multi-surface notes
App links, notification taps, cold start vs warm start routing, and state restoration after the OS kills the app are all part of the journey. Web-to-app handoffs and email links must land on the intended screen on each surface.

## Anti-patterns

- Redirect chains and loops between onboarding, verification and auth
- Login that drops the deep link, so users restart from home
- Wizard state only in component memory: refresh loses everything
- Success pages with no next step; error pages with no retry
- The same action implemented three ways from three entry points
- Back button re-triggering a submission or landing on a redirect page
- Guard copy-pasted into pages, with one copy missing or different
- Asking for information the system already holds
