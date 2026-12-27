# Architecture decisions and approvals

Accepted ADRs record decisions explicitly established by product direction. Pending Approval and Proposed records describe work for review. The product and permission documents remain authoritative for behavior and grants. Resolve P0 decisions before shared schema and identity implementation, and resolve other items before enabling the affected paths. Record owner approval before changing an ADR to Accepted.

## ADR index

| Record | Topic | Status | Decision |
| --- | --- | --- | --- |
| [ADR-001](ADR-001-TECHNOLOGY-STACK.md) | Technology stack | Accepted | Confirmed direction |
| [ADR-002](ADR-002-BACKEND-ARCHITECTURE.md) | Backend architecture | Accepted | Confirmed direction |
| [ADR-003](ADR-003-ORGANIZATION-OWNERSHIP.md) | Organization and tenant ownership | Pending Approval | D-01 |
| [ADR-004](ADR-004-DATABASE-ISOLATION.md) | Database isolation strategy | Pending Approval | D-02 |
| [ADR-005](ADR-005-IDENTITY-AND-MEMBERSHIP.md) | Global identity and organization membership | Pending Approval | D-03 |
| [ADR-006](ADR-006-POSTGRESQL-RLS.md) | PostgreSQL row-level security | Pending Approval | D-05 |
| [ADR-007](ADR-007-AUTHENTICATION.md) | Authentication architecture | Pending Approval | D-04 |
| [ADR-008](ADR-008-CROSS-ORGANIZATION-AUTHORIZATION.md) | Cross-organization authorization | Pending Approval | D-07 |
| [ADR-009](ADR-009-POSTGRESQL-HOSTING.md) | PostgreSQL hosting provider | Pending Approval | D-06 |
| [ADR-010](ADR-010-NOTIFICATION-PROVIDERS.md) | Notification providers | Pending Approval | D-09 |
| [ADR-011](ADR-011-REDIS-RESPONSIBILITIES.md) | Redis responsibilities | Pending Approval | D-08 |
| [ADR-012](ADR-012-FILE-STORAGE.md) | File storage | Pending Approval | D-10 |
| [ADR-013](ADR-013-DESIGNATION-AND-STRUCTURE.md) | Designation and organizational structure model | Pending Approval | D-11 and D-12 |

## Open decision register

