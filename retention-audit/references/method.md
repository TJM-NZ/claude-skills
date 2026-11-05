# Method: Product Model, Evidence, Frameworks

## Start with the product's natural frequency

Retention means different things by product type. Decide which applies before judging anything:

| Pattern | Examples | What "retained" looks like | Mechanics that fit |
|---------|----------|---------------------------|--------------------|
| **Daily habit** | Messaging, social, language practice, fitness logging | Frequent short sessions | Triggers, streaks, social proof, progress |
| **Weekly routine** | Task and team tools, budgeting, meal planning | Regular scheduled use | Digests, reminders tied to the routine, shared work |
| **Event-driven** | Banking, travel, insurance, tax, utilities | Present when the need arises, trusted in between | Timely alerts, reliability, easy re-entry; not streaks |
| **Project-based** | Design tools, builders, one-off services | Returns for the next project | Saved work, templates, "pick up where you left off", occasional prompts |
| **Collaborative** | Anything with teams | Others bring you back | Invitations, mentions, shared artefacts |
| **Subscription value** | Content, tools you pay for | Continued value over the billing period | Value delivered and visible before renewal |

A product used twice a year with a daily streak is a `MISFIT`. Ask the owner what a good user does and how often; if unknown, infer from the domain and state the assumption.

## Retention should serve the user

Prefer retention created by **value**: the product keeps working, gets better with use (saved history, personalisation, shared content), and reminds people when something relevant happens. Be suspicious of retention created by **obstruction** (hard to cancel, hard to export, confusing settings) or **pressure** (loss framing, false urgency, guilt, fear of missing out). Part of the audit is telling these apart: see `manipulation-compliance.md`.

A useful test for any mechanic: *would the user, told exactly how it works and why it's there, endorse it?*

## Evidence and numbers

- **No invented benchmarks.** Statistics such as opt-out rates after N messages, lift from streaks, tour completion by step count, or churn in the first days appear widely without sources and vary by product, audience and platform. Don't repeat them. Say what to measure and compare against the product's own history.
- Real data beats code reading. Ask for: activation rate, retention curves by cohort (day 1, 7, 30 for daily products; week 1, 4, 12 for weekly ones), churn reasons, cancellation survey, notification opt-in and opt-out rates, support themes. Cohort retention curves that flatten indicate a retained core; curves heading to zero indicate no durable value.
- Correlation is not cause. Behaviours that correlate with retention (inviting a teammate, completing a profile) may be effects of already being engaged. The test of an activation metric is whether *raising* the share of users who reach it raises retention, which needs an experiment.
- Label findings Observed, Evidenced or Hypothesis, and attach a way to measure to every Hypothesis.

## Frameworks are lenses, not laws

The Hook model (trigger, action, variable reward, investment) is a popular design framing and a useful checklist for loops; it is a practitioner model rather than established science, and it describes habit-forming products without asking whether they should be. Use it to organise questions, alongside simpler ones: Does the user reach value fast? Is there a reason to return? Is returning easy? Is the product honest about what it does? Prefer first-party evidence and established research on behaviour (for example, timely, relevant prompts and reduced friction) to catchphrases.

## Reading the code

Code shows which mechanics exist and how they behave, not whether they work. Useful signals:

- Analytics events: is there an activation event, funnel step events, and a retention-relevant "core action" event? Are cancellations and notification opt-outs recorded?
- Notification code: triggers, templates, targeting, frequency caps, quiet hours, preference centre, unsubscribe handling.
- Lifecycle jobs: welcome sequences, lapsed-user flows, renewal reminders.
- Subscription/billing code: cancellation path, pause/downgrade options, refunds, renewal notices.
- Empty states, onboarding components, checklists, templates and sample data.
- Settings: can users control notifications, export data, delete the account?

A feature flag defaulting to off, or a mechanic implemented but never reachable, is also a finding.

## Reporting rules

- Lifecycle stage first, then the file or component.
- Distinguish "missing and should exist for this product" from "missing and shouldn't".
- Pair every recommendation with how to measure it; recommend small experiments for Hypotheses.
- Separate **retention improvements** from **compliance or ethics risks** in the report; they have different owners and urgency.
- Where a recommendation is a product or ethics call (removing a streak, simplifying cancellation, defaulting autoplay off), present the trade-off and let the owner decide.
