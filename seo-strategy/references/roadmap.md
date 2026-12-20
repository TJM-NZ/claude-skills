# Prioritisation, Roadmap and Cadence

A backlog becomes a roadmap only when each item has an owner, an effort, an expected effect and a measure. Practitioner sources converge on this and on impact-effort scoring; no single framework is standard.

## Score

Per item, 1-5 each:

| Factor | Question |
|--------|----------|
| Impact | How much of the primary outcome could it move, given the pages and queries it touches? Weight by value of the pages |
| Confidence | How sure are we? Measured data and documented behaviour score high; practitioner tactics and estimates score low |
| Effort | Hours, by owner (developer, writer, designer, owner). Convert to a 1-5 band and keep the hours in the table |

**Score = Impact × Confidence ÷ Effort.** Use the score to order, not to decide: then apply these overrides.

1. **Blockers first.** Anything that stops important pages being crawled, indexed or measured (`seo-audit` Critical, missing analytics) goes before any score.
2. **Dependencies.** A cluster needs its hub and its tracking; list `Depends on`.
3. **Unblocks others.** A template change that fixes 500 pages, or a CMS field writers need, beats a one-off.
4. **Quick wins vs slow wins.** Quick wins can have the top score and still not drive the outcome. Keep at least one big bet in each horizon.
5. **Reality check on capacity.** Sum the hours per owner against what they have. Cut to fit; don't schedule fantasy.

## Horizons

| Horizon | Typical content |
|---------|-----------------|
| Now (0-30 days) | Measurement set-up, indexing blockers, fixes to top conversion pages, titles and descriptions on key pages, the first high-fit pages from the keyword map |
| Next (30-90) | First cluster, refreshes of pages ranking on page two, internal-link plan, first authority moves |
| Later (90+) | Larger clusters, programmatic pages after a test batch, research or tool assets, new markets |

## Ticket format

```
Title: [verb + object]
Outcome served: [KPI]
Pages/queries: [...]
Why: [evidence level + source]
Done when: [verifiable]
Owner / hours: [...]
Depends on: [...]
Measure: [metric, source, review date]
```

Frame requests to developers by what else they gain (speed, reliability, fewer bugs) as well as the SEO gain; engineering has its own backlog.

## Measurement and annotation

Record the date of every deploy and content release (a dated change log). Review in equal windows, allow for seasonality, and don't credit one change for a move without checking other releases and search updates. Allow at least a week after a confirmed core update finishes before judging effects.

## Cadence

| When | What |
|------|------|
| Weekly or on deploy | Anomaly check: indexing, impressions, clicks, errors; regressions after releases |
| Monthly | Leading indicators, roadmap progress, re-score the next items |
| Quarterly | Outcome vs target, competitor and SERP refresh, goal still right? |

Batch deep work (crawls, keyword refreshes, backlink reviews); daily checks are for anomalies only.

## Reporting

One page for the owner: outcome vs target, what moved and why (with evidence level), what shipped, what's next, what's blocked. Explain what the numbers mean for decisions.

## When a plan should say "don't"

Say so when organic search can't plausibly serve the goal (private tool, no demand for the offer, a model where paid or partnerships fit better), or when foundations are broken enough that strategy work should wait for `seo-audit` fixes.
