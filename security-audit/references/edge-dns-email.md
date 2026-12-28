# Edge, Proxy, Cache, DNS and Email

What sits between the user and the app (CDN, reverse proxy, load balancer, cache, WAF), and the domain identity around it (DNS, certificates, email). A weakness here can bypass a correct application, or let an attacker act as the organisation. Check configuration files (nginx, Caddy, HAProxy, CDN config, Terraform for DNS) and say which settings live in a vendor console and are unverified.

## Proxy and CDN trust

- **Origin reachable directly.** If the app only expects traffic through the CDN or WAF, the origin must refuse everyone else (allowlist CDN ranges, mTLS or a secret header the CDN adds, or private networking). Otherwise WAF, rate limits and bot rules are bypassed by hitting the origin IP.
- **Client IP and protocol headers.** `X-Forwarded-For`, `X-Real-IP`, `Forwarded`, `X-Forwarded-Proto/Host` are attacker-controlled unless set by a trusted proxy that overwrites them. Check the app's trusted-proxy setting: too permissive lets clients spoof their IP (rate-limit and IP-allowlist bypass, log forgery); the `Host`/`X-Forwarded-Host` value used to build password-reset links or absolute URLs enables host-header poisoning (CWE-444 related, CWE-640). Validate the host against an allowlist.
- **Path and auth rules split between layers.** Authentication or deny rules enforced by the proxy on path patterns while the app normalises paths differently (`//`, `/./`, `;param`, encoded slashes, trailing dot, case, `%2e`). Fix: authorise in the app, or normalise identically before matching.
- **Internal endpoints exposed.** `/admin`, `/metrics`, `/actuator`, `/debug`, status pages and health checks that leak data through the public listener; internal-only headers (`X-Internal-*`, `X-Forwarded-User`, `X-Original-URL`) that the proxy should strip from client requests but doesn't.
- **TLS termination.** Old protocols or weak ciphers; HTTP to HTTPS redirect without HSTS; HSTS `includeSubDomains` with unready subdomains; unencrypted hop from proxy to origin across a network you don't control.

## Request smuggling and desync (CWE-444)

Applies when two HTTP processors sit in a chain (CDN or proxy to app server) and disagree on where a request ends.
- Typical causes: differing handling of `Content-Length` vs `Transfer-Encoding`, HTTP/2 to HTTP/1.1 **downgrade** at the front end that does not sanitise headers or pseudo-headers (CRLF in header values or `:path` enables request tunnelling), lenient parsers, connection reuse between users on the back-end.
- Look for: proxy and server versions without current fixes, HTTP/1.1 back-end connections reused across clients, front-end that accepts both CL and TE, WAF only on the front.
- Fix: end-to-end HTTP/2 or strictly normalised downgrade, reject ambiguous requests (both CL and TE, malformed headers), keep proxies and servers patched, disable connection reuse where the chain can't be hardened. HTTP/2 flood abuse (rapid reset and similar) is handled by patched servers and request-rate limits at the edge.
- Verify only against your own test chain; see `testing.md`.

## Web cache poisoning and cache deception

| Issue | Mechanism | Check and fix |
|-------|-----------|---------------|
| **Cache poisoning** (CWE-444 related, CWE-349) | A response influenced by an input that is **not in the cache key** (a header such as `X-Forwarded-Host`, a query parameter, a cookie) is stored and served to others | List which request inputs change the response; make them part of the key or ignore them; do not reflect unkeyed headers into responses; cache only responses that are the same for everyone |
| **Cache deception** | Attacker tricks a victim into requesting a private page at a URL the cache treats as static (`/account/profile.css`, `/account;a.js`, `/account/..%2fstatic.png`) and then reads the cached private response | Cache by response headers, not file extension or path suffix alone; set `Cache-Control: private` or `no-store` on authenticated and per-user responses; make the origin return 404 for path suffixes it does not define; cache rules keyed on paths must match the app's routing exactly |
| Vary/cookie mistakes | `Vary` missing for content negotiation, cookies stripped so per-user pages cache for everyone | Per-user responses never `public`; confirm CDN does not cache responses with `Set-Cookie` |
| Cache-key normalisation differences | Cache and origin parse URLs differently | Same normalisation at both layers |

