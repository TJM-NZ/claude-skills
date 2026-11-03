# Email Copy

Identify the email type first. Each type has a different job and different rules. Check existing templates for tone, greeting and format conventions, and match them.

## Every email

Provide **2 options**, each with: subject, preheader, body, button text (when there is a button).

- **Subject:** specific, scannable, no clickbait, no ALL CAPS. Put the useful words first: mobile clients show roughly 30-40 characters. Keep to about 50 characters or fewer, and test in the clients your audience uses.
- **Preheader:** always write one. If left blank, the inbox shows the first body line, often a header or "view in browser". Add context the subject didn't. Never repeat the subject. Front-load: the first ~40 characters are what survive truncation.
- **Body:** one purpose per email. Short paragraphs (1-2 sentences). Emails are scanned.
- **Button:** 2-4 words naming what happens ("View invoice", "Reset password"), never "Click here" or "Continue".
- **Plain text version:** it should make sense alone.

## Transactional (verification, receipts, password reset, account changes)

The reader expects it and wants to act. Get to the point.

- Structure: what this is (1 sentence), the action (button plus context), fallback (what to do if this wasn't them).
- Subject 3-8 words that works without the product name.
- Fallback line is mandatory on any auth-related email ("If you didn't request this, you can ignore this email").
- State expiry times for codes and links.
- No marketing, upsell or "while you're here". It annoys readers, and promotional content in transactional mail can erode its deliverability and change its legal classification.
- No "Hi [Name]" unless the product's existing emails use it.

## Notification (activity, comments, status changes)

Worth the interruption only if the subject carries the news.

- Subject includes the trigger and who or what: "Sam commented on Q3 plan", not "New activity".
- Body: what happened (1-2 sentences, enough to be useful without clicking), then one CTA.
- Batch into a digest when events are frequent.
- Include a way to manage notification settings.

## Lifecycle and onboarding

Teach or nudge. Helpful, not pushy.

- Per email: subject (4-8 words), preheader, body 40-80 words, one CTA, and **send timing** relative to signup or the previous email.
- One idea and one action per email. Each should still make sense if the reader missed the previous one.
- Trigger on behaviour where possible (didn't finish setup) rather than elapsed time alone.
- No guilt ("we noticed you haven't ..."), no "just checking in".
- If an email has nothing useful to say, recommend removing it from the sequence.

## Marketing and announcements

- Subject 4-8 words, specific. Body 60-120 words: what's new, why it matters to this reader, one CTA.
- Lead with the reader's benefit, not the launch. "Export to PDF is here" beats "We're excited to announce".
- Marketing email needs an unsubscribe link and sender identity. Consent and content rules vary by jurisdiction (CAN-SPAM, GDPR, CASL); flag it for the user to check.
- Subject-line testing: when options differ on one variable (specificity, length, question vs statement), say which, so the user can A/B test them.

## Audit checks

- Blank, repeated or boilerplate preheader.
- Subject that teases instead of informing.
- Several CTAs, or a CTA that doesn't match the promise.
- Promotional content inside a transactional email.
- Missing fallback, expiry or unsubscribe where needed.
- Guilt or false urgency.
- Greeting or sign-off that doesn't match the brand voice.

## Present

Group by email, 2 options each, labelled with type and send timing for sequences.
