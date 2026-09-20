# Interaction Tells

Reflex interactions: motion and feedback added because it is easy, not because the user needs it. Also the reverse: the real states nobody built.

## Grep Patterns

```bash
# Reflex hover effects
grep -rnE "hover:scale-|hover:-translate-y|hover:shadow-(lg|xl|2xl)|group-hover:translate|hover:brightness" --include="*.tsx" | head -30

# Blanket transitions
grep -rnE "transition-all|duration-(300|500)|ease-in-out" --include="*.tsx" --include="*.css" | head -30

# Scroll-reveal / fade-in-on-everything
grep -rnE "framer-motion|motion\.(div|section)|whileInView|initial=\{\{ *opacity: *0|AOS|animate-fade|animate-in|fade-in|slide-in" --include="*.tsx" --include="*.css" | head -30

# Decorative infinite animation
grep -rnE "animate-(pulse|bounce|ping|spin)|@keyframes|animation:.*infinite" --include="*.tsx" --include="*.css" | head -20

# Toast on every action
grep -rnE "toast(\.|\()|useToast|sonner|react-hot-toast|Toaster" --include="*.tsx" | head -30

# Confirmation modals
grep -rnE "AlertDialog|confirm\(|Are you sure|ConfirmDialog|useConfirm" --include="*.tsx" | head -20

# Loading: spinner vs skeleton vs nothing
grep -rnE "Loader2|Spinner|animate-spin|Skeleton|isLoading|isPending" --include="*.tsx" | head -30

# Empty and error states
grep -rniE "no (results|data|items) (found|yet)|nothing (here|to show)|empty|error boundary|ErrorBoundary|catch *\(" --include="*.tsx" | head -30

# Reduced motion support
grep -rnE "prefers-reduced-motion|motion-reduce|useReducedMotion" --include="*.tsx" --include="*.css" | head
```

## Patterns

| Pattern | Why it reads as AI | Usually fine when |
|---------|-------------------|-------------------|
| `hover:scale-105` + `hover:shadow-xl` + `transition-all` on every card and button | One hover recipe for everything | Cards are genuinely clickable and it is the only place it appears |
| Fade-up on scroll for every section | Motion with no purpose beyond "polish" | Sequenced storytelling on a marketing page, once |
| `transition-all duration-300` everywhere | Animates properties nobody meant to animate | Scoped transitions on specific properties |
| Infinite pulse/bounce on badges, CTAs, or icons | Draws attention to nothing in particular | Live status indicator with real meaning |
| Animated gradient borders / shimmer buttons / spotlight-follow-cursor | Effects showcase | Landing hero, one element |
| Toast for every success ("Saved successfully!") | Feedback that repeats what the UI already shows | Action has no visible result elsewhere |
| Confirmation modal for reversible or trivial actions | Defensive reflex; friction with no safety gain | Destructive and irreversible actions |
| Spinner on every load | No thought about what is loading | Short unknown-duration action |
| Skeleton loaders that don't match the real layout | Generic grey bars | Skeleton mirrors final structure |
| Empty state = icon + "No items found" | Placeholder never designed | Empty state teaches the next action |
| Error state = "Something went wrong" + Retry | Generic catch-all | Error is specific and actionable |
| Buttons with no distinct pressed/disabled/loading state | Only hover was styled | Design system defines all states |
| No focus-visible styling beyond browser default (or `outline-none`) | Removed and never replaced | Custom focus ring exists |
| No `prefers-reduced-motion` handling alongside heavy animation | Motion added without a fallback | Motion is minimal |
| Optimistic UI absent: every action blocks on a spinner | Default request/response flow | Action can fail in ways that matter |

## What to check before reporting

- Count the distinct motion recipes. Real systems have 2-4 with clear roles; slop has one applied everywhere.
- For each toast and modal, ask what the user learns that the screen does not already show.
- Open the app: trigger an empty list, a failed request, a slow request. Were those states designed?
- Never recommend removing motion that carries meaning (state change, spatial continuity). Recommend replacing decoration with information.
- Any recommendation touching motion must keep or add `prefers-reduced-motion` support.
