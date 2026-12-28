# Browser-Side Security

Code that runs in the user's browser and the page features that decide what that code can do. `input-injection.md` covers server-rendered XSS; this module covers what happens after the page loads. Skip it for apps with no browser UI.

## DOM-based XSS (CWE-79)

Trace **client-side sources** to **DOM sinks** the same way the server module traces request input.

| Sources | Sinks |
|---------|-------|
| `location` (`hash`, `search`, `href`), `document.referrer`, `window.name` | `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` |
| `postMessage` data, `localStorage`/`sessionStorage`, cookies | `eval`, `new Function`, `setTimeout(string)`, `script.src`/`.text` |
| Data fetched from APIs that holds other users' content | `href`/`src`/`action` set from data (`javascript:` URLs), `iframe.srcdoc` |
| URL-derived router params | Framework escape hatches: `dangerouslySetInnerHTML`, `v-html`, `[innerHTML]`, `bypassSecurityTrust*`, `{@html}` |

- Prefer `textContent` and framework binding; sanitise HTML you must render with a maintained sanitiser (DOMPurify or the browser's native `setHTML`), configured with an allowlist, and sanitise as late as possible.
- Check URL schemes for any user-supplied link or image URL: allow `http`, `https` (and `mailto` if needed), reject `javascript:` and `data:`.
- **Trusted Types** (CSP `require-trusted-types-for 'script'`) turns DOM-XSS sinks into type errors for plain strings. Recommend where the framework and libraries support it; it is Chromium-led, so treat it as defence in depth. Enforcing it breaks code that assigns strings to sinks, so roll out in report-only first.
- Mitigation by CSP: nonce- or hash-based `script-src` with `strict-dynamic`, no `unsafe-inline` or `unsafe-eval`, `object-src 'none'`, `base-uri 'none'`. Allowlisting broad CDNs or `*.googleapis.com` is bypassable. See `web-api.md` for header checks.

## Cross-window messaging (`postMessage`, CWE-345, CWE-346)

- **Receiver** must check `event.origin` against an exact allowlist (full origin equality, not `includes`, `endsWith` or a regex without anchors: `www.example.com.attacker.com` passes substring checks). Check `event.source` where relevant. Treat `event.data` as untrusted input: validate shape and values before any sink.
- **Sender** names the target origin explicitly; `postMessage(data, "*")` with anything sensitive leaks it to whichever page is in the window.
- Message handlers that trigger privileged actions (navigate, change settings, send tokens, call APIs) are an attack surface for any page that can frame or open the app.
- OAuth popups and payment iframes: confirm both sides validate the origin and a `state` or nonce.

## Framing, opening and navigation

| Issue | Check | Fix |
|-------|-------|-----|
| Clickjacking (CWE-1021) | Pages with state-changing actions can be framed by any origin | `Content-Security-Policy: frame-ancestors 'self'` (plus `X-Frame-Options` for old browsers) |
| Reverse tabnabbing | `target="_blank"` links to untrusted URLs without `rel="noopener"` (modern browsers imply it for `_blank`, but `window.open` and older clients differ) | `rel="noopener noreferrer"`; `Cross-Origin-Opener-Policy` where cross-window access is not needed |
| Open redirect in client code | `location = params.next` | Allowlist same-origin paths (`input-injection.md`) |
| Untrusted content in iframes | User-supplied HTML, previews, embedded apps in the app's own origin | `<iframe sandbox>` with the minimum tokens (never `allow-scripts allow-same-origin` together for untrusted content); serve user content from a separate registrable origin |
| Cross-origin isolation | Cross-origin leaks (XS-Leaks, Spectre-class) on sensitive pages | `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy`, `Cross-Origin-Embedder-Policy` where compatible; `SameSite` cookies (`web-api.md`) |
| `Referer` leakage | Tokens or private IDs in URLs sent to third parties | `Referrer-Policy: strict-origin-when-cross-origin` or stricter; keep secrets out of URLs |

## Client-side storage and secrets

- Tokens in `localStorage`/`sessionStorage` are readable by any script on the origin, so one XSS steals them; prefer `HttpOnly`, `Secure`, `SameSite` cookies for session tokens, or short-lived tokens in memory with a refresh cookie.
- API keys and secrets in the JS bundle, source maps, `NEXT_PUBLIC_*`/`VITE_*`-style variables, or HTML. Anything shipped to the browser is public. Search build output as well as source.
- Sensitive data cached by the browser or service worker: `Cache-Control: no-store` on authenticated responses; service workers that cache API responses or pages per user and are not cleared on logout.
- Autofill, clipboard and screenshots are rarely worth a finding; flag only for credential or financial fields with `autocomplete` misused.

## Third-party scripts and embeds

- Every script from another origin runs with full page privileges: analytics, tag managers, chat widgets, A/B tools, payment SDKs. Inventory them; remove unused; load payment and login pages with the fewest.
- Subresource Integrity (`integrity=` + `crossorigin`) for static third-party files; it cannot protect dynamic vendor scripts, so pair with strict CSP and a script-change monitor (CSP reporting or a page-integrity tool).
- Tag managers let non-developers add arbitrary script: restrict who can publish, require review.
- Dead references: scripts loaded from domains or packages the project no longer owns can be taken over (`edge-dns-email.md`).

## Service workers, workers, WebSockets

- Service worker scope limited to the needed path; worker script served from the same origin with a correct `Content-Type`; no user-controlled `importScripts`.
- WebSocket and server-sent event endpoints verify `Origin` and authenticate on connect (cross-site WebSocket hijacking, CWE-1385); see `web-api.md`.
- `eval`-style features in embedded runtimes (WebAssembly host imports, user scripts, plugin systems) run in a sandbox with no ambient credentials.

## Testing notes

Test DOM XSS with a harmless marker string through each source; confirm `postMessage` receivers by posting from a page on a different origin in a test environment; check headers on the live response (`frame-ancestors`, CSP, COOP, Referrer-Policy). See `testing.md`.

## Reporting

CWE-79 (DOM XSS), CWE-345/346 (message origin), CWE-1021 (clickjacking), CWE-1385 (WebSocket origin), CWE-922 (insecure storage), CWE-829 (third-party script inclusion), CWE-601. OWASP A05:2025 Injection and A02:2025 Security Misconfiguration. Severity follows what an attacker's script could do on that origin: with session theft or account actions on the page, DOM XSS is High to Critical.

## References

OWASP DOM-based XSS Prevention Cheat Sheet, HTML5 Security Cheat Sheet, Web Frontend Security Cheat Sheet, WSTG client-side testing (web messaging), web.dev Trusted Types, MDN on CSP, iframe `sandbox` and COOP/COEP/CORP.
