# Ecosystem Notes

Read only the sections that match the project. Verify tool names and behaviour against current documentation; they change.

## Finding what the code reads (for config and env var checks)

Search the language's environment and config access, plus any schema/loader file (often the best source):

| Ecosystem | Typical access |
|-----------|----------------|
| JavaScript / TypeScript | `process.env.X`, `import.meta.env.X`, env schema files (zod/envalid/t3-env style), `next.config`, framework runtime config |
| Python | `os.environ[...]`, `os.getenv(...)`, pydantic `BaseSettings`, Django `settings.py`, `python-decouple`/`environs` |
| Go | `os.Getenv`, `viper`, `envconfig` struct tags |
| Ruby | `ENV[...]`, `ENV.fetch`, `Rails.application.credentials`, `config/*.yml` |
| Java / Kotlin | `@Value("${...}")`, `application.yml|properties`, `@ConfigurationProperties` |
| Rust | `std::env::var`, `clap` env attributes, `config`/`figment` |
| PHP | `env('X')`, `getenv`, Laravel `config/*.php` |
| .NET | `IConfiguration`, `appsettings*.json`, `Environment.GetEnvironmentVariable` |
| Containers / infra | `ENV` and `ARG` in Dockerfiles, `environment:` in compose, Helm values, Terraform variables, CI workflow `env:` |

Compare the set found in code and infra files to the documented set and to `.env.example`; report additions, removals and meaning gaps. Don't print values from real `.env` files.

## Doc generators and reference tooling

| Ecosystem | Common tools |
|-----------|--------------|
| JS / TS | TSDoc/JSDoc with TypeDoc or API Extractor; static site generators (Docusaurus, VitePress, Astro Starlight, MkDocs-style tools) |
| Python | Docstrings + Sphinx or MkDocs (mkdocstrings); doctest; pydantic/FastAPI generate OpenAPI |
| Rust | `cargo doc`, doc tests via `///` examples, mdBook |
| Go | `go doc`, pkg.go.dev conventions, testable `Example` functions |
| Java / Kotlin | Javadoc, Dokka |
| .NET | XML doc comments, DocFX |
| Ruby | YARD, RDoc |
| API specs | OpenAPI/AsyncAPI renderers; GraphQL schema docs from descriptions |

Prefer the generator the project already uses. Check it runs in CI and that the published output matches the current version.

## Library and package projects

- Packaging metadata is documentation: description, keywords, repository, homepage and README render on the registry page. Check they are filled and current.
- Document supported language/runtime versions, platforms, semver policy, and deprecation approach.
- Include a runnable minimal example and a link to full reference.
- Changelog and migration guides are first-class (`guides-and-ops.md`).

## Monorepos

- A root README with a map of packages/apps, shared tooling and how to bootstrap; per-package READMEs that cover what is specific to that package.
- One place for cross-cutting docs (architecture, conventions); don't copy them into each package.
- Agent files can be scoped per directory where the tool supports it (`agent-docs.md`).
- Check that workspace commands in docs match the workspace tool in use.

## Applications and services

- Environments and deployment (`guides-and-ops.md`), config reference, runbooks per alert, dependency list with failure behaviour.
- Data model and migrations documented from the schema; seed data and test accounts (fake) explained.
- Feature flags: list, purpose, owner, removal plan.

## Data and ML projects

- Datasets: source, schema, refresh cadence, quality checks, ownership, licensing and privacy handling (`data-validation`).
- Pipelines: inputs, outputs, schedule, failure handling, backfill procedure.
- Models: training data, features, evaluation metrics and their limits, intended use and known failure modes, how to reproduce a run, versioning. Notebooks need environment and run-order notes and shouldn't be the only record.

## Infrastructure as code

- Module/stack docs: purpose, inputs, outputs, examples; auto-generated from variable and output definitions where tools exist.
- Environment inventory, blast radius notes, and apply/rollback procedure; never include real account IDs or secrets.

## Open source

- `LICENSE`, `CONTRIBUTING`, `CODE_OF_CONDUCT`, `SECURITY` (how to report vulnerabilities privately), issue and PR templates, governance notes if multiple maintainers.
- A support policy: where to ask questions, expected response, supported versions.

## Internal tools

- Owner and on-call, purpose in one paragraph, where it runs, how to get access, who uses it, and the retirement plan. Short is fine; missing owner is not.
