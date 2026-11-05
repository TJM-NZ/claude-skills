# Habit, Progress and Social Mechanics

Mechanics are tools. Each helps some products and harms others. For each one found (or considered), ask: does it fit this product's natural frequency (`method.md`), does it give the user something real, and what happens when it goes wrong?

## Search patterns

```bash
# Streaks, progress, rewards
grep -rniE "streak|current_streak|longest_streak|freeze|grace|badge|achievement|level|xp\b|points|leaderboard|reward|milestone|progress(_bar)?|profile.?(strength|completeness)" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.py" --include="*.rb" --include="*.sql" --include="*.prisma" --include="*.dart" --include="*.swift" --include="*.kt" . | grep -v node_modules | head -30
# Social graph and proof
grep -rniE "follow(er|ing)?s?\b|friend|connection|invite|referral|share|like(s|d)?\b|reaction|comment|mention|reply|react|karma|reputation|feed|timeline|recommend" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.py" --include="*.rb" --include="*.sql" --include="*.prisma" . | grep -v node_modules | head -40
# Investment: user-created content and data
grep -rniE "history|saved|favorite|bookmark|collection|library|playlist|workspace|project|draft|template|custom|preference|personali[sz]|import|export" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.py" --include="*.sql" --include="*.prisma" . | grep -v node_modules | head -30
# Feeds, ranking, discovery
grep -rniE "rank|score|algorithm|for.?you|explore|discover|trending|popular|suggest|recommend|chronological|sort" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.py" --include="*.sql" . | grep -v node_modules | head -20
```

## Mechanics and when they fit

### Progress and mastery
Showing the user how far they have come (checklists, completion bars, skill levels, history of results) rewards effort with information and suits learning, fitness, finance and setup flows. Check progress reflects **real accomplishment** and doesn't stall or reset arbitrarily; "profile 60% complete" bars that ask for irrelevant fields are manufactured progress. `MISFIT` for products where no meaningful progress exists.

### Streaks and daily goals
A streak counts consecutive periods of use and can motivate frequent, short, valuable behaviours (practice, journaling, exercise). They also create anxiety, reward gaming and churn when broken. Fit only when the product's natural frequency is daily or near it and the behaviour itself benefits the user.
- Define the period and timezone clearly; handle travel, illness and outages.
- Provide **grace**: freezes, repairs or rest days, so a miss isn't total loss.
- Don't send guilt or loss-framed messages ("you're about to lose your streak!") by default; if used, make them opt-in and calm.
- Don't attach streaks to products with weekly, monthly or event-driven use.

### Rewards and variability
Surprising, relevant discoveries (new content, a recommendation that fits, a note from a friend) bring people back because they are worth seeing. Unpredictable reward schedules designed purely to extend sessions, with no user benefit, belong in `manipulation-compliance.md`. Check:
- Is the content or reward actually relevant, or random?
- Can the user see their own history and find things again (not only a stream that disappears)?
- Chronological or user-chosen views are available where users depend on completeness (following, work updates).

### Social features
Social mechanics only matter if the product's value involves other people. Check:
- **Network seeding:** a new user can quickly connect to people or communities (invites, contact import with consent, suggestions, public content to follow). An empty network has no value (`activation.md`).
- **Social proof and feedback:** responses to a user's contributions (reactions, replies, views) reach them in a timely, batched, relevant way; contributors learn their effort mattered.
- **Reciprocity and mentions:** people are brought into conversations and shared work they care about.
- **Invitations and referrals:** inviting is easy at the moment of value (after a success, when collaboration helps), explains the benefit to the invitee, and doesn't spam contacts or pre-check boxes that message everyone. Referral incentives are disclosed and not misleading.
- **Safety and moderation:** reporting, blocking, muting, and moderation tools exist before growth features; harassment drives away exactly the users you want to keep. For features reaching minors, see `manipulation-compliance.md`.
- **Visible identity and reputation** reward good contribution without inviting gaming (rate limits, quality signals).

### Investment and switching cost
Users stay more willingly when their history, content, settings and relationships make the product more valuable to them over time (saved projects, libraries, templates, learned preferences, connections).
- Is the accumulated value **visible** to the user (a "your year in..." summary, library counts, history), so they see what they have built?
- Does the product **use** the investment to improve itself (suggestions from history, quick re-entry)?
- **Ethical limit:** retention should come from this value, not from trapping data. Investment must be **portable**: export in a usable format, a working account deletion path, and no obstruction in cancellation. Lock-in by obstruction is `LOCK-IN` and carries regulatory exposure (`manipulation-compliance.md`).

### Collaboration and team products
Retention comes from other people depending on the work: shared workspaces, assignments, comments, approvals, integrations with other tools. Check onboarding encourages inviting teammates when it adds value, that invitations land well, and that the product remains valuable to a solo user until others join.

### Recommendation, discovery and ranking
Ranking should aim at what the user finds valuable, with controls: feedback ("not interested"), the ability to see a non-personalised or chronological view, and transparency about why items appear. Optimising purely for time-on-site can conflict with user wellbeing and, for large platforms, regulation.

### Measure each mechanic
For each mechanic, name the metric it should move (return rate, sessions per week, completion, invites accepted) and whether it is measured. A mechanic that exists but isn't measured is `BLIND`; remove those that don't move anything. Prefer small experiments with a holdout group to adding more mechanics.

## Anti-patterns

- Streaks on an event-driven or infrequent product
- Streak loss messages with no grace or recovery
- Progress bars that measure nothing meaningful
- Leaderboards and points where cheating or discouragement is likely
- Social features with no moderation or blocking
- Invitation flows that email the whole address book
- Investment that can't be exported
- Adding mechanics because competitors have them
