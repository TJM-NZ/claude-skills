# Data Stores

Databases, caches, search indexes, object storage and their admin tools.

## Exposure

- Database, cache or search ports (Postgres 5432, MySQL 3306, Mongo 27017, Redis 6379, Elasticsearch 9200, etc.) reachable from the internet or the wider network when only the app needs them. Fix: bind to localhost or a private network, firewall, no published container ports.
- **Docker note:** ports published by containers can bypass host firewall rules such as UFW. Check the compose files and `infra.md`, not only the firewall.
- No authentication on Redis, MongoDB, Elasticsearch, memcached or etcd; default credentials left (`postgres`/`postgres`, `root`/empty, `sa`).
- Admin UIs (pgweb, phpMyAdmin, Adminer, Mongo Express, Kibana, Redis Commander) exposed or unauthenticated.
- Connections without TLS across untrusted networks.

## Privileges

- The application connects as a superuser or owner. Fix: a dedicated role per service with only the needed grants (`SELECT`/`INSERT`/`UPDATE`/`DELETE` on specific tables), separate migration role, read-only role for analytics.
- Dynamic SQL inside stored procedures built from parameters (injection within the database).
- Migrations or seed scripts run with production credentials from developer machines or CI without controls.

## Row-level security and multi-tenancy

- Multi-tenant tables rely only on application-level `WHERE tenant_id = ?`. Defence in depth: enable row-level security with policies (`USING` and `WITH CHECK`) tied to the authenticated identity.
- **Postgres/Supabase:** RLS must be enabled on every table exposed through the auto-generated API; a table without RLS and with public grants is open. Policies should be reviewed for `true` conditions and missing `WITH CHECK` on inserts and updates. The service-role (admin) key bypasses RLS and must never reach clients.
- Views and functions that bypass RLS (`SECURITY DEFINER`, views owned by a superuser) need review.

## Credentials and configuration

- Connection strings: from environment or a secret manager, not committed or logged (`crypto-secrets.md`); different per environment; rotated.
- Superuser or default accounts disabled or locked down; remote root logins off.
- Query and audit logging enabled for sensitive systems without logging sensitive values.

## Backups and snapshots

- Encrypted, access-controlled, stored separately, retention defined, restore tested.
- Backups and database dumps not left in web-accessible directories, public buckets, or the repository.
- Snapshots and replicas follow the same access rules as production.

## Object storage

- Buckets and containers private by default; public access only for intentionally public assets.
- Pre-signed URLs short-lived and scoped; uploads validated (`input-injection.md`).
- Listing disabled; bucket policies reviewed for wildcards.

## Reporting

CWE-284 (improper access control), CWE-250 (excess privilege), CWE-1188 (insecure default), CWE-306, CWE-522, under OWASP Security Misconfiguration or Broken Access Control (verify the edition).
