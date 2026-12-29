# Stack-Specific Traps

Frameworks fix whole bug classes by default and then reintroduce them through escape hatches, config flags and conventions. Load only the sections for stacks the project uses. **Detect from manifests and config** (`package.json`, `pyproject.toml`, `Gemfile`, `composer.json`, `pom.xml`/`build.gradle`, `go.mod`, `*.csproj`, framework config files), never from the user's description alone.

Defaults change between versions: before reporting a trap, confirm the version in the lockfile and the framework's current docs. A framework default that already protects is a mitigation (`method.md` tracing); report only where the project turned it off or went around it.

Each section lists: **(a)** what the framework protects by default, **(b)** places the default is switched off or bypassed, **(c)** config that must be right in production.

## Next.js and React (App Router and Pages)

- **Server Actions and Route Handlers are public HTTP endpoints.** Every exported action needs its own authentication and authorisation, input validation (schema library) and, for state changes, an origin/CSRF consideration. Page-level auth does not protect them, and an action that nothing imports is still callable.
- **Middleware/proxy is a filter, not the authorisation layer.** Authorise again in the handler or data layer; framework bypasses of middleware have been published repeatedly (`authn-authz.md`). Check the Next.js version against current advisories.
- **Data access layer.** Prefer a `server-only` module that authorises and returns minimal DTOs. Look for components that fetch a whole record and pass it as props to a Client Component (every prop is serialised to the browser, including fields the UI never shows).
- **Env vars.** `NEXT_PUBLIC_*` is shipped to the browser; secrets must not carry the prefix. Grep the build output as well as source. Check `next.config` for `serverActions.allowedOrigins`, `images.remotePatterns` (SSRF/abuse through the image optimiser), `headers()`, and `rewrites`/`redirects` that take user input.
- **Caching.** Cached server data (`use cache`, `fetch` cache, ISR) that varies by user must include the user or tenant in the key; a cached authorised response served to others is a data leak (`edge-dns-email.md`).
- **Escape hatches:** `dangerouslySetInnerHTML`, `href={userInput}` (`javascript:`), raw HTML from markdown renderers, `eval`/`new Function` (`client-side.md`).
- Data fetching with the service-role key or admin DB client inside components that render for any visitor.

## Node.js and Express/Fastify/Nest

- **Hardening:** security headers middleware (Helmet or equivalent) present and not defaulted away; `trust proxy` set to the actual proxy hops, not `true` (IP spoofing and rate-limit bypass); body-size limits; request timeouts; `x-powered-by` off.
- **Prototype pollution** through recursive merge, `Object.assign` with parsed JSON, `lodash.merge`/`set` on user keys, query-string parsers that build nested objects; block `__proto__`, `constructor`, `prototype`, or use `Object.create(null)`/`Map`.
- **NoSQL operator injection** when `req.body` objects go straight into Mongo filters (`{"$ne": null}`); validate types with a schema.
- **Command and path:** `child_process.exec` with interpolated strings (use `execFile`/argument arrays), `fs` paths from users, `require`/dynamic `import` of user paths, `vm` as a sandbox (it is not one).
- **Validation and auth:** routes registered before the auth middleware (order matters); validation on some verbs only; JWT libraries with `algorithms` unspecified; session store default (memory) and cookie flags; CORS `origin: true` with `credentials: true`.
- **ReDoS** and event-loop blocking (sync crypto, large JSON parse, catastrophic regexes) as availability issues; uncaught promise rejections that crash the process.
- NestJS: guards applied per controller but forgotten on new routes; `ValidationPipe` without `whitelist`/`forbidNonWhitelisted` (mass assignment).

## Python: Django, Django REST Framework, Flask, FastAPI

