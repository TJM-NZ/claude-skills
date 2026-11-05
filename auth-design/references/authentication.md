# Authentication: Sign-in, Recovery, Lifecycle

Anchors: NIST SP 800-63B Rev 4 (final July 2025; check the text for exact wording), OWASP Authentication, Forgot Password, Password Storage and MFA cheat sheets, WebAuthn (W3C). Figures below are summaries; verify them against the current documents.

## Choosing sign-in methods

| Method | Strengths | Weaknesses / needs |
|--------|-----------|--------------------|
| Passkeys (WebAuthn/FIDO2) | Phishing-resistant, no shared secret to steal, good UX | Recovery and cross-device story; account for lost devices; browser/OS support varies |
| Password + MFA | Universal | Phishable, reuse, stuffing; needs storage, reset, breached-password checks |
| Email magic link / one-time code | No password to store; simple | Email is the root of trust; link scanners can consume links; slow; phishing of codes |
| Social / OIDC login | Delegates authentication; users have fewer passwords | Dependency on provider; account-linking pitfalls; missing email or unverified email |
| Enterprise SSO (SAML/OIDC) | Required by many B2B buyers; central control | Per-tenant config, metadata rotation, just-in-time provisioning, SCIM deprovisioning |
| SMS OTP | Familiar | SIM-swap, interception; NIST treats as restricted; use only as fallback |
| Hardware keys | Strongest | Cost and logistics; for admins and high-risk roles |

Recommendation pattern: offer **passkeys** where the audience can use them, keep one reliable fallback, **require MFA for privileged roles**, and make sure fallbacks and recovery are not weaker than the primary method (they define the real strength).

## Passwords (if you have them)

