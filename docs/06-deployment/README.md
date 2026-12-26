# Deployment

The stack selects Docker and Nginx. [System architecture](../03-architecture/SYSTEM-ARCHITECTURE.md) shows the logical topology. Nginx is the reverse proxy for Next.js and NestJS. The web application consumes REST from NestJS, including during server rendering. NestJS owns Prisma access to PostgreSQL and orchestrates notifications. Any Redis and delivery-provider connections use the boundaries approved for the API and worker.

Before deployment, confirm same-origin routing and trusted proxy behavior, TLS termination, runtime packaging, health and readiness checks, and database connectivity and roles. Choose PostgreSQL hosting separately from PostgreSQL. Supabase is a managed database candidate. Evaluate queue/caching duties, storage, notification providers, backups, restore verification, environment isolation, release and rollback under the [decision register](../05-decisions/README.md). Record environment variable names and store secret values in an approved secret store.

Implementation and run commands are pending. See [Docker](../../infrastructure/docker/README.md), [Nginx](../../infrastructure/nginx/README.md), and [GitHub workflows](../../.github/workflows/README.md).
