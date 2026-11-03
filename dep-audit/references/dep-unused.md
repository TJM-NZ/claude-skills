# Unused Dependencies

> Commands that download and run third-party code (`npx <tool>`, `pip install <tool>`) need the user's go-ahead before running.

Dead dependencies increase install time, bundle size, and attack surface. They also create noise — a future developer sees a package listed and assumes it's being used somewhere.

## Detection Commands

```bash
# Node.js — depcheck (broad, fast)
npx depcheck 2>/dev/null | head -60

# TypeScript / JS — knip (more thorough: also finds unused exports, files, types)
npx knip 2>/dev/null | head -80

# Python — find unused imports across codebase
pip install autoflake 2>/dev/null
autoflake --check --recursive --remove-all-unused-imports . 2>/dev/null | head -40

# Python — compare declared deps with imports
pip install pipreqs 2>/dev/null
pipreqs --print . 2>/dev/null | head -30

# Rust
cargo machete 2>/dev/null | head -30

# Ruby
bundle-stats 2>/dev/null | head -30
```

## Interpreting depcheck output

depcheck reports three categories:

```
Unused dependencies
* lodash
* moment
* @types/node

Unused devDependencies
* jest-circus
* @babel/plugin-transform-env

Missing dependencies
* uuid
```

**Unused dependencies** — listed in `dependencies`, no detected usage. High confidence these can be removed.

**Unused devDependencies** — listed in `devDependencies`, no detected usage. Lower risk to remove, but verify.

**Missing dependencies** — imported in code but not in `package.json`. May be resolved via a parent package but should be declared explicitly.

## False positives to watch for

depcheck and knip have known blind spots. Before removing any flagged package, check:

| Pattern | Example | Why it's a false positive |
|---------|---------|--------------------------|
| Peer dependencies | `react` listed in deps of a library | Required by consumers, not directly imported |
| Dynamic requires | `require(\`./plugins/${name}\`)` | Static analysis misses dynamic strings |
| CLI tools used in scripts | `concurrently`, `cross-env` | Run via `package.json` scripts, not imports |
| Type-only packages | `@types/node` | Used by TypeScript at compile time, not at runtime |
| Babel / PostCSS plugins | `@babel/plugin-transform-runtime` | Referenced in config files, not JS imports |
| Jest environment packages | `jest-environment-jsdom` | Referenced in Jest config, not test files |
| CSS-in-JS / Tailwind plugins | `@tailwindcss/typography` | Referenced in config, not imported |
| Implicit peer requirements | `eslint-config-*` | Imported by eslint config resolution |

When in doubt: remove the package, run `npm install`, run the build and tests. If everything passes, the removal is safe.

## Removal process

```bash
# Node.js
npm uninstall <package>
npm uninstall --save-dev <package>

# Python
pip uninstall <package>
# Then remove from pyproject.toml / requirements.txt manually

# After removal — always verify
npm run build 2>/dev/null && npm test 2>/dev/null
```

Remove one package at a time and verify. If removing a cluster of related packages (e.g., an old testing setup being replaced), remove them together.

## Dependency weight

Some unused dependencies are heavier than others — report those first:

```bash
# Find the largest packages in node_modules
du -sh node_modules/* 2>/dev/null | sort -rh | head -20

# Or use cost-of-modules
npx cost-of-modules 2>/dev/null | head -20
```

A 2MB unused package is a higher priority removal than a 5KB one.

## Development vs production

Ensure packages are in the right category:

```bash
# Is anything in `dependencies` only used in tests or scripts?
# (These should be devDependencies)
grep -rn "require\|import" --include="*.test.*" --include="*.spec.*" | grep -oP "from '[^']+'" | sort -u
```

Production `dependencies` go into the final bundle / deployment. `devDependencies` are excluded. A test helper in `dependencies` inflates production bundle size.
