# Cryptography, Secrets and Personal Data

## Secrets handling

Highest-value checks first: a live credential in the repository is usually Critical.

**Hardcoded secrets.** API keys, passwords, tokens, private keys, connection strings in source, config, tests, notebooks, scripts and docs. Search for key-like strings and provider prefixes; scanners (gitleaks, trufflehog) find them better than regexes.

**Secrets in version control history.** A secret deleted in a later commit is still exposed.
- Check: `git ls-files` for `.env*`, key files, credentials; scan history with a scanner or `git log -S "<marker>"` for specific markers.
- Response: **rotate first**, then clean history if needed. Add secret files to `.gitignore` and provide an `.env.example` with placeholders.

**Secrets reaching the client.** Server secrets in front-end bundles through public-prefixed environment variables (`NEXT_PUBLIC_*`, `VITE_*`, `REACT_APP_*`), in mobile apps, or in source maps.

**Secrets in logs, errors, URLs, CI output and image layers.** Redact sensitive fields before logging; never put tokens in query strings; check Dockerfiles for `ARG`/`ENV`/`COPY .env` baking secrets into layers; check CI logs for echoed variables.

**Management.** Secrets come from a secret manager or injected environment, are scoped per environment, rotatable, and not shared across services. Different secrets for dev and production.

Redact any secret you quote (`method.md`).

## Cryptography

**Don't invent crypto.** Use a vetted library and high-level APIs.

| Area | Check |
|------|-------|
| Encryption | Authenticated encryption (AES-GCM, ChaCha20-Poly1305). Flag ECB, DES/3DES, RC4, and unauthenticated CBC without a MAC |
| Nonces/IVs | Unique per encryption; never reused with the same key in GCM |
| Hashing for integrity | SHA-256 or stronger; MD5 and SHA-1 only for non-security checksums |
| Message authentication | HMAC, compared in constant time |
| Passwords | A password hash (argon2id, scrypt, bcrypt, PBKDF2), never a plain fast hash (`authn-authz.md`) |
| Randomness | A CSPRNG for tokens, IDs, keys and nonces (`crypto.randomBytes`, `secrets`, `SecureRandom`); never `Math.random`, `random`, `rand` |
| Key size | RSA 2048+ (3072 preferred for long-lived), elliptic curves P-256 or better, AES-128/256 |
| Key storage | KMS, HSM or secret manager; not in code or the same place as the ciphertext |
| TLS | TLS 1.2 or newer; certificate and hostname verification always on |

**Disabled verification** (`verify=False`, `rejectUnauthorized: false`, `InsecureSkipVerify`, `check_hostname = False`, `NODE_TLS_REJECT_UNAUTHORIZED=0`) is High where it affects real traffic, even if "only for now".

## Personal data and privacy

- Know what personal data is collected, where it is stored, who can read it, and why; minimise it.
- Encryption in transit and at rest (including backups); access limited and logged.
- Not in URLs, analytics events, logs, error reports or third-party scripts unless intended.
- Retention and deletion paths exist; user export and deletion if required by law.
- API responses return only needed fields (`web-api.md`).
- Compliance obligations (GDPR, HIPAA, PCI-DSS) are legal questions. Flag the technical gaps and say that legal review is needed; don't give legal conclusions.

## Reporting

CWE-798 (hardcoded credentials), CWE-312/532 (cleartext storage or logging), CWE-327/328 (weak algorithm/hash), CWE-330 (weak randomness), CWE-295 (certificate validation), CWE-321 (hardcoded key), under OWASP Cryptographic Failures or Security Misconfiguration (verify the edition).
