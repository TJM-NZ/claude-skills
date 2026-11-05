# State and Data Flow

Where each piece of information lives, who may change it, and how changes reach everyone who shows it. Defects here appear to users as stale screens, vanished input, and numbers that disagree.

Speed of loading (waterfalls, over-fetching, bundle size) belongs to `perf-check`. Here the concern is correctness and coherence.

## Search patterns

```bash
# Client state containers and stores
grep -rnE "createStore|configureStore|createSlice|useReducer|createContext|zustand|jotai|recoil|pinia|Vuex|useStore|writable\(|signal\(|BehaviorSubject|@State|@Published|ViewModel|StateFlow|MutableLiveData" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.vue" --include="*.svelte" --include="*.swift" --include="*.kt" . | grep -v node_modules | head -40
# Server-state / data-fetching libraries and cache keys
grep -rnE "useQuery|useMutation|useSWR|queryKey|invalidateQueries|mutate\(|revalidate(Path|Tag)?|cache:|loader\b|createResource|useFetch|useAsyncData|apollo|urql|relay|trpc" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.vue" --include="*.svelte" . | grep -v node_modules | head -40
# The same state in several places
grep -rnE "useSearchParams|URLSearchParams|query\.|useRouter\(\)\.query|localStorage|sessionStorage|document\.cookie|indexedDB" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.vue" . | grep -v node_modules | head -30
# Derived state copied into state
grep -rnE "useEffect\([^)]*\)|watch\(|\$:|set[A-Z][A-Za-z]*\(" -A2 --include="*.tsx" --include="*.jsx" --include="*.vue" --include="*.svelte" . | grep -E "set[A-Z]|\.value\s*=" | head -30
# Forms and drafts
grep -rnE "useForm|Formik|react-hook-form|<form|onSubmit|FormData|draft|autosave|beforeunload|isDirty|dirty" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.vue" --include="*.svelte" . | grep -v node_modules | head -30
# Mutations (writes) and what they update afterwards
grep -rnE "method:\s*['\"](POST|PUT|PATCH|DELETE)|axios\.(post|put|patch|delete)|\.post\(|\.put\(|\.patch\(|\.delete\(|useMutation|action\b" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.vue" --include="*.svelte" . | grep -v node_modules | head -30
```

## Checks

### One source of truth per fact
For each important fact (current user, cart, selected item, filters, draft, notification count, permission set), identify where it lives. Defects:
- **Two owners:** the same fact in the URL *and* component state *and* a store, with copying between them; they disagree after back, refresh or an update elsewhere. Choose one owner and derive the others.
- **Wrong owner:** state that should survive refresh or sharing kept only in memory (should be the URL, server or persisted storage); state that only one component needs kept globally (needless coupling); identity/permission/cart state kept per component and refetched or desynchronised.
- **Server data copied into client state** (fetched, then put into `useState` or a store and edited) and now stale: prefer a server-state cache with keys and invalidation, and local state only for genuinely local edits.
- **Derived values stored:** a total, a filtered list, a "isValid" flag held in state and updated by effects. It will go stale when a dependency changes through a path the effect misses. Compute it from its sources.

### Writes reach every reader
After a mutation, every place that shows the affected data must update:
- Cache invalidation or revalidation after create/update/delete for **all** keys/pages that include the entity (the list, the detail, the counts, the search results, the dashboard).
- Navigation after a write shows the new data, not a cached old copy (a list that doesn't include the item just created).
- Optimistic updates have a rollback and an error message when the server rejects.
- Writes from elsewhere (another tab, another user, a background job, a webhook) reach an open screen when the product needs it: polling, subscriptions, refetch on focus/reconnect, or a clear "refresh" affordance. Otherwise the screen shows facts that stopped being true.
- Counts and badges (unread, cart count, notifications) share their source with the lists they summarise.

### Staleness is bounded and visible
Cached or offline data has a defined maximum age; screens that show money, stock, availability or status refetch before a decisive action; the user is told when data is old or refreshing. A confirmation that acts on stale data (checkout with a price that changed) revalidates server-side and tells the user what changed.

### Concurrent edits
Two editors, two tabs, or a user and an automated process changing the same record: last write wins silently is a defect for anything that matters. Look for version/ETag preconditions, conflict messages, or merge; for lists, stable identifiers rather than index positions.

### Forms, drafts and input preservation
- **Input survives:** validation errors, failed submissions, navigation away and back, refresh (for long forms), session expiry and slow networks must not clear what the user typed. Failed submit that resets the form is a Critical or High finding on a key journey.
- **Drafts:** long or valuable input (posts, applications, configurations) autosaves to the server or storage and can be resumed; abandoned drafts expire with notice.
- **Dirty-state protection:** leaving a form with unsaved changes asks, without trapping the user.
- **Defaults and prefill:** values the system already knows are prefilled; changing a prior step recomputes what depends on it (change country, shipping options update).
- **Submit once:** the button disables or the handler deduplicates while pending, and the server is idempotent (`backend-workflows.md`).
- **Server-side errors map to fields** and survive a round trip.

### Identity, session and permissions as state
Current user, roles and feature access are loaded once, shared, and refreshed on change (login, logout, role change, plan change). After logout all user-scoped caches and stores are cleared (otherwise the next user on a shared device sees the previous user's data: also `security-audit`). Role changes take effect without a full reload or are explained.

### Loading, error and empty are states too
Every data-dependent screen models four states: loading, error, empty and loaded. Common defects: spinner forever on failure; empty list shown while loading (looks like "no data"); error swallowed so the screen shows stale or blank content; loading state resets scroll or input on every refetch.

### Boundaries between layers
Business rules inside components, fetch calls inside event handlers, and duplicated transformation of the same API data in several places make a flow hard to change and let copies diverge. Note when these have already produced inconsistent behaviour (two screens computing the same total differently: Medium to High), then hand the structural clean-up to `refactor`.

### Types at the data boundary
Casting API responses (`as Type`) instead of parsing them means the UI trusts a shape the server may not send; mismatches show as blank sections or crashes mid-journey (`data-validation`).

## Anti-patterns

- The same filter in the URL, a store and component state
- `useEffect` that copies props or server data into state
- List page that doesn't refresh after a create, and shows the old list
- Optimistic update with no rollback
- Form resets on a failed submit; long form with no draft
- Counters maintained separately from the data they count
- Cart or user data kept in per-component state
- Stores not cleared at logout
- Loading and empty states indistinguishable; errors swallowed