| ID | Priority | Decision | Status | Owner | Implementation gate |
| --- | --- | --- | --- | --- | --- |
| [D-01](#d-01) | P0 | Affiliated college ownership | Pending Approval | Product + Architecture | Approve ownership and permitted parent relationships before finalizing tenant keys. |
| [D-02](#d-02) | P0 | Database isolation strategy | Pending Approval | Architecture | Approve physical isolation, exception policy and final entity ownership before the first schema. |
| [D-03](#d-03) | P0 | Multiple organization memberships at launch | Pending Approval | Product + Architecture | Approve login uniqueness, invitation linking, cardinality, lifecycle and switching before identity schema and auth. |
| [D-04](#d-04) | P1 | Authentication provider and session architecture | Pending Approval | Architecture | Approve provider, topology, credentials, lifetimes, renewal, revocation and CSRF controls before protected routes. |
| [D-05](#d-05) | P1 | PostgreSQL RLS adoption | Proof of Concept Required | Architecture | Approve adoption or explicit deferral before SQL role and isolation design. Proof of concept required before adoption. |
| [D-06](#d-06) | P1 | PostgreSQL hosting provider | Pending Approval | Architecture / Operations | Approve host, role and connection model, backup and restore requirements before environment provisioning. |
| [D-07](#d-07) | P1 | Cross-organization grant approval authority | Pending Approval | Product + Architecture | Approve grantor/approver, actions, resources, duration, revocation and audit before enabling any cross-organization operation. |
| [D-08](#d-08) | P2 | Redis responsibilities | Pending Approval | Architecture / Operations | Approve queue design, per-tenant fairness, retries, deduplication, suspension and failure handling before Redis integration. |
| [D-09](#d-09) | P2 | Notification delivery providers | Pending Approval | Product + Architecture | Approve channel rollout, provider, recipient policy, retention and failure semantics before external delivery. |
| [D-10](#d-10) | P2 | File/document storage provider | Pending Approval | Architecture / Operations | Approve provider, access/revocation, retention and backup before file delivery. |
| [D-11](#d-11) | P1 | Designation configuration and assignment model | Pending Approval | Product + Architecture | Approve multiplicity, assignment lifecycle and history. Preserve no automatic title-based grants. |
| [D-12](#d-12) | P0 | Organizational hierarchy configuration model | Pending Approval | Product + Architecture | Approve unit relationships, lifecycle and scope effects before hierarchy-backed schema and permissions. |
| [D-13](#d-13) | P1 | Employee leave and specialized role policies | Pending Approval | Product | Approve eligible staff representation and employee review, rejection, final approval and audit rules before enabling those actions. |
| [D-14](#d-14) | P1 | Platform support and aggregate visibility | Pending Approval | Product + Architecture | Approve support workflow and aggregate rules before raw support access or affected reporting. |
| [D-15](#d-15) | P1 | REST contract and tenant routing | Pending Approval | Architecture | Approve versioning, request and response envelopes, error/404 structure, filtering, sorting, pagination, route classes and selectors, session forwarding, compatibility and applicable idempotency before shared API integration. |
| [D-16](#d-16) | P2 | Module product decisions | Pending Approval | Product | Resolve Student Tasks, Faculty result publication and timetable proposals, attendance timezone, refund sign-off, support ticketing, assignment lock/deletion exceptions, and any Faculty accommodation before affected features. Parent functionality stays outside the current authorization model pending a decision. |
| [D-17](#d-17) | P1 | Tenant lifecycle, retention and recovery | Pending Approval | Product + Architecture / Operations | Approve lifecycle, audit, retention, provisioning prerequisites and pending job handling before lifecycle automation. Tenant-level export/restore remains deferred pending an explicit scope decision. |
| [D-18](#d-18) | P2 | Notification messaging retention and moderation | Pending Approval | Product | Approve moderation authority, retention and deletion semantics before exposing those actions. |
| [D-19](#d-19) | P1 | Prisma tenant enforcement and cache invalidation | Pending Approval | Architecture | Approve repository pattern, transaction context and exception/review controls before protected data access. |

### D-01

**Affiliated college ownership**

- **Why it matters** — An ownership choice determines which rows and administrators share an isolation boundary.
- **Options** — Independent college organizations or college units under university ownership.
- **Recommended direction** — Independent organizations for independently managed colleges, with separate affiliation records.
- **Benefits** — Strong college isolation and clean disaffiliation.
- **Risks** — Parent examination oversight needs explicit grant contracts.
- **Dependencies** — D-07, D-12
- **Approval needed** — Approve ownership and permitted parent relationships before finalizing tenant keys.

**Product Owner Adopted, formal approval pending.** The [D-01 worksheet](../07-architecture-approval/P0-DECISION-RESPONSE-WORKSHEET.md#adopted-a-03-and-a-05-decisions) records the case-specific primary-parent exception and the newly adopted primary adjudicator acceptance period and alternate referral. The [clarification register](../07-architecture-approval/P0-DECISION-RESPONSE-WORKSHEET.md#a-03-and-a-05-clarification-register) separates adopted rules from proposed exits, expiry and reappointment treatment. ADR-003 and D-01 formal status remain Pending Approval. Technical Validation Not Run.

### D-02

**Database isolation strategy**

- **Why it matters** — The database boundary drives queries, constraints and recovery.
- **Options** — Shared database/schema, schema per tenant, or database per tenant.
- **Recommended direction** — Shared PostgreSQL database and schema with scoped access and tenant-aware integrity.
- **Benefits** — Uniform delivery and lower operational complexity.
- **Risks** — Shared blast radius and tenant-only recovery complexity.
- **Dependencies** — D-01, D-05, D-06, D-19
- **Approval needed** — Approve physical isolation, exception policy and final entity ownership before the first schema.

### D-03

**Multiple organization memberships at launch**

- **Why it matters** — Identity uniqueness, invitations, role assignment and session binding depend on it.
- **Options** — Single organization per identity; separate identity with one enabled membership at launch; or multi-membership with selection.
- **Recommended direction** — Separate identity from membership. Approve launch cardinality independently.
- **Benefits** — Supports future institutional relationships without conflating access.
- **Risks** — Account linking and switching can expose or mix data without explicit policy.
- **Dependencies** — D-01 for organization boundaries. D-04 consumes the approved identity and membership contract.
- **Approval needed** — Approve login uniqueness, invitation linking, cardinality, lifecycle and switching before identity schema and auth.

### D-04

**Authentication provider and session architecture**

- **Why it matters** — Next.js and NestJS need a shared session contract before protected requests.
- **Options** — App-managed opaque sessions, token-based sessions, or approved managed identity provider.
- **Recommended direction** — Evaluate same-origin server-managed opaque sessions first.
- **Benefits** — Central invalidation and less browser credential exposure.
- **Risks** — CSRF, distributed session state and renewal need validation.
- **Dependencies** — D-03 for identity and membership; D-06 where provider topology matters. Coordinate browser forwarding with D-15.
- **Approval needed** — Approve provider, topology, credentials, lifetimes, renewal, revocation and CSRF controls before protected routes.

### D-05

**PostgreSQL RLS adoption**

- **Why it matters** — Database policies could enforce isolation independently of query filters.
- **Options** — Adopt after proof of concept, explicitly defer, or reject for the initial model.
- **Recommended direction** — Require the proof of concept before adopting.
- **Benefits** — Independent database control if correctly configured.
- **Risks** — Pooling, roles, background and maintenance paths may have inconsistent context.
- **Dependencies** — D-02, D-06, D-19
- **Approval needed** — Approve adoption or explicit deferral before SQL role and isolation design. Proof of concept required before adoption.

### D-06

**PostgreSQL hosting provider**

- **Why it matters** — Hosting affects roles, connectivity and backup options.
- **Options** — Managed PostgreSQL such as Supabase or another provider, or self-managed PostgreSQL.
- **Recommended direction** — Evaluate managed PostgreSQL against the chosen deployment and isolation needs.
- **Benefits** — Can reduce operational burden while preserving PostgreSQL.
- **Risks** — Provider-specific pooler, APIs, access roles and recovery limitations.
- **Dependencies** — D-02, D-05
- **Approval needed** — Approve host, role and connection model, backup and restore requirements before environment provisioning.

### D-07

**Cross-organization grant approval authority**

- **Why it matters** — Affiliation and platform authority alone cannot confer access.
- **Options** — Per-resource grants approved by owning institution, dual approval for sensitive operations, or defer operations requiring grants.
- **Recommended direction** — Use enumerated, expiring, owner-approved grants subject to approved per-operation policy.
- **Benefits** — Limits access to a traceable actor, resource and action.
- **Risks** — Approval workload, stale grants and ambiguous receiving scope.
- **Dependencies** — D-01, D-03 and D-17. D-14 is a separate platform support approval with shared audit principles.
- **Approval needed** — Approve grantor/approver, actions, resources, duration, revocation and audit before enabling any cross-organization operation.

### D-08

**Redis responsibilities**

- **Why it matters** — Selected Redis needs explicit duties and failure contracts.
- **Options** — Queue coordination only; additional caching, rate limits, expiring state or coordination; defer any unneeded duty.
- **Recommended direction** — Evaluate notification job coordination first, keeping durable intent in PostgreSQL.
- **Benefits** — Supports near-real-time dispatch and bounded retries.
- **Risks** — Outbox handoff gaps, duplication, stale cache and worker failure.
- **Dependencies** — D-02, D-09, D-17
- **Approval needed** — Approve queue design, per-tenant fairness, retries, deduplication, suspension and failure handling before Redis integration.

### D-09

**Notification delivery providers**

- **Why it matters** — Channels and providers affect reach, delivery status and privacy.
- **Options** — In-app plus approved push/email/SMS rollout, or smaller initial provider set with explicit scope confirmation.
- **Recommended direction** — Confirm scope-relevant channels and evaluate swappable adapters; FCM and email providers are candidates.
- **Benefits** — Provider portability and normalized outcomes.
- **Risks** — Recipient/device association, privacy, outages and retry ambiguity.
- **Dependencies** — D-03, D-08, D-18
- **Approval needed** — Approve channel rollout, provider, recipient policy, retention and failure semantics before external delivery.

### D-10

**File/document storage provider**

- **Why it matters** — Attachments and report files inherit resource access and retention.
- **Options** — Private object storage with short-lived grants, API-streamed private storage, or defer affected storage paths.
- **Recommended direction** — Evaluate private object storage with scoped metadata and authorized downloads.
- **Benefits** — Keeps ownership and authorization explicit.
- **Risks** — Link reuse, revocation windows, storage lifecycle and recovery.
- **Dependencies** — D-02, D-06, D-17
- **Approval needed** — Approve provider, access/revocation, retention and backup before file delivery.

### D-11

**Designation configuration and assignment model**

- **Why it matters** — Institutions need configurable titles independent of role grants.
- **Options** — One active designation with separate duties, or multiple designation assignments where supported.
- **Recommended direction** — Model separate membership-scoped assignments that can represent concurrent titles without imposing a launch UI policy.
- **Benefits** — Supports varied title systems and audit history.
- **Risks** — Assignment lifecycle and presentation could become ambiguous.
- **Dependencies** — D-03, D-12, D-13
- **Approval needed** — Approve multiplicity, assignment lifecycle and history. Preserve no automatic title-based grants.

### D-12

**Organizational hierarchy configuration model**

- **Why it matters** — Hierarchy determines unit scope and must fit multiple institutional models.
- **Options** — Fixed levels, configurable typed hierarchy, or generalized organizational graph.
- **Recommended direction** — Configurable typed unit hierarchy with separate affiliation relationships; validate parent types and cycles.
- **Benefits** — Supports campus and faculty/school variants without a universal layout.
- **Risks** — Reorganizations and scope propagation require explicit rules.
- **Dependencies** — D-01, D-03, D-11
- **Approval needed** — Approve unit relationships, lifecycle and scope effects before hierarchy-backed schema and permissions.

### D-13

**Employee leave and specialized role policies**

- **Why it matters** — The base matrix gaps affect which users can act on employee leave and scoped duties.
- **Options** — Use explicit scoped existing-role authority; approve narrowly defined specialized role activation if required.
- **Recommended direction** — Preserve confirmed Faculty self-access and institution administration; require approval for extra authority and Staff/Management representation.
- **Benefits** — Prevents implicit role expansion and preserves the approved module.
- **Risks** — Unassigned approvers or unclear delegation can stall workflows.
- **Dependencies** — D-03, D-07, D-11
- **Approval needed** — Approve eligible staff representation and employee review, rejection, final approval and audit rules before enabling those actions.

### D-14

**Platform support and aggregate visibility**

- **Why it matters** — Cross-institution support and low-volume aggregate disclosure require a precise access contract.
- **Options** — Exclude record support initially or enable independently approved, time-boxed support grants; choose aggregate disclosure thresholds.
- **Recommended direction** — Require purpose, approver, expiry, scoped resources and audit for support; privacy-reviewed aggregate thresholds.
- **Benefits** — Preserves platform diagnostics with accountable access.
- **Risks** — Overbroad requests or small-group counts can expose private data.
- **Dependencies** — D-01, D-07, D-17
- **Approval needed** — Approve support workflow and aggregate rules before raw support access or affected reporting.

### D-15

**REST contract and tenant routing**

- **Why it matters** — All modules and the web client need the same interface semantics.
- **Options** — Versioned or unversioned start; offset or cursor paging; typed resource responses or uniform envelopes.
- **Recommended direction** — Review /api/v1, typed success and safe errors, stable scoped paging and strict tenant route classification.
- **Benefits** — Predictable contracts and protection against existence disclosure.
- **Risks** — Early conventions create compatibility obligations.
- **Dependencies** — D-03, D-04, D-07
- **Approval needed** — Approve versioning, request and response envelopes, error/404 structure, filtering, sorting, pagination, route classes and selectors, session forwarding, compatibility and applicable idempotency before shared API integration.

### D-16

**Module product decisions**

- **Why it matters** — Task, result, timetable, attendance, refunds and support contracts affect individual modules.
- **Options** — Confirmed interim defaults or explicitly approved changes.
- **Recommended direction** — Apply recorded interim defaults; confirm institution-local cutoff mechanics without changing T+2.
- **Benefits** — Avoids speculative grants and keeps confirmed work in scope.
- **Risks** — Unresolved business rules can block affected transitions.
- **Dependencies** — D-13, D-15
- **Approval needed** — Resolve Student Tasks, Faculty result publication and timetable proposals, attendance timezone, refund sign-off, support ticketing, assignment lock/deletion exceptions, and any Faculty accommodation before affected features. Parent functionality stays outside the current authorization model pending a decision.

### D-17

**Tenant lifecycle, retention and recovery**

- **Why it matters** — Suspension and offboarding affect access, files, jobs and restore guarantees.
- **Options** — Fail-closed suspension with held or failed jobs; review retention and recovery by data class.
- **Recommended direction** — Fail closed immediately; choose resume policy and retain records under approved domain rules.
- **Benefits** — Contains suspension effects without losing records.
- **Risks** — Stale jobs, keys or exports may retain access unexpectedly.
- **Dependencies** — D-02, D-06, D-10
- **Approval needed** — Approve lifecycle, audit, retention, provisioning prerequisites and pending job handling before lifecycle automation. Tenant-level export/restore remains deferred pending an explicit scope decision.

### D-18

**Notification messaging retention and moderation**

- **Why it matters** — Current-version messaging runs inside Notification Engine and needs content governance.
- **Options** — Retention with hide-from-self, or explicitly approved deletion with audited moderation.
- **Recommended direction** — Define visibility, retention and moderation within the existing engine; keep platform abuse access pending.
- **Benefits** — Supports approved communications without a separate Chat/Inbox.
- **Risks** — Deletion can conflict with audit and recipient privacy.
- **Dependencies** — D-09, D-14, D-17
- **Approval needed** — Approve moderation authority, retention and deletion semantics before exposing those actions.

### D-19

**Prisma tenant enforcement and cache invalidation**

- **Why it matters** — A reusable query boundary is required across synchronous and background paths.
- **Options** — Scoped repositories, Prisma extension, or a reviewed combination; context passed explicitly or backed by request scoping.
- **Recommended direction** — Use one tenant-aware repository boundary, explicit context for jobs, and a bounded proof for transactions and cache invalidation.
- **Benefits** — Consistent behavior across modules and contexts.
- **Risks** — Unscoped raw queries, connection reuse and stale authorization caches.
- **Dependencies** — D-02 ownership and isolation, D-04 session binding, and D-17 lifecycle rules. Coordinate candidate context handling with D-05 and D-08 for RLS evaluation and any jobs.
- **Approval needed** — Approve repository pattern, transaction context and exception/review controls before protected data access.

## Decision crosswalk

Central D-IDs are canonical. MT-D records retain technical detail; the same MT-D can inform more than one contract. A blank counterpart means no direct MT-D or ADR exists. The related decisions may still constrain an implementation path.

| Central decision | MT-D counterpart or dependency | ADR | Affected documents | Status | Implementation dependency |
| --- | --- | --- | --- | --- | --- |
| [D-01](#d-01) | MT-D01 | [ADR-003](ADR-003-ORGANIZATION-OWNERSHIP.md) | [MULTI-TENANCY](../03-architecture/MULTI-TENANCY.md), [DATA-MODEL](../03-architecture/DATA-MODEL.md), [ROLE-PERMISSION-MATRIX](../01-product/ROLE-PERMISSION-MATRIX.md) | Pending Approval | Identify tenant owner and college boundary before shared data design. |
| [D-02](#d-02) | MT-D02, MT-D12, MT-D17 | [ADR-004](ADR-004-DATABASE-ISOLATION.md) | [MULTI-TENANCY](../03-architecture/MULTI-TENANCY.md), [DATA-MODEL](../03-architecture/DATA-MODEL.md), [SCHEMA-CONVENTIONS](../03-architecture/SCHEMA-CONVENTIONS.md), [SYSTEM-ARCHITECTURE](../03-architecture/SYSTEM-ARCHITECTURE.md) | Pending Approval | Choose physical isolation and finalize ownership and integrity before migrations. |
| [D-03](#d-03) | MT-D04, MT-D07 | [ADR-005](ADR-005-IDENTITY-AND-MEMBERSHIP.md) | [MULTI-TENANCY](../03-architecture/MULTI-TENANCY.md), [AUTH-AND-AUTHORIZATION](../03-architecture/AUTH-AND-AUTHORIZATION.md), [DATA-MODEL](../03-architecture/DATA-MODEL.md) | Pending Approval | Approve identity uniqueness, membership and switching before identity schema and sessions. |
| [D-04](#d-04) | MT-D06 (edge coordination) | [ADR-007](ADR-007-AUTHENTICATION.md) | [MULTI-TENANCY](../03-architecture/MULTI-TENANCY.md), [AUTH-AND-AUTHORIZATION](../03-architecture/AUTH-AND-AUTHORIZATION.md), [SYSTEM-ARCHITECTURE](../03-architecture/SYSTEM-ARCHITECTURE.md), [API-CONVENTIONS](../03-architecture/API-CONVENTIONS.md) | Pending Approval | Approve provider and session contract before authenticated web/API integration. |
| [D-05](#d-05) | MT-D03 | [ADR-006](ADR-006-POSTGRESQL-RLS.md) | [MULTI-TENANCY](../03-architecture/MULTI-TENANCY.md), [SCHEMA-CONVENTIONS](../03-architecture/SCHEMA-CONVENTIONS.md), [AUTH-AND-AUTHORIZATION](../03-architecture/AUTH-AND-AUTHORIZATION.md), [SYSTEM-ARCHITECTURE](../03-architecture/SYSTEM-ARCHITECTURE.md) | Pending Approval; Proof of Concept Required | Require proof before adoption or record explicit deferral before RLS-dependent work. |
| [D-06](#d-06) | MT-D21 | [ADR-009](ADR-009-POSTGRESQL-HOSTING.md) | [MULTI-TENANCY](../03-architecture/MULTI-TENANCY.md), [SCHEMA-CONVENTIONS](../03-architecture/SCHEMA-CONVENTIONS.md), [SYSTEM-ARCHITECTURE](../03-architecture/SYSTEM-ARCHITECTURE.md) | Pending Approval | Verify candidate connections, roles and recovery before environment setup. |
| [D-07](#d-07) | MT-D18 | [ADR-008](ADR-008-CROSS-ORGANIZATION-AUTHORIZATION.md) | [MULTI-TENANCY](../03-architecture/MULTI-TENANCY.md), [AUTH-AND-AUTHORIZATION](../03-architecture/AUTH-AND-AUTHORIZATION.md), [DATA-MODEL](../03-architecture/DATA-MODEL.md), [SCHEMA-CONVENTIONS](../03-architecture/SCHEMA-CONVENTIONS.md), [API-CONVENTIONS](../03-architecture/API-CONVENTIONS.md), [ROLE-PERMISSION-MATRIX](../01-product/ROLE-PERMISSION-MATRIX.md) | Pending Approval | Approve each institutional grant path and its governance before enabling it. |
| [D-08](#d-08) | MT-D13 (job context) | [ADR-011](ADR-011-REDIS-RESPONSIBILITIES.md) | [MULTI-TENANCY](../03-architecture/MULTI-TENANCY.md), [SYSTEM-ARCHITECTURE](../03-architecture/SYSTEM-ARCHITECTURE.md), [API-CONVENTIONS](../03-architecture/API-CONVENTIONS.md) | Pending Approval | Approve Redis duties and job coordination before worker integration. |
| [D-09](#d-09) | MT-D19 (device association) | [ADR-010](ADR-010-NOTIFICATION-PROVIDERS.md) | [MULTI-TENANCY](../03-architecture/MULTI-TENANCY.md), [SYSTEM-ARCHITECTURE](../03-architecture/SYSTEM-ARCHITECTURE.md) | Pending Approval | Approve channel, provider and recipient rules before external delivery. |
| [D-10](#d-10) | MT-D15 | [ADR-012](ADR-012-FILE-STORAGE.md) | [MULTI-TENANCY](../03-architecture/MULTI-TENANCY.md), [SYSTEM-ARCHITECTURE](../03-architecture/SYSTEM-ARCHITECTURE.md) | Pending Approval | Approve scoped storage, lifecycle and access before file delivery. |
| [D-11](#d-11) | — | [ADR-013](ADR-013-DESIGNATION-AND-STRUCTURE.md) | [MULTI-TENANCY](../03-architecture/MULTI-TENANCY.md), [AUTH-AND-AUTHORIZATION](../03-architecture/AUTH-AND-AUTHORIZATION.md), [DATA-MODEL](../03-architecture/DATA-MODEL.md), [ROLE-PERMISSION-MATRIX](../01-product/ROLE-PERMISSION-MATRIX.md) | Pending Approval | Approve title/duty multiplicity, assignment lifecycle and UI before assignment features. |
| [D-12](#d-12) | — | [ADR-013](ADR-013-DESIGNATION-AND-STRUCTURE.md) | [MULTI-TENANCY](../03-architecture/MULTI-TENANCY.md), [AUTH-AND-AUTHORIZATION](../03-architecture/AUTH-AND-AUTHORIZATION.md), [DATA-MODEL](../03-architecture/DATA-MODEL.md), [ROLE-PERMISSION-MATRIX](../01-product/ROLE-PERMISSION-MATRIX.md) | Pending Approval | Approve unit types, hierarchy and reorganization rules before hierarchy-backed scope/schema. |
| [D-13](#d-13) | — | — | [AUTH-AND-AUTHORIZATION](../03-architecture/AUTH-AND-AUTHORIZATION.md), [DATA-MODEL](../03-architecture/DATA-MODEL.md), [ROLE-PERMISSION-MATRIX](../01-product/ROLE-PERMISSION-MATRIX.md) | Pending Approval | Approve employee leave and specialized authority before affected actions. |
| [D-14](#d-14) | MT-D08, MT-D20 | — | [MULTI-TENANCY](../03-architecture/MULTI-TENANCY.md), [AUTH-AND-AUTHORIZATION](../03-architecture/AUTH-AND-AUTHORIZATION.md), [SYSTEM-ARCHITECTURE](../03-architecture/SYSTEM-ARCHITECTURE.md), [ROLE-PERMISSION-MATRIX](../01-product/ROLE-PERMISSION-MATRIX.md) | Pending Approval | Approve support grants and aggregate disclosure before affected platform operations. |
| [D-15](#d-15) | MT-D06 (route/context coordination) | — | [MULTI-TENANCY](../03-architecture/MULTI-TENANCY.md), [AUTH-AND-AUTHORIZATION](../03-architecture/AUTH-AND-AUTHORIZATION.md), [SYSTEM-ARCHITECTURE](../03-architecture/SYSTEM-ARCHITECTURE.md), [API-CONVENTIONS](../03-architecture/API-CONVENTIONS.md) | Pending Approval | Agree REST contracts and route classification before shared API integration. |
| [D-16](#d-16) | — | — | [DATA-MODEL](../03-architecture/DATA-MODEL.md), [ROLE-PERMISSION-MATRIX](../01-product/ROLE-PERMISSION-MATRIX.md), [API-CONVENTIONS](../03-architecture/API-CONVENTIONS.md) | Pending Approval | Resolve product rules before each affected workflow. |
| [D-17](#d-17) | MT-D09, MT-D10, MT-D11, MT-D14 | — | [MULTI-TENANCY](../03-architecture/MULTI-TENANCY.md), [SCHEMA-CONVENTIONS](../03-architecture/SCHEMA-CONVENTIONS.md), [SYSTEM-ARCHITECTURE](../03-architecture/SYSTEM-ARCHITECTURE.md) | Pending Approval | Approve lifecycle and retention before automation; tenant export/restore remains deferred. |
| [D-18](#d-18) | — | — | [SYSTEM-ARCHITECTURE](../03-architecture/SYSTEM-ARCHITECTURE.md), [ROLE-PERMISSION-MATRIX](../01-product/ROLE-PERMISSION-MATRIX.md) | Pending Approval | Approve moderation and retention before exposing messaging actions. |
| [D-19](#d-19) | MT-D05, MT-D16 | — | [MULTI-TENANCY](../03-architecture/MULTI-TENANCY.md), [AUTH-AND-AUTHORIZATION](../03-architecture/AUTH-AND-AUTHORIZATION.md), [SCHEMA-CONVENTIONS](../03-architecture/SCHEMA-CONVENTIONS.md), [API-CONVENTIONS](../03-architecture/API-CONVENTIONS.md), [SYSTEM-ARCHITECTURE](../03-architecture/SYSTEM-ARCHITECTURE.md) | Pending Approval | Approve context, transactions, raw SQL review and scoped invalidation before protected data access. |

See [MT-D01–MT-D21](../03-architecture/MULTI-TENANCY.md#261-open-architectural-decisions) for technical context. MT-D11 is deferred. Custom domains remain deferred within MT-D06. Neither has been promoted to an approved launch feature.

## Approval order and status

**Confirmed** means supported by authoritative product or stack direction. **Accepted** records a formal decision. **Proposed** and **Recommended** identify candidates. **Pending Approval** means the owner must decide. **Proof of Concept Required** is a prerequisite to adoption, not acceptance. **Deferred** postpones a decision or capability. **Out of Scope** excludes it from the current version.

- Approve D-01, D-02, D-03 and D-12 before the ownership, physical schema, identity or hierarchy work they govern.
- Evaluate candidate hosting and role/pooling behavior with D-02, D-05 and D-06. D-19 defines a Prisma enforcement pattern for either RLS adoption or deferral. The RLS proof validates their proposed combination; it need not assume a finalized RLS policy to evaluate candidate context handling.
- Decide identity and membership under D-03 before D-04 session binding. Coordinate D-04 with the forwarding and route contract under D-15. D-11 governs assignment features beyond that foundation.
- D-07 and D-14 share scope and audit principles but approve separate institutional sharing and platform support paths.
