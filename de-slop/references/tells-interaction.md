# Interaction Tells

Reflex interactions are motion and feedback added because they are easy, not because the user needs them. The reverse also counts: the real states nobody built.

## Signals

| Signal | Utility-class form | CSS / JS form |
|--------|--------------------|---------------|
| Reflex hover | `hover:scale-105`, `hover:-translate-y-1`, `hover:shadow-xl` | `:hover { transform: scale(...) / translateY(...) }` |
| Blanket transitions | `transition-all duration-300` | `transition: all .3s` |
| Scroll reveal | `animate-in fade-in`, `whileInView`, AOS | IntersectionObserver adding an opacity/translate class |
| Decorative infinite motion | `animate-pulse`, `animate-bounce`, `animate-ping` | `animation: ... infinite` |
| Toasts | `toast(`, `useToast`, sonner, react-hot-toast | notification library calls |
| Confirmation modals | `AlertDialog`, "Are you sure" | `confirm(`, dialog components |
| Loading | `animate-spin`, `Loader2`, `Skeleton`, `isLoading` | spinner components |
| Reduced motion | `motion-reduce:*` | `prefers-reduced-motion`, `useReducedMotion` |

Count how many distinct motion recipes exist and whether each carries a purpose.

## Patterns

| Pattern | Why it reads as generated | Usually fine when |
|---------|--------------------------|-------------------|
| Scale, lift and bigger shadow on every card and button hover | One hover recipe for everything | Cards are genuinely clickable, and it is the only place it appears |
| Fade-up on scroll for every section | Motion with no purpose beyond "polish" | Sequenced storytelling on a marketing page, once |
| `transition: all` at 300ms everywhere | Animates properties nobody meant to | Scoped transitions on specific properties |
| Infinite pulse or bounce on badges, CTAs, icons | Draws attention to nothing in particular | A live indicator with real meaning |
| Animated gradient borders, shimmer buttons, cursor spotlight | Effects showcase | Landing hero, one element |
| A toast for every success | Repeats what the UI already shows | The action has no visible result elsewhere |
| Confirmation modal for reversible or trivial actions | Defensive reflex with no safety gain | Destructive, irreversible actions (better with undo) |
| Spinner for every load | No thought about what is loading | Short, unknown-duration action |
| Skeletons that don't match the real layout | Generic grey bars | The skeleton mirrors the final structure |
| Empty state = icon plus "No items found" | Never designed | It teaches the next action |
| Error state = "Something went wrong" plus Retry | Generic catch-all | The error is specific and actionable |
| Buttons with no distinct pressed, disabled or loading state | Only hover was styled | The design system defines all states |
| `outline: none` with no replacement focus style | Removed and never replaced (an accessibility failure) | A custom focus ring exists |
| Heavy animation and no reduced-motion handling | Motion added without a fallback | Motion is minimal |
| Marquee or auto-scrolling logo strip | Motion for its own sake; a loop over 5s with no pause also fails WCAG 2.2.2 | A static row, or a pause control is present |
| Global `animation-duration: 0.01ms !important` as the only reduced-motion handling | Kills functional feedback too | Specific reduced variants exist and the blanket rule is a backstop |
| Hover that moves the thing under the pointer or its neighbours | Target jitters at the edge | A child lifts, not the hovered element |
| Every action blocks on a spinner | Default request/response flow | The action can fail in ways that matter |

## Check before reporting

- Count distinct motion recipes. Real systems have 2-4 with clear roles; slop has one applied everywhere.
- For each toast and modal, ask what the user learns that the screen doesn't already show.
- Trigger an empty list, a failed request and a slow request. Were those states designed?
- Never recommend removing motion that carries meaning (state change, spatial continuity). Replace decoration with information.
- Any recommendation touching motion keeps or adds reduced-motion support.