- **Length over complexity:** allow long passphrases (support at least 64 characters), all printable characters and spaces, allow paste and password managers. Don't impose composition rules (uppercase/symbol) and don't force periodic rotation; require change on evidence of compromise. NIST Rev 4 summaries state a 15-character minimum when the password is the only factor (8 when used with another factor); verify the exact requirement.
- **Block** known-breached, common and context-specific passwords (the user's name/email, the service name). Use a breached-password list/API with k-anonymity or a local list.
- **No security questions and no password hints.**
- **Storage:** salted, slow, memory-hard hash. OWASP's Password Storage cheat sheet currently recommends Argon2id (scrypt, bcrypt or PBKDF2 as alternatives with stated parameters); verify its current settings. Use the platform's maintained library, a unique salt per password, optionally a server-side pepper held outside the database. Plan for rehash-on-login when parameters change. Never log or echo passwords; never email them.
- **Throttling:** rate limit per account and per IP/device, with progressive delays rather than hard lockout (lockout lets an attacker lock out legitimate users). Add CAPTCHA/risk checks only for suspicious traffic. Alert users to new-device logins.
- **Credential stuffing defence** combines the above with MFA, breached-password blocking and bot management.

## Passkeys (WebAuthn)

- Relying-party ID tied to your domain gives phishing resistance; origin checks are done by the browser.
- Allow multiple credentials per account and naming/removing them; show last used.
- Synced passkeys (cloud-backed) improve recovery; device-bound ones are stronger but easier to lose. Decide which assurance you need.
- Keep a **recovery path** that doesn't silently reduce security to "click an email link" for high-value accounts (see below).
- Conditional UI (autofill) and passkey enrolment prompts after a successful login drive adoption.

## MFA

- Factors: passkey/security key > TOTP app / push with number matching > SMS/email codes. Avoid push approval without number matching (fatigue attacks).
- Enrolment: verify the new factor works before enabling; show recovery codes once, stored hashed, single-use.
- Requirement policy: mandatory for admins/owners and staff, optional or risk-triggered for users, mandatory where regulation demands. A "remember this device" window must be bounded and revocable.
- Step-up for sensitive actions (`model.md`).
- MFA must also protect the **recovery path** and the **API key / token minting** path; otherwise it is bypassed.
- Rate limit and expire OTP attempts; make codes single-use.

## Account recovery (the weakest link)

Recovery usually decides whether account takeover is possible. For password reset and passwordless recovery:

- Token: cryptographically random, single-use, **hashed at rest**, short expiry (minutes to an hour), bound to the account, invalidated by newer requests and by use.
- Response is **identical** whether or not the account exists (same message and similar timing); the email says either "reset link" or "someone tried to reset; no account here".
- Deliver only to the registered address; never trust a `Host`/`Origin` header when building the link (host-header poisoning); use configured base URLs.
- After reset: invalidate all existing sessions and refresh tokens, notify the user at the address (and the previous one if it changed), and don't log in automatically unless policy says so.
- Do not allow reset to bypass MFA silently. For accounts with MFA, recovery requires another factor or a recovery code, or a delayed/notified process.
- For high-value accounts: waiting periods with notification, support-assisted recovery with documented identity checks, never "tell us your date of birth".
- Rate limit reset requests per account and IP.

## Enumeration and uniform responses

Login, signup, reset, invitation and "does this email exist" checks should not reveal account existence, via messages, status codes, response size or **timing** (hash a dummy password when the user is not found). Signup is the hard one: "email already registered" leaks; options are sending a "you already have an account" email while showing a generic message, or accepting the leak with rate limiting where UX demands it. State the choice.

## Email and identity verification

- Verify email ownership before trusting it for anything (invitations, domain rules, recovery, account linking).
- Email changes: require re-authentication, verify the new address, notify the old address with a way to reverse, and keep the change pending until confirmed.
- Phone numbers recycle; treat as weak identifiers.

## Social login and account linking

- Link identities by the provider's **stable subject ID** (`sub` plus issuer), never by email alone.
- **Never auto-link an incoming social login to an existing account just because the email matches** unless the provider asserts the email is verified and your policy trusts that provider for that domain; unverified-email links are a known account-takeover route. Safer: require the user to sign in to the existing account and confirm the link.
- Handle providers that return no email, a private relay address, or change email.
- Allow users to unlink and ensure they keep at least one way to sign in.
- Request minimal scopes; store only what you need; treat provider profile data as untrusted input.

## Enterprise SSO

- Per-tenant connection (SAML or OIDC), domain ownership verification, enforcement ("SSO required" disables other sign-in for that tenant), break-glass owner.
- Provisioning and deprovisioning (SCIM or just-in-time + session revocation on removal); attribute-to-role mapping that cannot be spoofed.
- Validate signatures and audience/issuer, handle certificate rotation and clock skew; use a maintained library, not hand-rolled XML signature checking (a classic source of bypasses).

## Account lifecycle

- Sign-up friction vs abuse (verification, rate limits, disposable-email policy if needed).
- Session and device list with "sign out everywhere"; notifications for new device, password change, MFA change, email change.
- Deactivation vs deletion: what is deleted, retention exceptions, grace period, token and key revocation, and export (`retention-audit/manipulation-compliance.md` for rights).
- Dormant accounts and credential expiry for API keys.
- Audit log of auth events (sign-in success/failure, MFA, recovery, role/permission changes, key creation, impersonation) without secrets (`observability/logging.md`).

## Review checks

- Are sign-in, recovery, SSO, invite-accept and API-key paths of comparable strength?
- Is recovery abusable (enumeration, host-header links, MFA bypass, no session invalidation)?
- Passwords hashed with a modern algorithm; breached-password checks; no composition/rotation theatre?
- Is email verified before it is trusted? Are social identities linked safely?
- Throttling per account and IP; user notified of risky events?
- Is MFA enforced for privileged roles and for the recovery path?

## Anti-patterns

- Recovery that bypasses MFA; reset tokens in plaintext or reusable
- Different messages/timings revealing registered emails
- Composition rules and 90-day rotation as the only password policy
- SMS as the only second factor for admins
- Auto-linking social accounts by unverified email
- Hard account lockout that enables denial of service
- Rolling your own crypto, SAML parsing or OTP logic
