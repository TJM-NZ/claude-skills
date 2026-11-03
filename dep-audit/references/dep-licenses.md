# Dependency Licenses

> Commands that download and run third-party code (`npx <tool>`, `pip install <tool>`) need the user's go-ahead before running.

License compliance is a legal obligation, not a best-practice. A GPL-licensed dependency in a commercial SaaS product can force source disclosure of the entire application. Most engineering teams don't check until a legal review surfaces the issue — at which point the fix is invasive.

## Detection Commands

```bash
# Node.js
npx license-checker --summary 2>/dev/null | head -40
npx license-checker --json 2>/dev/null | python3 -c "import sys,json; d=json.load(sys.stdin); [print(v.get('licenses','?'), k) for k,v in sorted(d.items())]" 2>/dev/null | head -60

# Python
pip install pip-licenses 2>/dev/null
pip-licenses --format=table 2>/dev/null | head -60
pip-licenses --format=json 2>/dev/null | head -100

# Rust
cargo license 2>/dev/null | head -40

# Ruby
bundle exec license_finder 2>/dev/null | head -40
```

## License classification

| License | Type | Commercial use | Copyleft requirement |
|---------|------|---------------|---------------------|
| MIT | Permissive | Safe | None |
| BSD 2-Clause / 3-Clause | Permissive | Safe | None |
| Apache 2.0 | Permissive | Safe | None (patent clause) |
| ISC | Permissive | Safe | None |
| MPL 2.0 | Weak copyleft | Safe with care | Only modified MPL files |
| LGPL 2.1 / 3.0 | Weak copyleft | Safe if unmodified | Modified LGPL files only |
| GPL 2.0 / 3.0 | Strong copyleft | **Risk** | Entire linked application |
| AGPL 3.0 | Network copyleft | **High risk** | Including network-served apps |
| SSPL | Source-available | **Avoid** | Entire delivery infrastructure |
| CC BY-NC | Non-commercial | **Avoid** | Cannot use commercially |
| No license | Proprietary | **Do not use** | Default copyright applies |

## Risk flags to surface

**Critical:**
- Any dependency with `GPL` or `AGPL` license in a commercial or closed-source product
- Dependencies with `no license` or custom proprietary license
- Dependencies with `CC BY-NC` (non-commercial)

**High:**
- `LGPL` dependencies that your code modifies directly (linking = OK; modifying = must open-source modifications)
- `SSPL` (used by MongoDB, Elastic) — covers cloud service delivery, not just the software

**Low:**
- Apache 2.0 in a codebase also under MIT — technically requires patent clause acknowledgment (usually fine)
- Multiple permissive licenses — just include all required attribution notices

## Attribution requirements

Even permissive licenses have requirements. MIT, BSD, and Apache all require preserving the copyright notice. For distributed software or commercial products:

```bash
# Generate a THIRD_PARTY_LICENSES file or NOTICE file
npx license-checker --out THIRD_PARTY_LICENSES.txt --customPath ./licenseFormat.json 2>/dev/null

# Python
pip-licenses --format=plain-vertical --with-license-file > THIRD_PARTY_LICENSES.txt 2>/dev/null
```

For web apps that aren't distributed as binaries, this matters less. For desktop apps, mobile apps, or embedded software, attribution is typically legally required.

## LGPL deep-dive

LGPL is frequently misunderstood:

- **Linking to an LGPL library without modification** — generally OK for commercial use
- **Modifying the LGPL library itself** — must release the modifications under LGPL
- **Static linking vs dynamic linking** — LGPL 2.1 distinguishes these; LGPL 3.0 is clearer

If in doubt about an LGPL dependency: check whether a permissive-licensed alternative exists, or get legal review.

## GPL in transitive dependencies

A GPL transitive dependency is just as binding as a direct one. If `package-a` is MIT but it depends on `package-b` which is GPL, and you distribute the result, you may have a GPL obligation.

```bash
# Find GPL packages anywhere in the tree
npx license-checker --json 2>/dev/null | grep -i "gpl\|agpl" | head -20
```

## Ongoing compliance

License compliance is not a one-time check. New dependencies added by any team member could introduce a license conflict. Automate it:

```bash
# Add to CI: fail if any GPL/AGPL is introduced
npx license-checker --failOn "GPL;AGPL" 2>/dev/null

# Or maintain an allowlist
npx license-checker --onlyAllow "MIT;ISC;BSD-2-Clause;BSD-3-Clause;Apache-2.0;Python-2.0;CC0-1.0;Unlicense" 2>/dev/null
```

A failed CI build for a new GPL dependency is much cheaper than discovering it during an acquisition due diligence review.
