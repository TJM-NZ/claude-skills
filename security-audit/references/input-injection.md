# Input Handling and Injection

Trace each source to its sink (`method.md`) and report only where no effective sanitiser holds. The robust fix is to avoid the dangerous sink or use the safe API; blacklisting characters is not a fix.

## SQL injection (CWE-89, Critical)

Look for: string concatenation or formatting into queries (`"SELECT ... " + x`, f-strings, template literals), raw-query helpers (`.raw()`, `.query()`, `sequelize.literal`) fed from requests.
Fix: parameterised queries or ORM builders. Identifiers (table, column, `ORDER BY`) can't be parameterised: allowlist them.

## NoSQL injection (CWE-943)

Request objects passed straight into query filters allow operator injection (`{"$ne": null}`).
Fix: validate types (string, not object), strip operator keys, use schema validation.

## OS command injection (CWE-78, Critical)

Look for: `exec`, `system`, `shell=True`, `child_process.exec`, backticks, with request-derived values.
Fix: avoid the shell; call a library; pass an argument array (`subprocess.run([...])`, `execFile`); allowlist values; never concatenate.

## Code and template injection (CWE-94, CWE-1336)

Look for: `eval`, `exec`, `new Function`, user input used as template **source** (not template data), dynamic `require`/`import`.
Fix: remove the dynamic execution; use JSON or a safe expression library; render templates from files with data passed in.

## Cross-site scripting (CWE-79)

Frameworks escape by default. Report the **escape hatches**: `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `|safe`, `{{{ }}}`, `document.write`, unescaped values in `<script>` or attributes, `javascript:` URLs from user data.
Fix: escape or text-content by default; sanitise rich HTML with a maintained sanitiser (DOMPurify or equivalent); validate URL schemes; add a strict CSP as defence in depth (`web-api.md`).
Severity: stored XSS in an area other users or admins view is High; reflected needing user interaction is Medium.

## XML external entities (CWE-611)

Look for: XML parsers with DTD or external entity resolution enabled.
Fix: disable DTDs and external entities (`defusedxml`, secure-processing flags).

## Path traversal and archive extraction (CWE-22)

Look for: user-supplied filenames or paths joined into file operations; archive extraction without checking entry paths (zip slip).
Fix: generate server-side names; resolve the final path and verify it stays within the intended base directory; reject `..` and absolute paths after normalisation.

## File upload (CWE-434)

Check: allowed types by content, not extension or client `Content-Type`; size limits; files stored outside the web root or on object storage with non-executable settings; random server-generated names; no execution or server-side include of uploads; image reprocessing; scanning where risk warrants; `Content-Disposition` and `X-Content-Type-Options` when serving.

## Server-side request forgery (CWE-918)

Look for: any server-side fetch of a URL the user influences (webhooks, link previews, image fetchers, PDF/screenshot renderers, import-from-URL).
Fix: allowlist destinations; resolve DNS and block loopback, private, link-local and cloud metadata addresses (for example `169.254.169.254`) after redirects too; disable redirects or re-validate each hop; use IMDSv2 on cloud hosts; run fetchers in a network-restricted environment.
Severity: High to Critical on cloud hosts with metadata access. In OWASP 2025 this sits under Broken Access Control.

## Open redirect (CWE-601)

Redirect targets taken from parameters (`next`, `returnUrl`). Fix: allow only relative paths or an allowlist of hosts; combined with OAuth it becomes more serious.

## Unsafe deserialisation (CWE-502, Critical)

Look for: `pickle.loads`, `yaml.load` without a safe loader, Java `ObjectInputStream`, PHP `unserialize`, .NET `BinaryFormatter`, JS libraries that revive functions.
Fix: use data formats (JSON) with schema validation; safe loaders; never deserialise untrusted bytes into arbitrary types.

## Other injection and parsing issues

- **Header and CRLF injection** in emails and HTTP headers: reject newlines in user-controlled header values.
- **LDAP / XPath injection:** parameterise or escape per the query language.
- **Prototype pollution (JS):** deep merge or assign of untrusted objects; block `__proto__`, `constructor`, `prototype`, or use `Object.create(null)` maps.
- **Regular-expression DoS (CWE-1333):** nested quantifiers on user input (see `perf-check`, `compute.md`).
- **Log injection:** user input containing newlines or control characters written to logs.
