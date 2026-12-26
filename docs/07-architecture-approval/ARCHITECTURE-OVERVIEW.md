# Architecture overview

**Approval preparation.** Confirmed direction and proposed runtime boundaries for product and architecture review.

## Product and application boundaries

Syncora is a multi-tenant management platform for schools, colleges, universities and other educational institutions. Its operating model accommodates centralized, decentralized, affiliated, autonomous and hybrid institutions. The [scope](../01-product/SCOPE-AND-BOUNDARIES.md) governs modules, including distinct Student, Faculty and Institution Admin experiences and a separate Super Admin portal. Employee Leave Management and institutional Fees remain in scope with their approved limits. Native mobile is deferred. AI, commercial billing implementation, standalone Chat/Inbox and direct student-to-student messaging remain outside current scope.

| Layer | Confirmed responsibility | Open design choices |
| --- | --- | --- |
| Next.js App Router | React and TypeScript browser and server-rendered presentation. Tailwind CSS and shadcn/ui, React Hook Form and Zod, TanStack Query, Zustand, TanStack Table, Apache ECharts and Lucide React. | Independent explicitly selected contexts are Product direction. Session forwarding, binding and final API contract remain open. |
| NestJS modular monolith | TypeScript REST and OpenAPI, domain services, validation, access checks and tenant-aware data access through Prisma. | Authentication, repository context, grants, isolation and route contracts. |
| PostgreSQL | Durable relational data and integrity; shared database/schema is selected pending P0 approval. | Managed MVP is Product direction; provider, roles, pooling, recovery objectives and RLS remain open. |
| Redis, Docker and Nginx | Selected coordination/cache technology, container packaging and reverse proxy, respectively. pnpm, Git and GitHub support the workspace. | Redis duties, routing and TLS design, deployment topology and provider settings. |
| Notification Engine | Resolve eligible recipients, trigger delivery and track status. Current-version messaging stays within the engine. | Queue handoff, delivery channels, providers, retries and retention. |

```mermaid
flowchart LR
  Browser --> Nginx
  Nginx --> Web[Next.js web]
  Nginx --> API[NestJS REST API]
  Web --> API
  API --> Repo[Tenant-aware data access]
  Repo --> PostgreSQL
  API -. Candidate transport .-> Redis
  Redis -. Proposed delivery coordination .-> Worker[Notification processing]
  Worker -. Revalidate scoped intent .-> Repo
  Worker -. Approved channels only .-> Providers[Delivery providers]
```

Dashed paths are proposed. No direct browser-to-database path is part of the web architecture. Next.js presentation checks have no authority over protected resources. NestJS evaluates session, organization context, route, role, action, resource ownership, scope and applicable delegation or grant, then records required audit events.

## Ownership, identity and hierarchy

`organization_id` identifies ownership of tenant-owned records. Platform metadata, relationship records and non-sensitive shared references have separate classifications. Global identity identifies a person. Membership binds that person to an organization and its current status. System roles and scoped permissions determine access. Designations and responsibilities describe institutional roles in the everyday sense of a title or duty, and confer no system access. No role beyond Student, Faculty, Institution Admin and Super Admin is confirmed active.

Internal hierarchy represents units within an organization. An affiliation relates organizations and carries no automatic access. An explicitly approved grant is needed for a cross-organization operation. Platform support has a separate authorization and audit gate. Tenant-owned data access fails closed when context is missing or inconsistent. Database constraints protect tenant-aware references. RLS is an additional option requiring proof before adoption.

## Product direction overlay

The [response worksheet](P1-DECISION-RESPONSE-WORKSHEET.md) records the business direction. Parent aggregates exclude individual records. Legitimate compliance access is a separately authorized read-only grant. Routine platform support uses metadata, health and controlled logs; exceptional content access needs institution approval for a named and audited case. Keep institutional audit visibility and central platform security auditing separate. The API must conceal resources outside authorized visibility with 404 and use 403 for forbidden actions inside that boundary.

Membership suspension cuts off new unauthorized work; authorized staff review pending duties/work and reactivation is gated. Termination direction is a bounded export window, authorized read-only archive, then cryptographic purge after approved retention and legal hold checks. Mechanisms and exact obligations remain under review. Generic tenant restore remains deferred. Infrastructure starts managed, adds HA based on demand, and expands DR after objectives and evidence are reviewed.

## Notification boundary

Leave Management owns employee leave records and approval status. Timetable owns affected lecture and substitution changes, Calendar presents authorized schedule information, and the Notification Engine targets only affected students with operational schedule details. Trigger near-real-time after the relevant authorized change commits and include subsequent changes. The approved Notification Engine remains the scope boundary regardless of provider. A PostgreSQL delivery-intent record and a Redis-backed worker are design candidates.

See [system architecture](../03-architecture/SYSTEM-ARCHITECTURE.md), [multi-tenancy](../03-architecture/MULTI-TENANCY.md), [authorization](../03-architecture/AUTH-AND-AUTHORIZATION.md), and [deployment](../06-deployment/README.md).
