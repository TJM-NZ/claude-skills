# Stack and Tool Notes

Read only the sections that match the project. Verify option names and platform rules against current documentation; they change.

## Product analytics (PostHog, Amplitude, Mixpanel, Google Analytics, Segment, Firebase)
- Look for an event taxonomy (consistent names and properties), identity handling (anonymous to known user stitching), and server-side tracking of key events (signup, activation, purchase, cancel) so they survive blockers.
- Useful views: funnels, retention tables by cohort, paths, and breakdowns by acquisition source and plan. Check that the project could answer "what share of new users reach first value within N days, and how many of those are still active at 4 weeks?"
- Consent management affects what can be tracked in some regions; respect it, and don't track sensitive attributes.
- Feature flags and experiment tooling (often in the same product) allow holdouts for testing a mechanic or message.

## Email and messaging providers
- Transactional and marketing streams should be separate (different sending domains or streams) so marketing complaints don't hurt receipts and security mail.
- Authentication records (SPF, DKIM, DMARC), list-unsubscribe headers, bounce and complaint handling to suppression lists are deliverability basics; provider and mailbox-provider requirements for bulk senders change, so verify them.
- Lifecycle tools (Customer.io, Braze, Klaviyo, Iterable, Mailchimp, Loops and others) hold journey logic outside the repo; ask for the journey definitions and frequency rules rather than assuming none exist.

## Push notifications
- **Web:** service worker plus Push API; permission must follow a user gesture in current browsers, and a denial is sticky; request in context.
- **iOS (APNs):** authorisation request with optional provisional authorisation (quiet delivery) to earn trust first; notification categories, grouping and interruption levels exist, and time-sensitive levels should be reserved for what is.
- **Android (FCM):** notification channels let users control categories; runtime permission is required on recent versions; use channels to separate important from promotional.
- Group and collapse notifications; support localisation and time zones; handle token refresh and invalid tokens.

## Mobile apps
- Deep links, universal/app links and notification taps must open the right screen on cold and warm start.
- App-store review rules limit some engagement and subscription practices (clear subscription terms, restore purchases, easy cancellation guidance via the store); check the current guidelines.
- Widgets, shortcuts and share targets are re-entry points.
- Check how the app behaves with notifications denied and with background activity limited.

## Billing and subscriptions (Stripe, Paddle, app-store billing, others)
- Cancellation, pause, plan change, proration, dunning (failed-payment recovery) and renewal reminders are flows with states; verify each is implemented and visible to the user.
- Dunning emails should help the user fix payment, not pressure them; grace periods and clear status are retention and fairness.
- Use the provider's customer portal where it fits; check that cancel from the portal and from the app behave the same.
- Trial terms: shown before collecting payment details, with reminder before the first charge where required.

## Web and server-rendered apps
- Re-entry: PWA install, bookmarks, saved state in the URL, magic links that restore context.
- Cookie and storage consent affects personalisation and tracking.

## Community and social products
- Moderation tooling, reporting and blocking, rate limits against spam, and content policy enforcement are prerequisites for growth mechanics.
- Notification volume scales with network size: batching and digesting are essential.
- Search, tagging and discovery shape whether new users find a reason to stay.
