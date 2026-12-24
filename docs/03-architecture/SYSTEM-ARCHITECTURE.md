# Syncora system architecture

**Draft for architecture review.** The new repository contains the foundation. The components below describe the intended system. Product scope and access remain governed by [Scope and Boundaries](../01-product/SCOPE-AND-BOUNDARIES.md) and the [Role & Permission Matrix](../01-product/ROLE-PERMISSION-MATRIX.md).

## Application boundaries

| Component | Responsibility |
| --- | --- |
| `apps/web` | Next.js App Router, React and TypeScript. Owns browser navigation, presentation and accessibility. Uses Tailwind CSS and shadcn/ui, React Hook Form and Zod, TanStack Query and Table, Zustand, Apache ECharts and Lucide React as specified by the stack. |
| `apps/api` | NestJS TypeScript modular monolith. Owns REST and OpenAPI contracts, authentication, scoped authorization, tenant isolation, domain logic and integrations. Domain services coordinate transactions through tenant-aware data access. |
| `packages/shared` | Framework-independent contracts and types with a demonstrated consumer on each side. Database models, secrets and server authorization logic belong in the API. |
| PostgreSQL and Prisma | Durable relational records, tenant ownership, integrity constraints and transactions. Prisma belongs in trusted backend processes. |
| Redis | Planned infrastructure for background jobs and caching where justified. Queue library, deployment and operational settings require review. PostgreSQL remains authoritative. |
| Docker and Nginx | Planned packaging and reverse proxy. The routing topology, TLS termination, and environment configuration are deployment decisions. |

Browser requests reach NestJS over REST. Next.js server rendering and route handling may coordinate presentation and session forwarding. Every protected read or mutation still passes through NestJS authorization and tenant-aware data access. Keep authenticated or tenant-scoped responses out of shared caches unless their partitioning and invalidation are explicitly designed. Keep the distinct Student, Faculty, and Institution Admin dashboards and the separate Super Admin portal described in product scope. Native mobile is deferred.

## Domains and cross-module work

Keep one NestJS module per approved domain. Academic Structure owns academic hierarchy and assignments. Calendar displays schedule information from the owning domains. Approvals owns routing and decisions for authorized workflows. The originating domain retains its records, state transitions and business rules. Reports consume scoped projections. Apply scope at the query and delivery boundaries, including exports.

For approved Faculty leave that affects teaching, Leave Management records the leave decision, Timetable owns lecture impact and substitution, Calendar displays the resulting schedule, and the Notification Engine targets affected students with schedule details only. Trigger delivery after the relevant authorized change commits. Near-real-time triggering is required. Delivery depends on the recipient and channel. Current-version messaging is delivered through the Notification Engine. Standalone Chat or Inbox, student-to-student messaging, AI, and SaaS billing implementation are outside the current version. The approved institutional Fees module retains its own scope.

## Reliability and operational boundaries

Proposed pattern for durable side effects: write a domain change and its delivery intent in one PostgreSQL transaction, dispatch the intent to the planned Redis-backed worker after commit, and make processing idempotent. Carry an explicit organization and resource reference. Recheck tenant, resource and recipient eligibility at execution. Retry transient failures with bounded backoff and expose terminal failures to authorized operators. Record correlation IDs, queue age, retry counts and delivery outcomes. Keep message contents and sensitive data out of routine logs.

The local prototype's `src/notifications.ts` supplies evidence for transaction-bound enqueueing, deduplication, retries and recipient revalidation using a PostgreSQL polling worker. Its `compose.yaml` defines PostgreSQL only. These are design inputs. The new repository's Redis transport and Nginx configuration remain pending. The local prototype tests were read as examples and were not run for this draft.

## Review gates

Confirm the physical tenant model, affiliation ownership and membership behavior in the [multi-tenancy draft](MULTI-TENANCY.md) before schema adoption. Review hosting, environment boundaries, queue durability and delivery providers before deployment. Define and test lifecycle and recovery behavior using synthetic tenants and data.

See [authentication and authorization](AUTH-AND-AUTHORIZATION.md), [data model](DATA-MODEL.md), [schema conventions](SCHEMA-CONVENTIONS.md) and [API conventions](API-CONVENTIONS.md).
