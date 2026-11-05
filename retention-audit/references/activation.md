# Activation and Onboarding

Most lost users are lost before they get value. Activation is the point where a new user first experiences what the product is for. The job is to make that point easy to reach, clear, and measured.

## Search patterns

```bash
# Onboarding and first-run flows
grep -rniE "onboard|welcome|first.?run|getting.?started|setup.?(wizard|flow)|tour|walkthrough|checklist|intro|activation|aha" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.vue" --include="*.svelte" --include="*.py" --include="*.dart" --include="*.swift" --include="*.kt" . | grep -v node_modules | head -40
# Analytics: which events exist
grep -rnE "track\(|trackEvent|analytics\.(track|capture|identify)|posthog\.capture|mixpanel\.track|amplitude\.(track|logEvent)|gtag\(|logEvent\(|segment" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.py" --include="*.dart" --include="*.swift" --include="*.kt" . | grep -v node_modules | head -40
# Permission prompts and early asks
grep -rniE "requestPermission|Notification\.requestPermission|requestAuthorization|permission|contacts|camera|location.*(request|prompt)|allow notifications" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.swift" --include="*.kt" --include="*.dart" . | grep -v node_modules | head -20
# Empty states, templates, sample data
grep -rniE "empty.?state|no (items|results|data|projects)|get started|create your first|sample data|template|seed|demo" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.vue" --include="*.svelte" . | grep -v node_modules | head -30
# Signup requirements
grep -rniE "sign.?up|register|create.?account|email.?verif|verify.?email|phone.?verif|captcha|credit.?card|payment.?method" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.vue" --include="*.py" . | grep -v node_modules | head -25
```

## Checks

### Define first value for this product
State in one sentence what a new user must do or see to understand the product's worth ("sends a first invoice", "sees their spending categorised", "gets a first useful answer"). If the owner or the repo can't state it, that is the first finding (`BLIND` or `NO-VALUE`): nothing downstream can be optimised without it. Prefer a behaviour that shows value delivered, not one that shows setup completed.

### Time and steps to first value
Walk the path from landing to first value as a new user and count screens, fields, decisions and waits.
- Remove or defer anything not needed for first value: account creation before the product can be tried (consider letting people try first and capture the account when there is something to save), profile fields, optional verification, plan selection, long tours.
- Required verification (email, phone) that blocks all use is a leak; let people in with limited capability while it completes, unless the risk requires otherwise.
- Payment details before value need a reason (and clear trial terms; see `manipulation-compliance.md`).
- Steps that wait on others (invites, approvals, imports) need an interim experience; first value shouldn't depend on another person responding.

Whether a step is worth its cost is measured by drop-off at that step; report it as a Hypothesis with the measurement unless data is supplied.

### Ask for permissions after value
Notification, location, contacts, camera and tracking permissions asked on first launch, before the user knows why, are likely to be refused, and some platforms make a refusal hard to reverse. Ask in context, at the moment the benefit is clear ("Get a reminder before this bill is due?"), explain the benefit, and offer a way to decline that leaves everything working. Use a pre-prompt of your own before the system prompt so a "not now" doesn't burn the one-time system dialog.

### The first experience is not empty
A new user's screens have no data. Check each key screen for a designed empty state:
- says what this place will contain and why it matters,
- offers the single next action (create, import, connect),
- offers shortcuts to a populated experience: templates, sample data or a demo project, import from another tool, or suggested content,
- for products whose value depends on other people (feeds, messaging, collaboration), seeds the network: invite flow, contact import with consent, suggested connections or communities. An empty feed with no way to fill it is a `COLD` finding.

A blank page or a table with only column headers is a finding.

### Onboarding style
- **Guide by doing:** a checklist or contextual hints that appear when the user reaches the relevant screen beat a long up-front slideshow, which most people skip. Keep any tour short, skippable and re-openable.
- **Personalise cheaply:** one or two questions that change what the user sees (role, goal) are worth it if the answers actually change the experience; otherwise remove them.
- **Show progress and a next step** (a checklist with items that complete as the user acts); avoid hiding the product behind a mandatory sequence.
- Don't gate the core product behind finishing onboarding.

### Measure activation
- An **activation event** is tracked with a consistent name and properties, fired when first value happens (server-side where possible, so it can't be lost to ad blockers).
- A funnel exists: landed, started signup, signed up, first-session core action, activation, second session. Drop-off per step is visible.
- Identify behaviours that predict retention in the product's own cohorts, then test whether pushing people toward them helps; correlation alone can mislead (`method.md`).
- Cohort retention is reviewable by signup week and acquisition source.
- Without these, report `BLIND` and make adding the events the first recommendation; many other recommendations are Hypotheses until measured.

### Second session
A successful first session is not retention. Check what brings the user back after first value: a saved result worth revisiting, a scheduled or triggered reminder with a reason (`reengagement.md`), an invitation, or a clear "next step" at the end of the first session. A first session that ends without a reason to return is a `LEAK`.

### Returning users
A user who returns after days should land where they left off, see what changed, and have the next action obvious. Generic home screens that ignore history, or repeated onboarding for returning users, are findings (`workflow-audit/navigation.md` for return-to behaviour).

## Anti-patterns

- Account wall, plan picker, payment and a tour before the product shows anything
- Permission prompts on first launch with no explanation
- Seven-screen carousel that's skipped by default
- Blank screens and empty tables for new users; empty feeds with no way to fill them
- No activation event, or an event that measures setup rather than value
- Onboarding that is the same for everyone and for returning users
- Optimising a metric that correlates with retention without testing that it causes it