- **Django (a):** ORM parameterises, templates auto-escape, CSRF middleware on, clickjacking middleware, `ALLOWED_HOSTS`. **(b):** `mark_safe`, `|safe`, `format_html` misuse, `.raw()`, `.extra()`, `cursor.execute` with f-strings, `@csrf_exempt`, `ModelForm`/serializer `fields = "__all__"` or `exclude` (mass assignment), `get_object_or_404(Model, pk=pk)` without owner filtering (IDOR), `pickle`/`yaml.load` on user data. **(c):** `manage.py check --deploy` clean; `DEBUG=False`; `SECRET_KEY` from the environment and never committed (rotate via fallbacks); `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE`, `SECURE_HSTS_SECONDS`, `SECURE_SSL_REDIRECT`; `ALLOWED_HOSTS` explicit; media served as untrusted (never executed); admin URL protected and 2FA.
- **DRF:** the default permission is open unless `DEFAULT_PERMISSION_CLASSES` sets otherwise; `permission_classes = []` or `AllowAny` on non-public views; `queryset = Model.objects.all()` on a `ViewSet` without `get_queryset` filtering by owner; serializers exposing every field; browsable API and schema endpoints on in production; throttling unset.
- **Flask:** `debug=True` / Werkzeug debugger exposed (remote code execution), weak or default `SECRET_KEY` (forgeable session cookies), `render_template_string` with user input (SSTI), `send_file`/`send_from_directory` with user paths, no CSRF protection unless added.
- **FastAPI:** dependencies for auth missing on individual routes (opt-in per route or router); response models absent so ORM objects leak fields; `docs`/`openapi.json` exposed in production; Pydantic models used for requests also used for DB writes; background tasks running with elevated credentials; CORS with credentials and wildcard origin.
- Any: `subprocess(..., shell=True)`, `eval`/`exec`, `pickle`, `yaml.load` without `SafeLoader`, `assert` used for authorisation (stripped with `-O`), `requests(verify=False)`, XML parsers without defusing.

## Ruby on Rails

- **(a):** strong parameters, CSRF tokens, auto-escaped ERB, parameterised ActiveRecord. **(b):** `params.permit!`, permitted `:role`/`:admin` keys, `html_safe`/`raw`, `find_by_sql`/`where("... #{x}")`/`order(params[:sort])`/`pluck`/`calculations` with interpolation, `send`/`constantize`/`public_send` on user strings, `Marshal.load`/`YAML.load` on user data, `skip_forgery_protection`, `redirect_to params[...]`, `render params[...]`, `open(user_url)`/`Kernel#open` with user input (command execution), `before_action` auth skipped via `except:`/`only:` lists, `Model.find(params[:id])` without `current_user.models.find`.
- **(c):** `secret_key_base`/credentials not in the repo; `force_ssl`; `config.hosts`; error pages and `consider_all_requests_local` off in production; Active Storage and file uploads (variant processing, content-type checks, direct upload public access); run behind a proxy that sets trusted IP headers; `rails_admin`/`activeadmin`/Sidekiq web mounted behind auth.

## PHP and Laravel (and other PHP)

- **Laravel (a):** Eloquent parameterises, Blade `{{ }}` escapes, CSRF middleware on web routes, encrypted cookies. **(b):** `{!! !!}`, `DB::raw`/`whereRaw`/`orderByRaw` with user input, `$guarded = []` or `unguard()` with `fill($request->all())`, routes outside `auth` middleware groups, missing policy/`authorize()` calls (IDOR through route-model binding), `VerifyCsrfToken::$except` wildcards, `unserialize` on user data, `Storage` paths from user input, `file_get_contents`/`curl` on user URLs. **(c):** `APP_DEBUG=false` (debug pages and Ignition have had code-execution vulnerabilities; keep patched), `APP_KEY` secret and rotated if exposed (forges cookies and signed URLs), `.env` not web-reachable, `storage` and `bootstrap/cache` writable only as needed, Telescope/Horizon/Debugbar gated or off in production, web root set to `public/`.
- **PHP general:** `include`/`require` with user input, `extract($_REQUEST)`, loose `==` comparisons on tokens and hashes (type juggling), `unserialize`, `eval`, `preg_replace` `/e`, `move_uploaded_file` into the web root, `display_errors` on, `allow_url_include` on, old PHP versions out of support, CMS plugins (WordPress, Drupal): outdated plugins are the dominant risk (`dep-audit`), nonce and capability checks on every AJAX and REST handler, `$wpdb->prepare` used.

## Java: Spring Boot and Jakarta EE

