# Copy Tells

UI text only: headings, taglines, buttons, empty/error/loading states, placeholders, seeded data. This file detects; rewriting belongs to `copywrite` (its `ai-tells.md` has the fuller word and pattern list).

## Signals

```
# Buzzwords
grep -rniE "seamless|effortless|elevate|unlock|supercharge|empower|revolutioni[sz]e|cutting-edge|next-generation|game-chang|streamline|leverage|robust|powerful|all-in-one|to the next level|reimagine" <src> | head -40

# Stock CTAs and headings
grep -rniE "Get Started|Learn More|Sign Up Now|Start (Your )?(Free )?Trial|Welcome (back|to)|Everything you need" <src> | head -30

# Generic states
grep -rniE "Something went wrong|An error occurred|Oops|No (results|data|items) found|Nothing (here|to show)|Please try again|Success!" <src> | head -30

# Placeholder data
grep -rniE "John Doe|Jane (Doe|Smith)|Acme|Lorem ipsum|user@example|test@|Sarah (Johnson|Chen)|Alex (Johnson|Chen)|555-" <src> | head -20

# Emoji in UI strings
grep -rnP "[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]" <src> | head -30
```

Search markup, templates, JSON/locale files and components. Adapt file filters to the stack.

## Patterns

| Pattern | Why it reads as generated | Usually fine when |
|---------|--------------------------|-------------------|
| Buzzword headings: "Elevate your workflow", "Unlock the power of...", "Seamless X" | Says nothing specific about the product | Never; rewrite with what it does |
| "Everything you need to [verb] your [noun]" | Stock section heading | Rare |
| Tricolon everywhere: "Fast, secure, and reliable" | Rhythm over substance | Three distinct, provable claims |
| "Not just X, but Y", "More than just a..." | Formula | Never |
| Em-dash-heavy taglines | Common generated cadence | Sparing, in real prose |
| "Welcome back! 👋", "Hey there!" | Forced friendliness | The brand voice is explicitly this |
| "Get Started" or "Learn More" on every button | The label describes nothing | A single primary CTA with obvious context |
| "Something went wrong. Please try again." | The error state was never written | A truly unknown fault that is logged |
| "No items found", "Nothing here yet" | The empty state was never written | It is followed by a specific next action |
| "Success!", "Saved successfully!" | Confirms the obvious | Rarely |
| Emoji in headings, buttons and bullets | Decoration in place of language | Playful voice, consistently |
| Feature descriptions all shaped verb + benefit + "your workflow" | Template sentence | Each one is concrete |
| Placeholder-looking data in production UI: John Doe, Acme Inc., round star ratings | Seed data shipped | Clearly a demo |
| Round or suspicious stats: "10x faster", "99.9%", "10,000+ users" | Invented proof | Verifiable and sourced |
| Title Case On Every Heading And Button | Default capitalisation | The style guide requires it |
| Exclamation marks in UI text | Forced enthusiasm | Celebration moments |
| Button labels "Discover", "Explore", "Read more", "More", "Click here" | Names no action or object | The label is followed by a specific object ("Explore the menu") |
| Virtue words about the client: honest, calm, quiet, simply, passionate | Claims the page should show instead | Quoted from a customer |
| Closing heading repeats the heading of the section above | Copy filler to finish the template | Never |
| Links to `#` or buttons that do nothing | Unfinished placeholder shipped | A real in-page anchor with a target |

## Check before reporting

- Read the voice or tone doc if present. Matching copy is Deliberate.
- Ask of each string: could a competitor paste this on their site unchanged? If yes, it is a tell.
- **Invented proof is a trust problem, not a style problem.** Fake testimonials, stats, logos or user counts are High impact regardless of how they read, and may have legal implications.
- Recommendations are concrete rewrites using facts from the codebase. If the needed fact is unknown, say so and ask; never invent product claims.
- Prefer removing text to replacing it. A heading with no subheading often beats a buzzword one.
- Error and empty states say what happened and what to do, in the product's own words.
