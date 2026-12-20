# Page Scorecard

A diagnostic rubric that rates one page on eight dimensions, 0-5 each. It shows where a page is weak and what to fix first. **It is not a ranking prediction.** Google publishes no page score; vendor content scores measure resemblance to current top results, and their reported correlation with rankings is weak and disputed. Do not add the dimensions into one "SEO score" or promise movement from a higher rating.

Use it for: a single URL on request ("score this page"), or sampled pages in a Full audit (one or two per template, at most about ten). The detailed checks live in `on-page.md`, `crawl-index.md`, `structured-data.md`, `page-experience.md` and `ai-discoverability.md`; the scorecard summarises them per page.

## The 0-5 scale

| Score | Meaning |
|-------|---------|
| 0 | Absent, broken or harmful (blocks the page's purpose) |
| 1 | Present but fails its purpose |
| 2 | Weak: major gaps a reader or crawler would notice |
| 3 | Adequate: meets the baseline, nothing distinguishing |
| 4 | Strong: minor gaps only |
| 5 | Exemplary: at least as good as the best results for the query, hard to improve |

Rules:
- Score only what was observed. Say what was checked; give "not assessed" (N/A) where data is missing, never a guess.
- A **5** needs a comparison with the top results for the query (`WebSearch` plus fetching the leaders). Without it, cap at **4**.
- Every score carries its evidence level and a one-line reason.
- Weight by page role (below), and fix low scores in dimension order only where it matters: if **Intent fit** is 0-1, other dimensions hardly matter until the page type is right; if **Technical eligibility** is 0, the page can't be found at all (report as Critical via `crawl-index.md`).

## Dimensions

| # | Dimension | Looks at | Evidence |
|---|-----------|----------|----------|
| 1 | **Intent fit** | The page type and answer match what the live SERP rewards; one primary topic; no cannibalising twin | Observed (SERP) |
| 2 | **Originality and substance** | Original information, analysis or first-hand material; complete treatment of the topic; real value compared with other results; not mass-produced or a rewrite of other sources | Documented (Google self-assessment questions) |
| 3 | **Sourcing and evidence** | Specific, verifiable facts with named sources; primary sources where they exist; quotations attributed; data the page generated itself. Attribution does not replace original effort (Google) | Documented + Research-backed (GEO study; may not generalise) |
| 4 | **Trust and authorship** | Byline leading to author information; expertise visible; accuracy (higher bar for health, finance and safety topics); AI use disclosed where not self-evident; no fabricated profiles; up-to-date | Documented (Who, How, Why) |
| 5 | **Structure and extractability** | Descriptive title and H1 that don't exaggerate; heading hierarchy that describes sections; answer near the top; scannable lists and tables; self-contained passages | Documented (title and heading questions) + Practitioner |
| 6 | **Internal links and discoverability** | Linked from relevant, crawlable pages; descriptive anchors; links onward to related pages; not an orphan | Practitioner (no official count) |
| 7 | **External authority** | Links and mentions from relevant, trusted pages; natural anchors; none from schemes (see `seo-strategy/references/authority.md`) | Practitioner. Needs Search Console Links or a link tool; otherwise N/A |
| 8 | **Technical eligibility** | Indexable, canonical, in the initial HTML, valid structured data that matches the page, acceptable Core Web Vitals and mobile experience | Documented |

### What 3 and 5 look like

| Dimension | 3 (adequate) | 5 (exemplary) |
|-----------|--------------|---------------|
| Intent fit | Right page type, answers the main question | Matches the dominant SERP format and also covers the follow-up questions the SERP shows |
| Originality | Accurate but similar to others | Original data, tool or first-hand material others cite |
| Sourcing | Some claims sourced | Every non-obvious claim sourced to a primary source; own data shown with method |
| Trust | Byline exists | Byline, credentials, reviewer where needed, update date, disclosure of method or AI use |
| Structure | Clear headings, answer in the first screen | Answer-first, descriptive headings, tables and lists where the content fits, passages quotable alone |
| Internal links | Linked from a hub | Linked from relevant pages with descriptive anchors; links onward to the next step |
| External authority | Some relevant links | Earned links and mentions from trusted, relevant sources, no scheme links |
| Technical | Indexable and valid | Also fast, stable, accessible, with markup that matches the page |

## Page role

The role decides which dimensions are the priority. Mark others secondary or N/A.

| Role | Priority dimensions | Usually N/A or secondary |
|------|--------------------|--------------------------|
| Money page (product, pricing, signup) | 1, 5, 8, 6, 4 | 3 unless claims are made; 7 often |
| Guide or article | 1, 2, 3, 4, 5 | |
| Tool or calculator | 1, 2, 5, 8 | 3 beyond the method and formulas |
| Comparison or alternatives | 1, 2, 3, 4 | |
| Hub or category | 1, 5, 6, 8 | 2 beyond curation |
| User-generated entity (recipe, listing, profile) | 1, 5, 8, 2 (the template's contribution) | 3 and 4 depend on who the author is |
| Docs or reference | 2, 3, 5, 6 | 7 |
| Utility (legal, contact) | 8 | the rest |

## Output

For one URL:

```
# Page Scorecard: [URL] | [date]
Role: [...] | Primary query: [...] | SERP checked: yes/no | Analytics/Search Console: yes/no

| Dimension | Score | Evidence | Reason |
| 1 Intent fit | 3 | Observed | ... |
...
Weakest priority dimensions: [two or three]
Fix first: [ordered, with effort]
```

For a sample: one row per page with the eight scores, then the template-level pattern ("every article scores 2 on sourcing: fix the template and the brief"). Fixes that apply to a template come before one-page fixes.

## Cautions

- Don't tell writers to hit a number. A 5 comes from the page being the best answer, not from ticking boxes.
- Third-party content scores (Surfer, Clearscope, MarketMuse) can suggest missing subtopics; they don't validate quality. Don't pad to raise one.
- Re-score after changes in the same way, so changes are comparable.
