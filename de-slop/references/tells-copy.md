# Copy Tells

UI text only: headings, taglines, buttons, empty/error/loading states, placeholders, seeded data. Long-form marketing copy belongs to `copywrite`.

## Grep Patterns

```bash
# Buzzwords
grep -rniE "seamless|effortless|elevate|unlock|supercharge|empower|revolutioni[sz]e|cutting-edge|next-generation|game-chang|streamline|leverage|robust|powerful|intuitive|all-in-one|take .* to the next level|reimagine" --include="*.tsx" --include="*.jsx" --include="*.vue" --include="*.html" --include="*.md" --include="*.json" | grep -v node_modules | head -40

# Stock CTAs and headings
grep -rniE "Get Started|Learn More|Sign Up Now|Start (Your )?(Free )?Trial|Join (Us|Now)|Welcome back|Welcome to|Everything you need" --include="*.tsx" --include="*.jsx" | head -30

# Generic states
grep -rniE "Something went wrong|An error occurred|Oops|No (results|data|items) found|Nothing (here|to show)|Loading\.\.\.|Please try again|Success!" --include="*.tsx" --include="*.jsx" --include="*.ts" | head -30

# Emoji in copy
grep -rnP "[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]" --include="*.tsx" --include="*.jsx" --include="*.json" | head -30

# Placeholder data
grep -rniE "John Doe|Jane Doe|Acme|Lorem ipsum|example@|test@|user@example|Jane Smith|Sarah (Johnson|Chen)|Alex (Johnson|Chen)|555-" --include="*.tsx" --include="*.ts" --include="*.json" | grep -v node_modules | head -20

# Em-dash density in UI strings
grep -rnE ">[^<]*—[^<]*<|\"[^\"]*—[^\"]*\"" --include="*.tsx" --include="*.jsx" | head -20
```

## Patterns

| Pattern | Why it reads as AI | Usually fine when |
|---------|-------------------|-------------------|
| Buzzword headings: "Elevate your workflow", "Unlock the power of…", "Seamless X" | Says nothing specific about the product | Never; rewrite with what it does |
| "Everything you need to [verb] your [noun]" | Stock section heading | Rare |
| Tricolon everywhere: "Fast, secure, and reliable" | Rhythm over substance | Three genuinely distinct proven claims |
| "Not just X, but Y" / "More than just a…" | Formula | Never |
| Em-dash-heavy taglines and subheads | Common generated cadence | Sparing, in real prose |
| "Welcome back! 👋" / "Hey there!" greetings | Forced friendliness | Brand voice is explicitly this |
| "Get Started" / "Learn More" on every button | Label describes nothing | Single primary CTA with obvious context |
| "Something went wrong. Please try again." | Error state never written | Truly unknown fault (and logged) |
| "No items found" / "Nothing here yet" | Empty state never written | Followed by a specific next action |
| "Success!" / "Saved successfully!" | Confirms the obvious | Rarely |
| Emoji in headings, buttons, and bullets | Decoration in place of language | Product voice is playful and consistent |
| Feature descriptions that are all one shape: verb + benefit + "your workflow" | Template sentence | Each description is concrete |
| Placeholder-looking data in production UI: John Doe, Acme Inc., Sarah Chen, 5-star round numbers | Seed data shipped | Clearly a demo |
| Round numbers and suspicious stats: "10x faster", "99.9%", "10,000+ users" | Invented proof | Verifiable and sourced |
| Title Case On Every Heading And Button | Default capitalisation | Style guide requires it |
| Exclamation marks in UI text | Forced enthusiasm | Celebration moments |

## What to check before reporting

- Read `tone.md` if present. Copy that matches it is Deliberate.
- Ask of each string: could a competitor paste this on their site unchanged? If yes, it is a tell.
- Recommendations must be **concrete rewrites** using facts from the codebase (what the feature actually does, what the data actually is). If the fact needed is unknown, say so and ask; never invent product claims.
- Prefer removing text to replacing it. A heading with no subheading is often better than a buzzword one.
- Error and empty states should say what happened and what to do, in the product's own words.
