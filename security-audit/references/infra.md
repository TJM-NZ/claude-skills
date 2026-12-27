# Infrastructure, CI/CD and Host Hardening

Deployment and runtime configuration. Focus on what is actually deployed (production compose files, manifests, pipeline definitions), and skip components the stack doesn't use.

## Containers

| Check | Fix |
|-------|-----|
| `privileged: true`, added capabilities, `--cap-add=ALL` | Drop all capabilities, add only what is required |
| Container runs as root | Non-root `USER` in the image; `no-new-privileges` |
| Docker socket (`/var/run/docker.sock`) or host paths mounted | Remove, or use a restricted proxy; mounting the socket is root on the host |
| `network_mode: host`, `pid: host` | Use bridge networks and published ports only where needed |
| Writable root filesystem | `read_only: true` with explicit tmpfs/volumes |
| No resource limits (CPU, memory, pids) | Set limits to contain abuse and runaway processes |
| Unpinned or bloated base images, `latest` tags | Pin by version or digest; minimal base; scan images (trivy) |
| Secrets in `ENV`/`ARG`, `COPY .env`, or layers | Mounted secrets or a secret manager; `.dockerignore` excludes `.env`, `.git`, keys |

## Network exposure

- Services bound to `0.0.0.0` that only need localhost. Prefer `127.0.0.1:port:port` for internal services, and Docker networks without published ports for service-to-service traffic.
- **Published container ports bypass host firewalls like UFW** because Docker manipulates iptables itself. Audit compose files and `docker ps` output as well as the firewall rules.
- List listening sockets on the host (`ss -tlnp`) and justify each.
- Default-deny firewall; management ports (SSH, admin UIs, databases) restricted by source.

## Cloud configuration

- Public storage buckets, public snapshots, or world-readable objects.
- IAM with wildcard actions or resources, long-lived access keys instead of roles, shared admin credentials.
- Security groups and firewall rules open to `0.0.0.0/0` on management or data ports.
- Instance metadata service: require IMDSv2 or equivalent to limit SSRF impact.
- Logging and audit trails (CloudTrail or equivalent) enabled; encryption at rest on volumes and databases.
- Infrastructure as code (Terraform, CloudFormation, Helm): scan with trivy or checkov; review modules from third parties.

## CI/CD pipelines

Pipelines run with powerful secrets and are a common supply-chain target.

- **GitHub Actions:**
  - `pull_request_target` combined with checking out and running the pull request's code gives untrusted code access to secrets.
  - Script injection through `${{ github.event.* }}` (titles, branch names, comments) interpolated into `run:` steps: pass them via environment variables instead.
  - Third-party actions pinned by full commit SHA, not tags.
  - Least-privilege `permissions:` per workflow; `GITHUB_TOKEN` read-only by default.
  - Secrets not exposed to forked pull requests.
- AI agent steps in workflows that read issue, PR or comment text (`ai-apps.md`): untrusted prompt input with pipeline secrets.
- Long-lived cloud keys stored as secrets when OIDC federation is available.
- Self-hosted runners on public repositories.
- Build caches and artifacts treated as untrusted inputs; release signing keys protected.
- Deploy credentials scoped to one environment.

## Application deployment settings

Debug or development mode in production; verbose errors; default admin accounts or well-known paths; directory listing; admin panels reachable from the internet; permissive CORS (`web-api.md`); `.git`, `.env`, backups, or source maps served by the web server.

## Host hardening

For servers you administer:

- **SSH:** key-only authentication, `PermitRootLogin no`, `PasswordAuthentication no`, `PermitEmptyPasswords no`, a short `MaxAuthTries`, `AllowUsers` allowlist. A non-default port reduces log noise but is not a security control. Brute-force protection (fail2ban or equivalent).
- **Accounts and sudo:** no shared accounts; remove unused and default accounts; service accounts without sudo or shells; no `NOPASSWD: ALL`; sudo rules limited to specific commands; no shell escapes in allowed commands.
- **Updates:** automatic security updates enabled (`unattended-upgrades` or equivalent); kernel and key services patched; a reboot plan for kernel updates.
- **Services:** disable what isn't needed; each service runs as its own unprivileged user.
- **Files:** secrets and keys readable only by the owning service (mode 600/640); no world-writable directories holding code or config.
- **Firewall:** default deny inbound, allow-list sources.
- **Logging:** authentication and sudo events logged and retained; alerts for repeated failures.
- **Time sync, disk encryption** where the threat model includes physical access.

## Reporting

CWE-250, CWE-269 (privilege management), CWE-16 (configuration), CWE-1188, CWE-693; OWASP Security Misconfiguration and Software Supply Chain Failures (verify the edition).
