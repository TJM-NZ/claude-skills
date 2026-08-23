# README Quality

The README is the front door of a project. It should answer four questions in order: what is this, how do I run it, how do I use it, what do I need to know to contribute. A README that fails the first question gets closed immediately.

## Grep Patterns

```bash
# No README at all
find . -maxdepth 2 -iname "readme*" | grep -v node_modules | grep -v .git | head -5

# README present but nearly empty
wc -l README.md 2>/dev/null || echo "no README.md"

# Outdated package manager references
grep -rn "npm install\|yarn add\|npm run" README.md 2>/dev/null | head -10

# Missing environment variable documentation
grep -rn "process\.env\.\|os\.environ\.\|getenv(" --include="*.ts" --include="*.py" --include="*.js" | grep -v "//\|#\|test\|spec" | grep -oP '(?<=process\.env\.)[A-Z_]+|(?<=os\.environ\[.\')[A-Z_]+|(?<=getenv\(.\')[A-Z_]+' | sort -u

# Check .env.example exists
find . -maxdepth 2 -name ".env.example" -o -name ".env.sample" -o -name ".env.template" | head -5
```

## Required sections

Every project needs these. Audit each for presence and quality:

### 1. Name and one-line description

The first thing a reader sees. Should say what the project does, not what it is called.

```markdown
# Remixipe
Community recipe platform — save, version, and share recipes with variation tracking.
```

Not: `# Remixipe` with no description, or `# Remixipe — A Next.js application`.

### 2. Quick start

The reader should be able to run the project in under 5 minutes. Test this by following the instructions as written.

```markdown
## Quick start
\`\`\`bash
git clone https://github.com/org/repo
cd repo
cp .env.example .env   # fill in required values
npm install
npm run dev
\`\`\`
Open http://localhost:3000
```

Red flags:
- Instructions that require prior knowledge ("configure your database") with no detail
- Missing steps that the author does automatically because they've done it 50 times
- Instructions that only work on the author's machine (hardcoded paths, OS-specific commands)

### 3. Environment variables

Every required env var documented with: the name, what it does, where to get the value, and whether it's required or optional.

```markdown
## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | Yes | Random secret for session signing — generate with `openssl rand -base64 32` |
| `STRIPE_SECRET_KEY` | Yes | Stripe API key from dashboard.stripe.com |
| `SENDGRID_API_KEY` | No | Email sending — omit to skip email in development |
```

A `.env.example` file alongside the README satisfies this — check that it's up to date with the actual variables in use.

### 4. Usage / key features

What can a user actually do? A few sentences or bullets on the main capabilities. Not a feature dump — the 3–5 things that define the product.

For developer tools/libraries: a code example is worth a hundred words of prose.

```markdown
## Usage
\`\`\`ts
import { Validator } from '@myorg/validator'

const v = new Validator({ strict: true })
const result = v.validate(data, schema)
if (!result.ok) console.log(result.errors)
\`\`\`
```

### 5. Stack / architecture (for non-trivial projects)

A one-paragraph or bullet-point summary of the technical architecture. Saves the next developer 30 minutes of file exploration.

```markdown
## Stack
Next.js App Router · Prisma + PostgreSQL · Tailwind · NextAuth · Resend (email)

Frontend → API routes → Prisma ORM → Postgres
Cron jobs run via Vercel cron calling internal API routes
```

### 6. Contributing / development

How to run tests, linting, and make a PR. Required for open source; useful for team projects.

```markdown
## Development
\`\`\`bash
npm test          # unit tests
npm run test:e2e  # Playwright tests (requires running dev server)
npm run lint      # ESLint + TypeScript check
\`\`\`
Branch from main, open a PR — CI must pass.
```

## Quality checks

Beyond presence, check quality:

- **Accuracy** — do the install instructions actually work? Grep for version numbers or package names that may have changed.
- **Brevity** — is the README longer than it needs to be? A README is not documentation; link to docs for detail.
- **No marketing copy** — "blazing fast", "developer-friendly", "powerful" — these say nothing. Replace with specifics.
- **Code examples** — if the project is a library or CLI, there must be code examples. Prose alone is insufficient.
- **Badges** — build status, coverage, npm version badges are fine and useful. More than 6 is excessive.

## What does NOT belong in a README

- Full changelog (use CHANGELOG.md)
- Detailed API reference (use docs/ or auto-generated docs)
- Licence text body (reference the LICENSE file, don't paste it)
- Internal implementation notes (belongs in code comments or ADRs)
- Long lists of every feature (landing page copy, not README)
