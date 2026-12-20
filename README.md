# Claude Code Skills

A collection of professional skills for [Claude Code](https://claude.com/claude-code).

## Skills

### Code Quality & Analysis

| Skill | What it does |
|-------|-------------|
| `technical-review` | Review a change or area for correctness and merge-readiness — blocking/non-blocking findings, tests, project conventions and auth/i18n/mutation flows, ship verdict. Opt-in fix loop. See also: `refactor` |
| `refactor` | Structural debt, planned as small safe steps — duplication and boilerplate, layers and boundaries, naming, dead code, AI-generated bloat; hotspots from git history. See also: `technical-review` |

### Performance

| Skill | What it does |
|-------|-------------|
| `perf-check` | Performance audit from a problem statement — data access, compute, concurrency, caching, frontend/Core Web Vitals, memory. Findings carry confidence and a measure-it step |

### Workflow & Data

| Skill | What it does |
|-------|-------------|
| `workflow-audit` | Journey-first audit — dead ends, lost state, redirect loops, split sources of truth, backend processes that can end half-done |
| `data-validation` | Entry-point audit — parsing and constraints, schemas, business rules, stored-data integrity; optional finance and ML packs; read-only existing-data checks with consent |

### Architecture

| Skill | What it does |
|-------|-------------|
| `auth-design` | Design or review auth — threat model, tenancy and permission matrix, sign-in and recovery, sessions and tokens, build-vs-buy criteria |
| `api-design` | Design or review an HTTP API — consumers, resources, errors (RFC 9457), pagination, idempotency, versioning and deprecation, object-level authorization |
| `retention-audit` | Retention and engagement audit — activation, re-engagement and notifications, fit-checked habit mechanics, manipulative design and compliance exposure (replaces social-audit) |

### Testing

| Skill | What it does |
|-------|-------------|
| `testing` | Test strategy, audit and writing — risk-based gaps, tests that can't fail, flakiness; unit, integration, E2E; write mode verifies tests fail when behaviour breaks |

### Security & Compliance

| Skill | What it does |
|-------|-------------|
| `security-audit` | Defensive review from an attack-surface map — authn/authz, injection, web/API, secrets and crypto, data stores, infra and CI/CD, business logic, AI-app risks; confidence-rated, secrets redacted |
| `accessibility` | WCAG 2.2 AA audit — semantics, keyboard, contrast, forms and authentication, media, dynamic content, target size and reflow; includes a browser/manual testing method |

### SEO & Discoverability

| Skill | What it does |
|-------|-------------|
| `seo-audit` | SEO and AI-discoverability audit from a problem statement — crawl/indexing, on-page, structured data, page experience, AI answer visibility; live checks, evidence-labelled findings |
| `seo-strategy` | SEO and AI-search strategy, site-agnostic — infers business model and goals from the repo, then plans KPIs and baseline, keyword/intent map, competitor and SERP read, content architecture, authority and an effort-scored roadmap |

### Copywriting

| Skill | What it does |
|-------|-------------|
| `copywrite` | Write or audit copy for any touchpoint — heroes and sales sections, email, UX microcopy, SEO titles and metadata, brand voice. Starts from a short audience/offer brief |

### Design

| Skill | What it does |
|-------|-------------|
| `design-system` | Layered design tokens (primitive/semantic/component) with contrast checked in light and dark, component states, applied through the project's own token mechanism (run once per project) |
| `design` | Design a page, section or component from its job — two directions, all states, responsive plan and motion, built after approval |
| `de-slop` | Audit for generic AI look and feel on any styling stack — visual, layout, interaction, UI copy; recommends replacements, fixes only when asked |

### Observability & Resilience

| Skill | What it does |
|-------|-------------|
| `observability` | Observability audit — can the team detect, triage and diagnose production issues? Logging, error tracking, metrics and SLO alerting, tracing and correlation |
| `resilience` | Resilience audit — dependency map of timeouts, retries, isolation and fallbacks; error handling and health probes; failure mode and blast radius per finding |

### Documentation

| Skill | What it does |
|-------|-------------|
| `documentation` | Documentation audit, writing and upkeep — docs map by reader, accuracy against code, README, reference, guides and runbooks, decision records, agent files |

### Dependencies

| Skill | What it does |
|-------|-------------|
| `dep-audit` | Dependency audit — vulnerabilities ranked by known exploitation and reachability, outdated/EOL (checked live), unused deps, licences, supply-chain hygiene |

---

## Installation

```bash
git clone https://github.com/TJM-NZ/claude-skills.git ~/claude-skills
cd ~/.claude/skills

# Code quality
ln -s ~/claude-skills/technical-review technical-review
ln -s ~/claude-skills/refactor refactor

# Performance
ln -s ~/claude-skills/perf-check perf-check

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
ln -s ~/claude-skills/seo-strategy seo-strategy

# Copywriting
ln -s ~/claude-skills/copywrite copywrite

# Design
ln -s ~/claude-skills/design design
ln -s ~/claude-skills/design-system design-system
ln -s ~/claude-skills/de-slop de-slop

# Architecture
ln -s ~/claude-skills/auth-design auth-design
ln -s ~/claude-skills/retention-audit retention-audit
```

## Usage

```bash
/technical-review     # Is this shippable?
/refactor             # What structural debt will compound?
/perf-check           # Find bottlenecks: DB, CPU, caching, frontend, memory
/workflow-audit       # Trace key journeys for dead ends, lost state, half-done processes
/data-validation      # Find validation and integrity gaps at data entry points
/api-design           # Design or review an API contract
/observability        # Audit detect/triage/diagnose coverage
/resilience           # Audit timeouts, retries, isolation, degradation
/testing              # Test strategy, audit, or write missing tests
/security-audit       # Attack-surface-based security review
/accessibility        # WCAG 2.2 AA accessibility audit
/seo-audit            # SEO + AI discoverability audit
/seo-strategy         # SEO goals, keyword map, competitors, roadmap
/copywrite            # Write copy for any touchpoint
/design               # Design a section or component, including motion
/design-system        # Establish design tokens (run once)
/de-slop              # Audit for AI slop, recommend fixes
/auth-design          # Design or review authentication and authorization
/retention-audit      # Audit activation, re-engagement and manipulation risk
/documentation        # Audit, write or maintain docs (README, reference, guides, ADRs, agent files)
/dep-audit            # Audit CVEs, outdated packages, unused deps, licenses
```

## Skill Structure

```
skill-name/
  SKILL.md          # Main skill definition
  references/       # Modular sub-skills loaded on demand
    sub-topic.md
```

Reference files let skills scope their analysis (e.g., `data-validation` loads the finance pack only for money-handling code).

## About

Created by [Teo McArthur](https://github.com/TJM-NZ) for use with Claude Code.

MIT License — see LICENSE.
