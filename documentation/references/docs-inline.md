# Inline Documentation

The rule: comment the WHY, not the WHAT. Code says what it does. A comment that restates the code adds noise and rots (it gets out of sync without failing a build). A comment that explains a non-obvious decision has value that lasts.

Note: `technical-review` and `refactor` already flag bad comments (restating code, AI-generated prose, docstring-copies-signature). This reference focuses on what good inline documentation looks like and where it's actually missing.

## Grep Patterns

```bash
# Functions with no JSDoc in a library/public API context
grep -rn "^export function\|^export async function\|^export const.*=.*(" --include="*.ts" | grep -v "\.test\.\|\.spec\." | head -20

# Missing docstrings on public Python functions/classes
grep -rn "^def \|^class \|^    def " --include="*.py" | grep -v "test_\|__" | head -20

# Hardcoded magic values with no explanation
grep -rn "[^a-zA-Z][0-9]\{3,\}[^0-9]\|0\.[0-9]\{2,\}" --include="*.ts" --include="*.py" | grep -v "//\|#\|test\|spec\|ms\|px\|rem\|vh\|vw" | head -20

# TODO/FIXME with no context
grep -rn "TODO\|FIXME\|HACK\|XXX" --include="*.ts" --include="*.py" | grep -v "TODO:.*#\|TODO:.*ticket\|TODO:.*issue" | head -20

# Type assertions hiding complexity
grep -rn "as unknown as\|as any\|# type: ignore\|@ts-ignore" --include="*.ts" --include="*.py" | grep -v "test\|spec" | head -20
```

## When a comment is worth writing

### Non-obvious invariants

If another developer could read the code and reach a different, incorrect conclusion about how it works or must be used:

```ts
// Must be called after db.$connect() — calling before connection silently returns stale data
export async function seedDefaults() { … }

// Order matters: auth middleware must run before rate limiter
// (rate limiter reads req.user, which auth sets)
app.use(authMiddleware)
app.use(rateLimiter)
```

### Workarounds and known bugs

Code that looks wrong because it works around something external:

```ts
// React 18 double-invokes effects in strict mode in development.
// The cleanup function handles this, but logging here would show twice in dev.
useEffect(() => {
  // ...
  return () => cleanup()
}, [])

// Safari <16 doesn't support the at() method on typed arrays
// Remove this when Safari <16 is below our browser support threshold
const last = arr[arr.length - 1]
```

### Business rules embedded in code

Rules that exist because of a business or legal decision that isn't obvious from the code:

```ts
// Discount cap is 50% per finance policy — any promotional rules that
// would exceed this must be capped server-side, not just in the UI
const discountedPrice = Math.max(originalPrice * 0.5, originalPrice - discount)

// Free tier limited to 3 projects by pricing agreement with investors,
// not a technical constraint — do not increase without approval
const FREE_TIER_PROJECT_LIMIT = 3
```

### Performance decisions that look wrong

Code that chose a less obvious path for performance:

```ts
// Converting to a Map before lookup because this runs in a hot render path
// with 500+ items — O(1) lookup vs O(n) find saves ~20ms per render
const itemsById = useMemo(
  () => new Map(items.map(item => [item.id, item])),
  [items]
)
```

### Complex algorithms

If the implementation is derived from a paper, formula, or non-obvious approach:

```ts
// Levenshtein distance with Wagner-Fischer DP algorithm
// Reference: https://en.wikipedia.org/wiki/Wagner–Fischer_algorithm
function editDistance(a: string, b: string): number { … }
```

## JSDoc / Docstrings — when they add value

### Library public API

Functions exported from a library that other developers will call need documentation. The JSDoc should explain what it does, the constraints on inputs, and what it returns — things not obvious from the signature alone.

```ts
/**
 * Calculates the compound annual growth rate between two values.
 *
 * @param startValue - Must be positive and non-zero
 * @param endValue - Must be positive
 * @param years - Number of periods; must be > 0
 * @returns CAGR as a decimal (0.12 = 12%)
 * @throws {RangeError} if startValue is 0 or negative
 */
export function cagr(startValue: number, endValue: number, years: number): number
```

### Complex parameter objects

When a function takes an options object with non-obvious fields:

```ts
/**
 * @param options.retries - Max retry attempts before giving up (default: 3)
 * @param options.backoff - Initial backoff in ms; doubles each attempt (default: 100)
 * @param options.onlyIf - Predicate to decide if this error is retryable
 */
async function withRetry<T>(fn: () => Promise<T>, options?: RetryOptions): Promise<T>
```

### Python docstrings (public modules and functions)

```python
def calculate_tax(amount: Decimal, jurisdiction: str) -> Decimal:
    """
    Calculate tax for a given amount and jurisdiction.

    Uses the rates from the tax_rates table, which are updated quarterly.
    Does not handle tax-exempt products — callers must filter those out first.

    Args:
        amount: Pre-tax amount in the transaction currency. Must be non-negative.
        jurisdiction: ISO 3166-2 subdivision code (e.g. 'US-CA', 'GB-ENG').

    Returns:
        Tax amount to add to the original amount.

    Raises:
        UnknownJurisdictionError: If no rate exists for the given jurisdiction.
    """
```

## What does NOT need a comment or docstring

```ts
// Bad — restates the code
// Get the user by ID
const user = await getUser(id)

// Bad — explains what, not why
// Loop through items and add price to total
items.forEach(item => total += item.price)

// Bad — docstring copies the signature
/**
 * Creates a user with the given name and email.
 * @param name The user's name
 * @param email The user's email
 * @returns The created user
 */
async function createUser(name: string, email: string): Promise<User>

// Bad — TODO with no context
// TODO: fix this
const result = value ?? 0
```

## TODO hygiene

TODOs are acceptable as markers during development. Abandoned TODOs in production code are noise that erodes trust in comments generally.

Every TODO should have:
- **What needs doing**: specific enough to act on
- **Why it's deferred**: constraint, dependency, or decision
- **Reference**: issue number, ticket, or person who can explain

```ts
// Good
// TODO: replace with streaming response once OpenAI streaming is stable in Edge Runtime
// Tracked: github.com/org/repo/issues/234
const response = await openai.chat.completions.create({ … })

// Bad — no context, no owner, no ticket
// TODO: optimize this
```

## Anti-patterns

- Every function has a docstring, most of which say nothing (quantity over quality)
- Commenting out code and leaving it — delete it; git has history
- Section headers as comments (`// ===== UTILS =====`) instead of separate files
- Updating code but not the comment — the comment now lies
