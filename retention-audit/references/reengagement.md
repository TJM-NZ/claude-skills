# Return Triggers and Notifications

People come back because something relevant happened, because a routine reminds them, or because the product is part of how they work. Notifications can serve all three; badly used they train users to mute or uninstall. The test for every message: **is it useful to this person at this moment?**

## Search patterns

```bash
# Notification infrastructure
grep -rniE "notification|push|fcm|apns|onesignal|expo-notifications|webpush|web-push|sendgrid|postmark|ses\b|mailgun|resend|twilio|braze|customer\.io|klaviyo|mailchimp|iterable" package.json pyproject.toml requirements*.txt Gemfile pubspec.yaml build.gradle* Podfile 2>/dev/null | head
grep -rnE "sendNotification|send_notification|notify\(|sendPush|sendEmail|send_mail|sendSms|queue.*(email|notification)|template" --include="*.ts" --include="*.js" --include="*.py" --include="*.rb" --include="*.go" --include="*.kt" --include="*.swift" . | grep -v node_modules | head -40
# Frequency control, quiet hours, preferences
grep -rniE "frequency|cap\b|max_per|rate.?limit|quiet.?hours|do.?not.?disturb|digest|batch|throttle|preference|unsubscribe|opt.?out|opt.?in|consent|notification.?settings|mute|snooze" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.py" --include="*.rb" --include="*.sql" --include="*.prisma" . | grep -v node_modules | head -30
# Lifecycle and lapsed-user logic
grep -rniE "last.?(seen|active|login)|dormant|inactive|lapsed|churn|win.?back|re.?engage|drip|welcome.?(email|series)|reminder|abandon(ed)?.?(cart|checkout)|trial.?(ending|expir)" --include="*.ts" --include="*.js" --include="*.py" --include="*.rb" --include="*.sql" --include="*.prisma" . | grep -v node_modules | head -30
# Personalisation in templates
grep -rnE "\{\{\s*(user|name|first_?name|actor|item|title)|\$\{(user|name|actor)" --include="*.html" --include="*.mjml" --include="*.hbs" --include="*.liquid" --include="*.ejs" --include="*.tsx" . | grep -v node_modules | head -15
```

## Checks

### Inventory every message
List each notification and email: trigger, channel (push, email, SMS, in-app), audience, content, frequency, how it can be stopped. Classify each:
- **Transactional / service** (receipt, security alert, password reset, a requested update): expected, essential, not marketing.
- **Relevant event** (someone replied, a task is due, a price you watch changed): tied to something that happened to this user.
- **Routine reminder** the user set up or clearly expects.
- **Digest** (summary replacing many individual messages).
- **Promotional / re-engagement** (we miss you, new feature): the riskiest class; needs consent and restraint.

Messages with no identifiable user benefit are `NOISE`.

### Relevance and personalisation
- The content names the real event, person and item ("Sam commented on 'Q3 plan'") rather than a generic prompt ("You have new activity"). Generic templates trained into every message teach people to ignore all of them.
- Targeting uses behaviour (what this user cares about, did and didn't do), not only time since signup.
- The message leads directly to the thing it mentions (deep link to the item), with the user's state preserved (`workflow-audit/navigation.md`).
- Send time respects the user's timezone and quiet hours.

### Frequency, batching and fatigue
- A **global frequency cap** across all message types and channels, not just per template: independent features each sending "just one" add up.
- **Batch and digest** high-volume events (many likes, comments, updates) rather than one message each; collapse duplicates.
- **Suppression rules:** don't send a reminder for something already done; don't send re-engagement to someone who just returned; stop sequences when the goal is met.
- **Escalation limits:** a fixed number of reminders, with decreasing frequency, then stop (for example, abandoned-checkout or lapsed-user sequences end rather than continue forever).
- Measure per-message-type open/tap and, more importantly, **opt-out, mute, uninstall and complaint rates**. A message type with a high opt-out rate is costing more than it earns. Without this tracking, report `BLIND`.

### Control and consent
- Users can choose **by category and channel** (a preference centre), not only all or nothing; muting one noisy type shouldn't force turning off everything, including important alerts.
- One-click **unsubscribe** for email; honoured promptly; list-unsubscribe headers for bulk email.
- Consent for promotional messages is recorded (what, when, how); defaults for non-essential channels are opt-in where the law requires it (see `manipulation-compliance.md`).
- Push permissions are requested in context (`activation.md`); the app works when denied, and offers a route to re-enable.
- Transactional and security messages are distinguished from marketing in both content and settings.
- Respect platform rules for notifications and for email deliverability (authentication records, complaint thresholds); verify current requirements with the platform and mail providers.

### Lapsed and returning users
- **Define lapsed** relative to the product's natural frequency (a week for a daily tool, many weeks for an occasional one), and record `last_active` in a way that reflects real use, not just login.
- A **win-back path** exists and is proportionate: one or two useful messages (what changed, what's waiting for them, how to pick up), not a drumbeat. Stop after a defined point and treat silence as a signal to leave them alone.
- **Returning users** get context: what changed since they left, their saved work, the shortest route to the thing they last did.
- **Cancellation and downgrade** flows are a retention moment: ask why (optional), offer pause or a cheaper plan where it helps the user, and make completing the cancellation easy (`manipulation-compliance.md`).
- Account deletion, data export and "close my account" paths work, and sunset policies for inactive accounts are communicated.

### Triggers beyond notifications
Not every return is a message. Check:
- **Habit anchors:** the product sits in a routine (a weekly review, month-end, a morning check) and supports it (calendar integration, widgets, shortcuts, saved views).
- **Shared work:** invitations, mentions, assignments and shared artefacts bring people back when others act.
- **Content or data that changes:** a reason to look (new items, progress, price changes) that the user can choose to follow.
- **Search and discoverability:** easy re-entry from a bookmark, an app icon or a home-screen widget to the last state.

### Operational hygiene
- Messaging is queued and idempotent (no duplicates on retry; `workflow-audit/backend-workflows.md`).
- Failures, bounces and unsubscribes feed back to suppression lists.
- Templates are tested across clients, accessible (text alternatives, contrast; `accessibility`) and localised where users are.
- Staging and test environments cannot send to real users.

## Anti-patterns

- A single generic template for every event
- No global cap: every team ships its own reminder
- Reminder sequences with no end, or sent after the task is done
- All-or-nothing notification settings
- Promotional pushes with the same priority and sound as security alerts
- "We miss you" campaigns to users who never reached first value
- Measuring open rate while ignoring opt-outs and uninstalls
- Making cancellation harder than signup
