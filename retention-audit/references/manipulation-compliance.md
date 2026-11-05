# Manipulative Design and Compliance

Some designs raise engagement by working against the user's interest or autonomy. They are an ethical liability and, increasingly, a legal one. This module separates retention that earns its place from retention that obstructs, pressures or deceives.

**This is not legal advice.** Laws differ by country, user group and product, and several are changing. Flag exposure, cite the regime to check, and recommend confirmation with a qualified lawyer. Verify current status of any rule named here before relying on it.

## Search patterns

```bash
# Cancellation, subscription and trials
grep -rniE "cancel|unsubscribe|downgrade|pause|trial|auto.?renew|renewal|subscription|billing|refund|delete.?account|close.?account|export" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.vue" --include="*.py" --include="*.rb" --include="*.php" --include="*.html" . | grep -v node_modules | head -40
# Infinite scroll, autoplay, endless feeds
grep -rniE "infinite.?scroll|loadMore|load_more|IntersectionObserver|autoplay|autoPlay|auto_play|play.?next|next.?episode|endless" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.vue" --include="*.dart" --include="*.swift" --include="*.kt" . | grep -v node_modules | head -20
# Urgency, scarcity, social-pressure copy and timers
grep -rniE "only [0-9]+ left|hurry|limited time|expires in|countdown|last chance|don.?t miss|you.?ll lose|are you sure you want to leave|people are viewing|just (bought|signed)|streak" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.vue" --include="*.html" --include="*.json" . | grep -v node_modules | head -25
# Pre-checked options, defaults that favour the business
grep -rniE "defaultChecked|checked\s*=\s*\{?true|defaultValue.*(true|opt)|marketing.*(true|default)|newsletter.*(true|checked)" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.vue" --include="*.html" . | grep -v node_modules | head -15
# Age and minors
grep -rniE "age|birth|dob|minor|child|parental|guardian|under.?1[3-8]|coppa|kids?" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.py" --include="*.sql" --include="*.prisma" . | grep -v node_modules | head -15
# Data export / deletion
grep -rniE "data.?export|download.?(my )?data|portability|delete.?(my )?(account|data)|erase|gdpr|dsar" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.py" . | grep -v node_modules | head -15
```

## Checks

