# Retention Audit

Audit of whether a product gives people a reason and a way to come back, and whether it does so honestly. Starts from the product's natural frequency, then checks activation, return triggers and notifications, habit and investment mechanics (social ones only where they fit), and manipulative design and compliance exposure. Replaces `social-audit`.

## Modules

| Module | Covers |
|--------|--------|
| `method.md` | Natural frequency, retention that serves users, evidence rules, frameworks as lenses, reading the code |
| `activation.md` | First value, steps and waits, permissions after value, empty states, defining and measuring activation, second session |
| `reengagement.md` | Message inventory, relevance, frequency caps, consent and control, lapsed and returning users, triggers beyond notifications |
| `mechanics.md` | Progress, streaks, rewards, social features, investment and portability, ranking, measuring each mechanic |
| `manipulation-compliance.md` | Cancellation and subscriptions, endless feeds and autoplay, dark patterns, marketing consent, minors, exit and portability |
| `frameworks.md` | Optional notes: analytics, email and push providers, mobile, billing, community products |

## How it works

1. Establishes what the product is for and how often a good user should return; asks for real retention data if there is any.
2. Detects analytics, notification infrastructure, billing and feature flags.
3. Builds a **lifecycle map** (first visit to cancellation): what the product does, what it measures, where the gaps are.
4. Runs Full, Quick or Targeted scope; judges each mechanic by fit, not mere presence.
5. Reports findings with severity, an evidence level (Observed, Evidenced, Hypothesis), a fix and a metric; compliance risks are kept separate and marked for legal review.

## Principles

- **Fit before features.** Streaks and feeds are wrong for most event-driven products.
- **No invented numbers.** Benchmarks are cited only if supplied or sourced; hypotheses come with something to measure.
- **Retention should be earned by value,** not by obstruction or pressure. The audit asks whether users would endorse each mechanic.
- **Measure before optimising,** and test that a behaviour causes retention rather than merely correlating.
- **Compliance is flagged, not decided.** Rules named in the skill (DSA scrutiny, US auto-renewal and consumer law, consent regimes, minors) are status-checked and marked for legal review.

## Related

`workflow-audit` | `design` | `de-slop` | `copywrite` | `security-audit` | `accessibility`
