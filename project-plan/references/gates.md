# Gate checklists

Pass only with file evidence. S tier: ask the G-questions in one line each, record one line in Overview. M/L: full list. L: write decision + decider + date in the Overview gate log.

## G1 - Worth shaping? (Frame → Shape)
- [ ] Problem stated plainly, with evidence (not just a solution idea)
- [ ] Success criteria measurable ("done when ...")
- [ ] Out-of-scope listed
- [ ] Appetite set (time, money)
- [ ] Owner / decider named
- [ ] Simplest alternative considered (including "do nothing" and "buy/borrow")
- Kill signal: nobody can say what success looks like, or the cost of doing nothing is low

## G2 - Bet / commit? (Shape → Plan)
- [ ] Approach fits inside appetite
- [ ] No-gos / rabbit holes named
- [ ] Top risks and assumptions in RAID, each with an owner and a first test or mitigation
- [ ] Key decisions recorded (ADR) incl. rejected options
- [ ] Dependencies identified (people, money, hardware, accounts, approvals)
- [ ] L: budget + stakeholders confirmed
- Kill signal: approach doesn't fit appetite and scope can't be cut; a critical assumption is unvalidated and untestable cheaply

## G3 - Ready to start? (Plan → Deliver)
- [ ] Deliverables broken down by outcome (nouns), each with a done-test and owner
- [ ] Ordered, with milestones (M/L) and dependencies visible
- [ ] Kanban populated from deliverables; first card is the riskiest or most uncertain thing
- [ ] Resources/materials/access in hand or ordered (lead times checked)
- [ ] Pack items present (software: acceptance criteria; physical: BOM + budget; business: owner per deliverable)

## G4 - Done by definition? (Deliver → Close)
- [ ] Every success criterion from Problem & Success verified, with evidence noted
- [ ] All deliverables done or consciously dropped (with a decision)
- [ ] Open RAID items resolved, accepted or handed over
- [ ] Handover: docs, access, how to operate/maintain, who owns it now
- [ ] Follow-ups captured as cards or new projects (not left in heads)

## Recurring review (Deliver stage, weekly for L, fortnightly M, ad hoc S)
RAID: new risks? assumptions proven/broken? issues owned? Kanban: anything blocked > 1 week? Appetite: burned vs remaining. Bump `last_reviewed`.
