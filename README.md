# Claude Code Skills

A collection of professional skills for [Claude Code](https://claude.com/claude-code).

## Skills

### Code Quality & Analysis

| Skill | What it does |
|-------|-------------|
| `technical-review` | Correctness bugs, shippability verdict, AI tells, code quality. See also: `refactor`, `code-efficiency` |
| `refactor` | Structural debt — module boundaries, naming, dead code, AI-generated bloat. See also: `technical-review`, `code-efficiency` |
| `code-efficiency` | Architectural efficiency — redundant layers, data flow waste, systemic patterns across 10+ files |
| `logic-check` | Logic/convention check before shipping — auth flows, i18n parity, mutation handlers, project conventions |

### Performance

| Skill | What it does |
|-------|-------------|
| `perf-check` | Full-stack performance — N+1 queries, missing DB indexes, bundle size, caching, re-renders |
| `cpu-optimisation` | CPU-only deep dive with per-finding UX-impact scoring — compute, async, rendering, imports |

### Workflow & Data

| Skill | What it does |
|-------|-------------|
| `workflow-audit` | User flows, routing tangles, state management, waterfall fetches, logic in wrong layer |
| `data-validation` | Validation audit — input, schema, business rules, integrity, finance, AI/ML (modular sub-references) |

### Architecture

| Skill | What it does |
|-------|-------------|
| `auth-design` | Auth/authorization architecture — entity model, permission matrix, flows, provider recommendation |
| `api-design` | Design or review a REST API — naming, response shapes, error contract, pagination, versioning |
| `social-audit` | Retention mechanics audit — hook cycle (trigger/action/reward/investment), dark patterns |

### Testing

| Skill | What it does |
|-------|-------------|
| `testing` | Test quality audit + test writing — unit, integration, E2E patterns; finds smells and coverage gaps |

### Security & Compliance

| Skill | What it does |
|-------|-------------|
| `security-audit` | OWASP Top 10 — injection, auth, crypto, API, infra, dependencies |
| `accessibility` | WCAG 2.2 AA audit — semantics, keyboard, contrast, forms, images, dynamic content (6 modular sub-references) |

### SEO & Discoverability

| Skill | What it does |
|-------|-------------|
| `seo-audit` | Technical SEO — metadata, schema markup, crawlability, Core Web Vitals, mobile |
| `geo-audit` | GEO (AI discoverability) — structured data for ChatGPT/Perplexity/Gemini, conversational alignment |

### Copywriting

| Skill | What it does |
|-------|-------------|
| `copywrite` | Umbrella copywriting skill — routes to sub-references by type |
| Sub-references | `copy-hero`, `copy-sales`, `copy-email`, `copy-ux`, `copy-seo`, `copy-tone` |

The `copy-seo` reference covers full-page SEO copy: H1, H2s, body opening, meta, OG, anchor text.

### Design

| Skill | What it does |
|-------|-------------|
| `design-system` | Establish design tokens — colour, typography, spacing, component patterns (run once per project) |
| `design` | Design distinctive UI sections and components; avoids generic template patterns |
| `design-interactions` | Microinteractions and motion — avoids generic hover/fade/scale defaults |
| `de-slop` | Audit for generic AI look and feel — visual, layout, interaction, UI copy; recommends replacements, fixes only when asked |

### Observability & Resilience

| Skill | What it does |
|-------|-------------|
| `observability` | Observability audit — structured logging, error tracking, metrics/health checks (3 sub-references) |
| `resilience` | Resilience audit — error handling strategy, retry/backoff/circuit-breakers, timeouts/degradation |

### Documentation

| Skill | What it does |
|-------|-------------|
| `documentation` | Documentation audit + writing — README completeness, inline comment quality, API reference docs |

### Dependencies

| Skill | What it does |
|-------|-------------|
| `dep-audit` | Dependency audit — CVE vulnerabilities, outdated packages and EOL runtimes, unused deps, license compliance |

---

## Installation

```bash
git clone https://github.com/TJM-NZ/claude-skills.git ~/claude-skills
cd ~/.claude/skills

# Code quality
ln -s ~/claude-skills/technical-review technical-review
ln -s ~/claude-skills/refactor refactor
ln -s ~/claude-skills/code-efficiency code-efficiency
ln -s ~/claude-skills/logic-check.skill.md logic-check.skill.md

# Performance
ln -s ~/claude-skills/perf-check perf-check
ln -s ~/claude-skills/cpu-optimisation cpu-optimisation

# Workflow & data
ln -s ~/claude-skills/workflow-audit workflow-audit
ln -s ~/claude-skills/data-validation data-validation

# Architecture
ln -s ~/claude-skills/api-design api-design

# Observability & resilience
ln -s ~/claude-skills/observability observability
ln -s ~/claude-skills/resilience resilience

# Documentation
ln -s ~/claude-skills/documentation documentation

# Dependencies
ln -s ~/claude-skills/dep-audit dep-audit

# Testing
ln -s ~/claude-skills/testing testing

# Security & compliance
ln -s ~/claude-skills/security-audit security-audit
ln -s ~/claude-skills/accessibility accessibility

# SEO & discoverability
ln -s ~/claude-skills/seo-audit seo-audit
ln -s ~/claude-skills/geo-audit geo-audit

# Copywriting
ln -s ~/claude-skills/copywrite copywrite

# Design
ln -s ~/claude-skills/design design
ln -s ~/claude-skills/design-system design-system
ln -s ~/claude-skills/design-interactions design-interactions
ln -s ~/claude-skills/de-slop de-slop

# Architecture
ln -s ~/claude-skills/auth-design auth-design
ln -s ~/claude-skills/social-audit social-audit
```

## Usage

```bash
/technical-review     # Is this shippable?
/refactor             # What structural debt will compound?
/code-efficiency      # Where is the codebase doing more work than needed?
/logic-check          # Check auth/i18n/data-flow before a PR
/perf-check           # Find bottlenecks: DB, bundle, renders
/cpu-optimisation     # CPU audit with UX-impact scoring
/workflow-audit       # Untangle routing, state, and data flow
/data-validation      # Find validation gaps (input/schema/finance/AI)
/api-design           # Design or review a REST API
/observability        # Audit logging, error tracking, metrics
/resilience           # Audit retry logic, timeouts, graceful degradation
/testing              # Audit test quality or write missing tests
/security-audit       # OWASP security review
/accessibility        # WCAG 2.2 AA accessibility audit
/seo-audit            # Technical SEO audit
/geo-audit            # AI discoverability audit
/copywrite            # Write copy for any touchpoint
/design               # Design a section or component
/design-system        # Establish design tokens (run once)
/design-interactions  # Design microinteractions
/de-slop              # Audit for AI slop, recommend fixes
/auth-design          # Design auth architecture before coding
/social-audit         # Audit retention mechanics and hook cycle
/documentation        # Audit or write README, inline docs, API docs
/dep-audit            # Audit CVEs, outdated packages, unused deps, licenses
```

## Skill Structure

```
skill-name/
  SKILL.md          # Main skill definition
  references/       # Modular sub-skills loaded on demand
    sub-topic.md
```

Reference files let skills scope their analysis (e.g., `data-validation` loads only `validation-finance.md` for a finance audit).

## About

Created by [Teo McArthur](https://github.com/TJM-NZ) for use with Claude Code.

MIT License — see LICENSE.