- **(a):** Spring Security's default-deny once configured, JPA parameter binding, Thymeleaf escaping (`th:text`). **(b):** `th:utext`, string-concatenated JPQL/native queries, SpEL or template evaluation of user input, `@RequestBody` entities bound directly (mass assignment; use DTOs), `permitAll()` or `antMatchers("/**")` ordering mistakes so a broader matcher is hit first, method security (`@PreAuthorize`) missing on service methods reached by new controllers, CSRF disabled with cookie sessions, `ObjectInputStream`/unsafe Jackson `enableDefaultTyping` and polymorphic deserialisation, XXE in XML parsers, SSRF through `RestTemplate`/`WebClient` with user URLs, log injection and logging libraries kept patched (log4j-class bugs).
- **(c):** Actuator endpoints (`/actuator/env`, `heapdump`, `threaddump`, `mappings`, `beans`, `loggers`, `shutdown`) exposed only to an internal or authenticated listener (`management.endpoints.web.exposure.include`, separate management port); H2 console and dev tools off in production; error `include-stacktrace` and `include-message` off; secrets via config server or env, not `application.yml`; Spring and Tomcat versions patched (framework RCEs such as Spring4Shell have shipped).

## .NET (ASP.NET Core)

- Authorisation is opt-in per controller or via a fallback policy; check `[Authorize]` coverage and `[AllowAnonymous]`, set a default `FallbackPolicy`. Model binding overposting: bind to view models, use `[Bind]`/`required` carefully. Raw SQL via `FromSqlRaw`/`ExecuteSqlRaw` with interpolation (`FromSqlInterpolated` is safe). Antiforgery on cookie-authenticated POSTs. `@Html.Raw`, `Process.Start`, `BinaryFormatter` (obsolete) and `Newtonsoft` `TypeNameHandling` other than `None`. Developer exception page, Swagger and health endpoints in production; data-protection keys persisted and protected on multi-instance deployments; connection strings and secrets from a vault or user-secrets.

## Go

- `text/template` used for HTML (no escaping; use `html/template`), SQL built with `fmt.Sprintf`, `exec.Command("sh","-c", userInput)`, path joins with user input without cleaning against a base, `InsecureSkipVerify: true`, `math/rand` for tokens (use `crypto/rand`), unbounded `ioutil.ReadAll(r.Body)` (use `http.MaxBytesReader`), servers without timeouts (`ReadHeaderTimeout`), goroutine data races on shared auth or cache state, `net/http/pprof` or expvar on the public mux, nil-pointer panics that crash handlers without recover, handlers that trust middleware ordering.

## Backend-as-a-service: Supabase and Firebase

For Supabase specifics also use the `supabase` skill when installed; this section covers the audit view.

- **Supabase:** every table in an exposed schema (`public` by default) has **Row Level Security enabled** and policies per operation; `USING (true)`/`WITH CHECK (true)` policies, policies with no `TO role` (apply to anon and authenticated), and policies that trust `user_metadata` (user-editable) instead of `app_metadata` or a roles table are findings; views and functions bypass RLS unless `security_invoker`/defined carefully; `SECURITY DEFINER` functions exposed through the API with weak checks; the **`service_role` key** appears only in server environments (never in client bundles, `NEXT_PUBLIC_*`, mobile apps or repos); storage buckets: private by default, each bucket and `storage.objects` has policies, predictable paths and public buckets for sensitive files are findings; realtime channels and `realtime.messages` have authorisation; Auth settings: email confirmation, redirect URL allowlist, MFA, rate limits, disabled unused providers; Edge Functions verify the JWT and don't use the service key for user-driven reads.
- **Firebase:** Firestore and Realtime Database and Storage rules not `allow read, write: if true` or time-boxed test-mode rules that expired or were never removed; rules check `request.auth.uid` against the resource owner, not just `request.auth != null`; custom claims used for roles are set server-side only; the Admin SDK and service-account JSON are never client-side; App Check enabled for abuse control; Cloud Functions callable endpoints verify auth and App Check and validate input.
- Both: the anon/public key is public by design, so security is entirely the policies; test from outside the app with only the public key and a second test user (`testing.md`).

## Serverless and edge functions

Per-function IAM roles instead of one broad role; secrets from a manager, not environment dumps in logs; event sources (queues, buckets, webhooks) treated as untrusted input; no function URL left public by default (`auth: NONE`); timeouts and concurrency limits (denial of wallet); `/tmp` and warm-container state not shared across tenants; cold-start code paths and middleware that skip checks; SSRF to the metadata service (`infra.md`).

## Reporting

Cite the framework's own documentation for the setting or API involved, give the file and line of the escape hatch or missing configuration, and the exact fix (config key, decorator, middleware, policy). Group repeated instances (for example, "14 route handlers without an auth check", with the route table).