### Subscription, trial and cancellation
Treat the cancellation path as part of the product's honesty.
- **Symmetry:** cancelling is about as easy and discoverable as signing up, through the same channel (online signup means online cancellation). Count steps; a phone call, chat, mailed letter or buried settings page for an online signup is `DARK`.
- No forced detours that block completion: retention offers are fine if skippable in one click; repeated "are you sure" screens, guilt copy, or hidden "continue" links are not.
- **Clear terms before charge:** price, billing period, renewal, trial length and what happens at the end of a trial are shown plainly at signup, with the consent captured; reminders before renewal and trial end where required; easy refunds or pro-rating as the terms promise.
- Offer **pause or downgrade** where it genuinely helps the user.
- Status of rules: the US FTC "click-to-cancel" amendment was vacated by a federal appeals court in July 2025 and the agency's rulemaking on negative option plans has been reopened, so its status needs checking; the Restore Online Shoppers' Confidence Act (ROSCA) and FTC Act section 5 still apply, as do state automatic-renewal laws (California's amended law took effect July 1, 2025) and consumer-protection rules in other regions. Verify current requirements for each market served.

### Endless feeds, autoplay and compulsive-use design
Infinite scroll, autoplay, push-driven loops and variable-reward feeds are under regulatory attention, especially for minors and very large platforms. In the EU, the European Commission issued **preliminary** findings in 2026 under the Digital Services Act that the design of certain very large platforms (infinite scroll, autoplay, push notifications, recommender systems) may breach risk-assessment obligations; these are not final decisions, apply to specific designated services, and the outcome could influence expectations elsewhere. For any product:
- Offer **opt-in** autoplay, with an easy off switch; default the continuous-play loop off where the audience includes children or the content is compulsive by nature.
- Provide natural **stopping points** (end of list, "you're all caught up", session reminders or screen-time controls) instead of only an endless stream.
- Give users **non-personalised or chronological** options and controls over recommendations.
- Don't tune notifications to pull people back at times that disrupt sleep or work; support quiet hours.
- Document the risk assessment for features that target or are likely to reach minors.

### Pressure, deception and friction as tactics
Review the interface for patterns regulators and researchers classify as dark patterns:
- **False urgency or scarcity:** countdown timers that reset, "only 2 left" with no basis, fake viewer counts, fabricated social proof.
- **Confirmshaming:** decline buttons worded to shame ("No thanks, I don't want to save money").
- **Obstruction:** hard-to-find settings, unsubscribe or delete paths, or cancel flows that differ sharply from signup.
- **Sneaking:** pre-checked add-ons or marketing consent, added charges at the end, hidden costs, trial that converts without clear notice.
- **Nagging:** repeated prompts after a clear "no"; no "don't ask again".
- **Misdirection and visual interference:** de-emphasised opt-outs, low-contrast decline links, misleading button hierarchy.
- **Forced action:** requiring unrelated data or consent to proceed.
- **Roach motel:** easy in, hard out.
Report the specific pattern, the screen, and the fix (neutral wording, equal prominence for choices, no pre-ticks).

### Notification and marketing consent
Rules vary by channel and region. Check the product against the regimes that apply to its users, for example:
- **Email/SMS marketing:** prior consent in many regions (EU/UK electronic-marketing rules, Canada's anti-spam law, telephone-marketing rules), opt-out in others (US CAN-SPAM for email, with its own requirements: identification, physical address, a working unsubscribe honoured promptly). Keep proof of consent.
- **Push and in-app:** platform permission rules plus any consumer-law limits on promotional content; honour system-level opt-outs.
- **Tracking and profiling used for targeting:** consent and transparency under data protection law (GDPR and similar); don't use sensitive data to drive engagement.
- Make non-essential messaging **opt-in by default** where the law requires it, with granular preferences and an easy withdrawal.
Treat these as questions for the owner and a lawyer, not conclusions.

### Minors
If the audience includes children or teens (or may reasonably do so):
- Age gating that does something, and data practices appropriate to age; check age-appropriate-design rules where relevant (for example the UK Children's Code; a number of US states have enacted or proposed rules on addictive feeds and minors' accounts, and requirements are evolving, so verify the specific jurisdictions).
- Engagement features (streaks, endless feeds, push at night, social comparison, public metrics) are the ones under the most scrutiny; default them off or softened, restrict notifications at night, and provide parental or self-set limits.
- No dark patterns, targeted promotion or purchase pressure aimed at children.
Flag as `Critical` where engagement mechanics target minors with no safeguards, and recommend legal review.

### Portability, deletion and exit
Users can **export** their data in a usable format, **delete** their account and data (with clear consequences and retention exceptions explained), and **leave** without penalty. Data protection law gives such rights in many regions (for example GDPR access, erasure and portability). Check the controls exist in the product, work end to end, and don't require support tickets for routine requests. Making leaving hard to keep users is `LOCK-IN`.

### Honest metrics and incentives
- Are teams rewarded for time-on-site, sessions or streaks in ways that conflict with user outcomes? Prefer metrics that track value delivered (tasks completed, goals met, successful outcomes) and satisfaction alongside engagement.
- Experiments that improve retention by confusing or tiring users should be caught by measuring complaints, refunds, support contacts and long-term churn, not only short-term conversion.
- Keep a record of why each engagement feature exists and who it serves.

### Reporting
Keep these findings distinct from growth findings. For each: the pattern, where it appears, who is affected, the regime or principle to check, and the fix. Mark `Needs legal review` for anything compliance-dependent. Never present a legal conclusion as fact.

## Anti-patterns

- Online signup, phone-only cancellation
- Pre-ticked marketing or add-ons; trials that convert without notice
- Fake countdowns, scarcity and activity counts
- Streak and autoplay defaults aimed at young users
- "Are you sure?" chains and guilt copy in cancel flows
- Notifications at night to recover engagement
- Data export that doesn't work, or deletion that needs a support ticket
- Success measured only by time spent
