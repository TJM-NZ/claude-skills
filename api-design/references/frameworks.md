# Stack Notes

Read only the sections that match the project. This is for finding routes and schemas in review mode and for sensible defaults when designing; verify framework behaviour against current documentation.

## Finding the route table (review mode)

| Stack | Where routes live | Quick locate |
|-------|------------------|--------------|
| Next.js (App Router) | `app/**/route.ts` exports `GET`, `POST`...; Server Actions are RPC-style endpoints with no REST path | `find . -path ./node_modules -prune -o -name 'route.*' -print` |
| Next.js (Pages) | `pages/api/**` | |
| Express / Fastify / Koa / Hono | `app.get(...)`, `router.post(...)`, plugins, often under `routes/` | grep for `\.(get\|post\|put\|patch\|delete)\(` |
| NestJS | `@Controller`, `@Get`/`@Post` decorators | |
| Remix / React Router | `routes/` files exporting `loader` (GET) and `action` (non-GET) | |
| FastAPI | `@app.get`, `APIRouter`; auto-generated OpenAPI at `/openapi.json` | |
| Django / DRF | `urls.py`, `ViewSet`s, serializers | |
| Flask | `@app.route`, blueprints | |
| Rails | `config/routes.rb`, controllers, serializers | `rails routes` lists them (running it is a project command; ask first) |
| Laravel | `routes/api.php`, resource controllers, API resources | |
| Spring | `@RestController`, `@RequestMapping` | |
| Go | `net/http` mux, chi, gin, echo route registration | |
| ASP.NET | controllers with `[HttpGet]`, minimal APIs `MapGet` | |
| Supabase / PostgREST | The database schema, views and **RLS policies are the API**; review them as such (see the `supabase` skill) | |
| GraphQL | Schema SDL/code-first types, resolvers | |
| tRPC / RPC frameworks | Router definitions; not a public REST contract | |

Look also for an OpenAPI/Swagger file (`openapi.yaml|json`, `swagger.*`), AsyncAPI files, Postman/Bruno/Insomnia collections, API tests, and gateway config (Kong, API Gateway, Nginx, Cloudflare) where rate limits, auth and rewrites may live outside the app.

## Frameworks that serialise models

Frameworks that offer one-line serialisation of a model (ORM `toJSON`, DRF `ModelSerializer` with `fields = '__all__'`, Rails `render json: @record`, Spring entities returned directly) are the usual source of excessive data exposure and mass assignment. In review, grep for those patterns first.

## OpenAPI tooling

- Frameworks like FastAPI, NestJS (with its OpenAPI module), tsoa, Springdoc and others generate specs from code; Zod/Valibot/TypeBox/Pydantic schemas can be the single source for validation and spec, which supports `data-validation`'s one-schema rule.
- Spec-first workflows generate server stubs and clients from the document; check that generated code is regenerated in CI and not hand-edited.
- Linters (for example Spectral-style rule sets) and breaking-change diff tools exist for OpenAPI; recommend the category and check what the project already uses.
- Contract-testing tools can replay spec examples against the server or consumer-driven pacts; see `testing/techniques.md`.

## Serverless and edge

- Cold starts and platform timeouts make long operations async by necessity (`reliability.md`).
- Rate limiting and idempotency storage need shared state (a database or key-value store), not in-memory counters per instance.
- Platform request/response size limits shape upload and export design.

## Mobile and long-lived clients

- Clients may be months behind: favour additive changes, open enums, tolerant readers, and forced-upgrade responses (a dedicated problem `type` and `426`-style handling agreed with the app) for security fixes.
- Offline-capable apps send queued writes later: idempotency keys and version checks are mandatory, and timestamps from the device can't be trusted for ordering.

## Public APIs and developer experience

- API keys per application with names, scopes, last-used time and rotation; a sandbox environment with test data; a status page; stable docs with examples in common languages; SDKs generated or hand-written.
- Webhook signing secrets and a tester in the dashboard.
- Quotas and plans reflected in the API (distinct problem types, headers).
