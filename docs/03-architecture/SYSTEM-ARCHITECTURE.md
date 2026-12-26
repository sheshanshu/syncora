# Syncora system architecture

**Draft for architecture review.** Defines the initial web system and its implementation boundaries. The [product scope](../01-product/SCOPE-AND-BOUNDARIES.md) and [permission matrix](../01-product/ROLE-PERMISSION-MATRIX.md) govern behavior. The repository contains the documentation and workspace foundation.

## Principles and confirmed stack

| Layer | Confirmed technology and responsibility |
| --- | --- |
| Web | Next.js App Router, React and TypeScript. Tailwind CSS and shadcn/ui for styling and shared components. React Hook Form and Zod for forms. TanStack Query for server state, Zustand for local interaction state, TanStack Table for tables, Apache ECharts for visualization, and Lucide React for icons. |
| API | TypeScript NestJS modular monolith using REST and an OpenAPI contract. Prisma is the backend ORM. |
| Data and infrastructure | PostgreSQL for relational persistence, Redis as a selected technology whose exact duties are pending, Docker for container packaging and Nginx as reverse proxy. |
| Workspace | pnpm, Git and private GitHub hosting. Framework-independent contracts may live in `packages/shared` when both apps need them. |

## Logical topology

```mermaid
flowchart LR
    B[Browser] --> N[Nginx]
    N --> W[Next.js web]
    N --> A[NestJS REST API]
    W -->|Server-rendered REST reads| A
    A -->|Prisma| P[(PostgreSQL)]
    A -. Candidate job transport .-> R[(Redis)]
    R -. Proposed delivery path .-> J[NestJS notification worker]
    J -->|Revalidate scope via backend data access| P
    J -. Approved channels when selected .-> X[Delivery providers]
```

Dashed paths await approval. See [deployment](../06-deployment/README.md) for topology decisions.

## Frontend architecture

App Router layouts organize public, authenticated institution and separate platform administration surfaces. Keep the distinct Student, Faculty and Institution Admin dashboards and Super Admin portal. Render shared UI from accessible components, and keep interactive state near the feature. React Hook Form and Zod give immediate feedback. NestJS owns request validation and business rules.

Server rendering and browser queries call the REST API. Partition authenticated query state by validated user and organization context using non-secret keys. Clear tenant data on logout, revocation, or an approved institution switch. Keep Zustand for interaction state, rather than credentials or canonical resource data. TanStack Table and ECharts consume authorized results. They cannot derive unapproved counts. Map API field errors to forms, handle unauthenticated, forbidden and missing states separately as the API contract permits, and keep protected pages out of shared caches. Session forwarding is pending D-04. A frontend layout or navigation check never grants access.

## Backend and API architecture

Use one NestJS module per approved domain and one consistent service and tenant-aware repository pattern. Controllers classify routes and translate HTTP requests to inputs. DTOs and validation enforce request shape. Guards validate identity, session and context for the route. Services enforce resource permission, organizational scope, grants and workflow rules using the [canonical authorization sequence](AUTH-AND-AUTHORIZATION.md#backend-authorization-sequence). Interceptors may standardize response handling and observability without establishing identity or policy. Repository operations execute authorized Prisma queries and transactions. Background work constructs and revalidates its own scoped context. OpenAPI documents the reviewed interface. See [API conventions](API-CONVENTIONS.md) and [auth and authorization](AUTH-AND-AUTHORIZATION.md).

## Database, tenancy and institutional structure

PostgreSQL is authoritative for durable records and integrity. Classify platform-owned records, tenant-owned operational data, relationship-owned records and global reference data. The platform Organization record anchors isolation, and global identity is access-restricted platform data. See the [ownership classification](MULTI-TENANCY.md#61-classification). Organization-owned rows use `organization_id`. Units and academic hierarchies are configurable. Affiliation is a relationship with no automatic access. The physical model and membership rules remain pending. D-05 requires proof of concept before RLS adoption. D-19 separately governs Prisma context, transaction boundaries and cache invalidation. See [multi-tenancy](MULTI-TENANCY.md), [data model](DATA-MODEL.md) and [schema conventions](SCHEMA-CONVENTIONS.md).

## Domain boundaries and Notification Engine

Academic Structure owns organizational academic relationships and teaching assignments. The Assignments module owns coursework and submissions. Calendar displays authorized schedule data. Approvals owns routing and approval records, and the originating domain owns its records, transitions, and effects. No actor approves their own request. Reports consume authorized projections.

For approved Faculty leave affecting teaching, Leave Management records leave, Timetable owns lecture changes and substitution, Calendar displays the changes, and the Notification Engine targets only affected students with operational schedule details. Trigger after relevant authorized changes commit, including subsequent changes. Delivery should be triggered near-real-time. Current-version messaging uses the Notification Engine. Standalone Chat or Inbox, peer student messaging, AI, and commercial billing remain outside current scope. Institutional Fees remains in scope.

The engine owns recipient resolution, delivery intent, retries and delivery state. Use a provider interface for channel capabilities, delivery attempts and outcome normalization. Keep provider identifiers and transient failures separate from the domain event. Proposed reliability design writes intent with the domain transaction, dispatches after commit, rechecks context on execution, deduplicates per intended delivery, uses bounded retry, and records terminal status. Operations should observe retry counts, queue age and outcomes without exposing sensitive payloads. FCM for push and email providers are candidates. Resolve the channel rollout, including SMS expectations, and provider replacement under D-09.

## Redis, external services and deployment

Redis is selected. Candidate duties include job coordination, measured caching, rate limiting, expiring state and distribution coordination. Approve only the duties needed, under D-08. Redis never determines durable ownership or permissions. The local prototype used a PostgreSQL polling worker and offers evidence for transaction-bound enqueueing and idempotency. It does not settle the production transport.

Docker packages the runtimes once defined. Nginx is the reverse proxy; routes, same-origin path, TLS, trusted headers, environment topology and operations are pending. PostgreSQL hosting, file storage and external delivery providers are separate choices. Native mobile is deferred. Scale the modular monolith and its approved workers using observed load. Keep domain interactions explicit, tenant queries indexed and background workloads bounded before considering further deployment complexity.

## Review gates and related documentation

Review tenant ownership, membership, hierarchy and physical isolation before schema adoption. Review session design, API contracts and scoped grants before implementing protected paths. Review providers, durability and recovery before deployment. See the [decision register](../05-decisions/README.md), [backend ADR](../05-decisions/ADR-002-BACKEND-ARCHITECTURE.md), and [deployment overview](../06-deployment/README.md).
