# Motion and Microinteractions

Motion should communicate something: that an action registered, what changed, where something came from, or what to look at. If it communicates nothing, leave it out. A playful brand moves differently from a serious one; match the product's tone and the design system's motion tokens.

## Process

1. **Audit existing motion.** List the transitions, animations and keyframes present: which feel default, which states change with no feedback, which slow the user down.
2. **Propose per interaction point, two options.** Each states the trigger, what moves (which property), duration, easing, what it communicates, and the generic version it replaces.
3. **Build after approval**, using the project's animation approach (CSS transitions, keyframes, a motion library) and the motion tokens.

## Purposes

| Purpose | Example |
|---------|---------|
| Acknowledge | A control responds instantly to press or hover |
| Show what changed | A list item slides out where it was removed; a value flashes briefly when updated |
| Show origin and destination | A panel animates from the control that opened it |
| Guide attention | A new error draws the eye once, then settles |
| Express progress | Skeleton, determinate progress bar; never faked progress |

## Timing

Typical ranges from design practice. Tune per product, and go faster when in doubt.

| Type | Duration |
|------|----------|
| Hover, focus, press | 100-150 ms |
| Colour, border, small state change | 150-200 ms |
| Entrances, expand/collapse, slide | 200-300 ms |
| Exits | about 75% of the matching entrance |
| Page or large layout transitions | 300-500 ms |
| Stagger between list items | 30-60 ms, with a cap on total time |

Anything the user triggers directly must feel immediate.

## Easing

- `ease-out` for entrances (decelerate into place); `ease-in` for exits; `ease-in-out` for movement that stays on screen.
- Avoid linear for movement and size; it looks mechanical. Linear is right for constant-rate things such as a progress fill or a loading spinner rotation.
- Custom curves when defaults feel flat: a little overshoot can suit a playful product UI; on marketing pages never (see below).

## Properties and performance

- Animate specific properties, not `all`.
- Prefer `transform` and `opacity`; they avoid layout work. Avoid animating `width`, `height`, `top`, `left`.
- Use `will-change` only briefly on elements about to animate.
- Test on low-powered devices if the page is animation-heavy.

## Interaction types

- **Hover and focus:** only interactive elements get hover states. Focus is for accessibility and must be visible.
- **Press:** immediate response. Consider the async case: what shows while the action runs?
- **State transitions:** content appearing comes from somewhere, disappearing goes somewhere, changing morphs rather than cuts.
- **Scroll-triggered:** sparingly. Never hide content behind a reveal. Most content should simply be there.
- **Loading:** skeletons that match the final layout; the loading-to-loaded transition matters as much as loading.
- **Feedback and validation:** success is brief and calm; errors are noticeable without alarm; inline validation reads like a conversation, not an alarm.

## Reduced motion (required)

Respect `prefers-reduced-motion: reduce`. Replace movement (slides, parallax, zoom, bounce) with an instant change or a short fade. Keep functional feedback (progress, focus indication, state change), just without spatial motion.

```css
@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

That blanket rule is a last resort: it also kills functional feedback and fires `animationend` at once, so audits flag it. Define reduced variants for the specific animations that matter. Related WCAG criteria to verify against the W3C text: content that moves automatically for more than five seconds needs a way to pause, stop or hide it (2.2.2); no content flashing more than three times per second (2.3.1); motion triggered by interaction can be disabled (2.3.3, Level AAA).

## Physical metaphor

The best motion feels like it has weight, friction and inertia. Heavy things move slower and stop gently, light things snap, things fall faster than they rise. A tab sliding under a finger, a switch clicking, a stamp pressing are better references than mathematical easing.

## Marketing pages

Different from product UI: scroll reveals and openings are part of the page, and they are slower. Product UI keeps the timings above.

| Rule | Value |
|------|-------|
| Reveal | 600-900ms, about 14px travel up, text and pictures; stagger 60-90ms; things arriving together at most 240ms apart |
| Coverage | about a third to half of content sections move; the others stay still |
| Hero entrance | one entrance, done by about 900ms; reduced motion shows the finished hero |
| Pictures | quiet fade, once; no clip, scale or parallax unless it is the page's one picture move |
| Curve | `cubic-bezier(.16,1,.3,1)` or `(.22,1,.36,1)`; no plain `ease` |
| Hover | colour or fill, 100-400ms, no lift; picture zoom 1.02-1.06 only where the picture is the link; press .97 |
| Held stage | one pinned moment, 1-3 screens, changing at least half the screen; never past 4 screens, never wider than 55% of the screen |
| Count-up | 1.4s, never on a year or a price |
| Never | bounce, overshoot, scroll hijacking, a loop on a background, motion that hides words; a loop over 5s needs a pause button |

## Reflexes to question

`transform: scale()` on every hover, `transition: all 300ms` as a default, fade-up on every section when scrolled, infinite pulse on badges, bouncing CTAs, cards lifting on hover. Each can be right once, for a reason. `de-slop` lists the full set.

## Present

Interaction audit first, then proposals with exact property, duration and easing values, and ask which to build.