Severity: cache deception of authenticated pages is High (session or personal data theft); poisoning that serves attacker script to all users is Critical.

## DNS, domains and certificates

- **Subdomain takeover.** A DNS record (CNAME, A, NS, MX) points to a resource that no longer exists or is unclaimed: deprovisioned cloud app or bucket, CDN or SaaS custom domain, expired IP, old hosting. An attacker claims the resource and serves content from your subdomain, enabling cookie theft for parent-domain cookies, OAuth redirect abuse, phishing with a valid certificate. Check every record in the zone file or IaC against what still exists; delete records when the resource is deleted; verify custom domains with the provider's ownership check.
- **Wildcard records and wildcard certificates** widen takeover and impact of key theft; prefer explicit records.
- **Cookies scoped to the parent domain** (`Domain=.example.com`) are readable and settable by every subdomain, including a taken-over or less-trusted one (marketing sites, user-content subdomains). Use host-only cookies or `__Host-` prefixed cookies.
- **Registrar and DNS account security:** registrar lock, 2FA or hardware keys, DNS provider access limited and logged, auto-renew on, contacts monitored (an expired domain or hijacked registrar account gives total control over web, email and package-registry account recovery).
- **DNSSEC** is a hardening option where the provider supports it; **CAA records** restrict which certificate authorities may issue; **certificate transparency** monitoring alerts on unexpected issuance; use short-lived ACME-managed certificates and monitor expiry.
- **Dangling references in code:** scripts, images, packages and API URLs pointing at domains or accounts the project no longer controls.
- **User-content domains:** uploaded files and user pages served from a separate registrable domain (not a subdomain of the main site) so cookies and origin privileges do not mix.

## Email authentication and abuse

If the domain sends or could be spoofed in email:

| Control | Check |
|---------|-------|
| **SPF** | One record per domain, within the 10-lookup limit, ends with `-all` (or `~all` while rolling out); includes only senders still in use; no overly broad `include:` or ranges |
| **DKIM** | Every sender (app mail, marketing platform, support desk) signs with a domain-aligned key of 2048 bits where supported; keys rotated; unused selectors removed |
| **DMARC** | Record exists at `_dmarc`; policy moves from `p=none` with reporting to `quarantine` then `reject`; `rua` reports monitored; subdomain policy (`sp=`) set; parked and non-sending domains publish `v=spf1 -all` and `p=reject` |
| **MTA-STS / TLS-RPT** | Optional hardening for inbound mail transport |
| **Bulk sender rules** | Large senders (the major mailbox providers set a threshold of about 5,000 messages per day) must have SPF, DKIM, DMARC and one-click unsubscribe; verify current provider rules |

Application-level email risks (see also `input-injection.md`): header injection through user-supplied fields (CRLF in `To`, `Subject`, `Reply-To`); password-reset and invite emails built from the request `Host`; open mail relays or contact forms that let users send arbitrary content from your domain; email enumeration through registration and reset responses; links in email that carry long-lived tokens.

## Reporting

Location (proxy config file and directive, DNS record name, IaC resource), the attack scenario (who gets what: another user's cached page, the ability to spoof the domain, control of a subdomain), and a concrete fix (header, directive, record). Settings in a CDN or DNS console that you can't see go under **Needs verification** with where to check. CWE-444 (HTTP request/response smuggling), CWE-524/CWE-525 (sensitive data in cache), CWE-346, CWE-1275 (SameSite/cookie scope), CWE-350 (reliance on reverse DNS), CWE-640; OWASP A02:2025 Security Misconfiguration and A01:2025 Broken Access Control.

## References

PortSwigger Web Security Academy and research on HTTP/2 downgrade smuggling, web cache poisoning and cache deception; OWASP WSTG (host header, HTTP splitting and smuggling, subdomain takeover testing); RFC 7489 (DMARC), RFC 7208 (SPF), RFC 6376 (DKIM), RFC 8461 (MTA-STS); each CDN and registrar's own hardening guide.
