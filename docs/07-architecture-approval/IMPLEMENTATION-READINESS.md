# Implementation readiness

**Approval preparation.** The repository is ready to enter architecture review. Implementation requires explicit baseline approval and the applicable decisions below. This document authorizes no changes.

## A · Can proceed after architecture baseline approval

| Activity | Prerequisites and safe limit |
| --- | --- |
| Repository organization and development tooling | Preserve the existing pnpm monorepo and module boundaries. Tooling proposals must avoid assuming tenant schemas, provider configuration or approved deployment. |
| Next.js and NestJS application foundations | An approved baseline and public, non-sensitive shells only. No login, protected pages, persistence, tenant context or production integration. |
| Shared TypeScript contracts and utilities | Framework-independent mechanics and synthetic examples. Production auth/tenant DTOs, route shapes and cross-domain contracts wait for their owning decisions. |
| Logging and error-handling conventions | Safe non-sensitive correlation and error handling. Tenant audit policy, mandatory events and production response shape depend on scope and applicable D-14, D-15 or D-17. |
| API documentation foundation | OpenAPI metadata, conventions and synthetic examples. Production route contracts, auth scheme and pagination wait for D-04 and D-15. |

## B · Blocked by P0 decisions

| Activity | Prerequisites |
| --- | --- |
| Organization ownership and affiliation schema | D-01 and D-12 classify tenant roots, internal entities and affiliation relationships. D-07 is needed only for grant-backed operations. |
| Tenant-aware schema, keys and constraints | D-01, D-02 and approved per-entity ownership/constraint exceptions. D-05/D-06 apply where the design relies on row policy or candidate-host capabilities. |
| Global identity and membership schema | D-03 with approved ownership context from D-01. Establish identifiers, linking, status and cardinality. |
| Unit hierarchy and inherited-scope rules | D-12 and D-01, with approved permission scope. Resolve D-11 before designation/duty assignment storage and D-19 before protected access. |

Before the affected affiliation and classification design can proceed, resolve the [autonomous transition finding](P0-ARCHITECTURE-REVIEW-REPORT.md#autonomous-transition-and-the-existing-invariant) and obtain an explicit decision on the last-eligible-affiliation case. Review eligibility, mandate and notice policy, consent/cancellation ordering, and the proposed historical visibility controls. See the [open D-01 parameters](P0-DECISION-RESPONSE-WORKSHEET.md#open-d-01-parameters). Evidence and formal architecture approval remain outstanding.

## C · Blocked by specific P1 decisions

| Activity | Prerequisites |
| --- | --- |
| Authentication and session management | D-03 and D-04. Confirm D-15 browser forwarding and error handling before protected integration. |
| Protected routes | D-04, D-15, D-19 and the applicable role, resource and hierarchy rules. D-13 for unresolved employee or specialized actions. |
| RLS policies | D-05 proof and adoption, candidate hosting/role compatibility under D-06, D-19 context and transaction agreement. |
| Prisma tenant enforcement and authorization caches | D-02, D-04, D-19 and D-17 where suspension affects access. Include D-05 only if RLS is being evaluated or adopted. |
| Cross-organization operations | D-01, D-07, approved resource actions and validated authorization contract. |
| Platform support, affected aggregate reports, lifecycle | D-14 for support and aggregate access. D-17 for retention, suspension, offboarding and related recovery. |

## D · Feature-specific future work

| Activity | Prerequisites |
| --- | --- |
| External notifications and Redis queues | D-09 for providers and channels; D-08 for Redis implementation. Approve D-17 behavior on suspension and retry. Keep current notification scope and near-real-time trigger requirements. |
| Files and attachments | D-10 plus approved resource authorization, tenant ownership and retention. |
| Tenant-level export/restore | Explicit approval to reopen deferred work under D-17/MT-D11 and validated authorization, storage and recovery. This does not defer ordinary approved report capabilities. |
| Messaging moderation and retention | D-18, approved notification scope and D-14 if platform support is involved. |
| Module-level questions | Resolve the relevant D-16 rule or apply the existing confirmed interim boundary. |

## Readiness evidence

- Product and architecture sign-off identifies the reviewed baseline, actionable outcomes, conditions and owners.
- Tenant ownership, identity binding, hierarchy and approved permission paths are traceable to canonical decisions.
- Before releasing protected paths, require evidence for fail-closed access, wrong-tenant resource concealment, nested/bulk queries, revocation, concurrent context, grant expiry and audit. RLS proof is separate and required for adoption only.
- Operations reviews retention, restore, provider failure and tenant suspension before those production capabilities are enabled.

Use the [formal approval record](FORMAL-APPROVAL-RECORD.md) and [risk register](ARCHITECTURE-RISK-REGISTER.md) to capture conditions.

## Technical validation readiness

### Verified repository inventory

This inventory covers [PR #2 at e19a772](https://github.com/sheshanshu/syncora/commit/e19a7722b0b46c4b6e015dbc865b112312f30ce5) and the inspected local tree. The published and local Git heads matched. The unpublished local changes were Markdown. The root `package.json` declares a private pnpm workspace, and `pnpm-workspace.yaml` lists `apps/*` and `packages/*`. The manifest has no build or test scripts.

| Component | Evidence and actual state |
| --- | --- |
| Next.js web, NestJS API, shared TypeScript | `apps/web/README.md`, `apps/api/README.md` and `packages/shared/README.md` are placeholders. No runnable apps, package manifests or shared implementation were found in those directories. |
| Prisma, PostgreSQL and migrations | Draft [data model](../03-architecture/DATA-MODEL.md) and [schema conventions](../03-architecture/SCHEMA-CONVENTIONS.md). No Prisma schema, client setup, database connection implementation or migrations were found. |
| Identity, memberships and authorization | [Authorization design](../03-architecture/AUTH-AND-AUTHORIZATION.md) describes the proposed sequence. No authentication, membership, guard, tenant-aware repository or scoped export implementation was found. References to a prior prototype are documentation only for this repository inventory. |
| Redis, background jobs and caching | Design references in [multi-tenancy](../03-architecture/MULTI-TENANCY.md). No runtime integration, worker, queue or cache implementation was found. |
| Docker, Nginx, CI and automated tests | `infrastructure/docker/README.md`, `infrastructure/nginx/README.md` and `.github/workflows/README.md` are placeholders. No Dockerfiles, Compose files, Nginx config, workflow YAML or tests were found. |

### Practical validation sequence

**Ready now:** inspect the approved inputs, review the actual code inventory and prepare synthetic acceptance cases from the [validation plan](D01-VALIDATION-TEST-PLAN.md). This repository has no runtime tests to execute today. The tabletop evidence remains six Pass and one Blocked. An isolated disposable candidate is the next proposed work and needs explicit authorization to build. Production feature implementation remains unauthorized.

The labels below follow this task's priorities. In the [canonical P1 technical plan](P1-TECHNICAL-VALIDATION-PLAN.md), **V-04 still means RLS/pooling/hosting** and **V-05 still means REST visibility/support/audit**. Affiliation and adjudication are readiness workstreams, not renamed canonical tracks. D-05 RLS proof stays separate from mandatory D-19 application isolation. Estimates are rough incremental engineering effort after the necessary design inputs and authorization are available. They exclude hosting provisioning and formal reviewer time.

| Priority and scope | Smallest proposed proof, reuse and missing pieces | Synthetic scenarios and expected results | Acceptance evidence and rough effort |
| --- | --- | --- | --- |
| **1 · V-01 tenant isolation** | Reuse workspace layout, ownership conventions and V-01 criteria. Add a disposable PostgreSQL/Prisma fixture and a scoped repository harness with representative parent and child records. Database, schema, repositories, test runner and worker/cache adapters are missing. | Verify canonical `organization_id`, tenant-aware references, and permitted reads, updates and deletes. With overlapping local IDs, verify other-tenant operations have no disclosure or mutation, joins and nested results stay scoped, and job/cache context remains tenant-bound. Check application isolation without relying on RLS. | Fixture and candidate revision, integrity outcomes, repository results, committed state, scoped job/cache evidence. **2–4 engineer-days**, excluding real worker/cache integration in priority 6. |
| **2 · V-02 identity and membership context** | Reuse the V-01 fixture and explicit-context criteria. Add synthetic identity/membership and session binding, and a small browser or client scenario when the candidate supports it. No auth, web app or membership persistence can be reused. | One identity has multiple independently scoped memberships. Explicit institution switching changes only the selected context. Parallel tabs keep separate bindings. Revoking one membership leaves unrelated access intact. | Session/context traces, membership status and isolated outcomes across tabs and revocation. **2–4 days** after the tenant fixture. D-04/D-15 production contract remains separate. |
| **3 · V-03 authorization** | Reuse validated context and the role-permission matrix. Add a representative NestJS policy fixture or test adapter with synthetic roles, effective-dated titles and scoped delegations. No guards or approval implementation exist. | Distinguish system roles from HOD, Dean, Director and duties. Verify effective assignment and delegation bounds, prohibited leave self-approval, scoped Institution Admin action and absence of standing Super Admin institutional-content access. | Permission decisions, delegation lifecycle and attributable audit with matching allowed controls. **2–3 days**. Keep unresolved specialized-role rules outside acceptance. |
| **4 · Affiliation lifecycle, task V-04** | Reuse date and tenant fixtures and the D-01 cases. Add effective-dated affiliation/classification transitions with shared effective instants and separate grants. Full exception lifecycle waits for relevant A-03 authority and expiry clarifications. | Exercise bilateral establishment, an ordinary same-instant handoff, final-affiliation autonomy, and a still-affiliated case with no eligible primary. Test a specifically authorized exception against valid program affiliation, intake/report bounds, expiry and non-renewal. Verify unchanged ownership and no automatic grants. | Consent, classification and primary assignment timelines, committed order, negative and rollback outcomes, and demonstrated case guards. **2–4 days** for approved paths and **1–3 additional days** for exception handling after policy resolution. |
| **5 · Adjudication lifecycle, task V-05** | Reuse affiliation fixture and test criteria. Add a controllable clock, calendar and minimal referral state/event fixture with synthetic notification records. There is no scheduler or notification implementation. | Verify response/escalation, primary dispatch-to-acceptance, decision and decline/timeout, one logical alternate referral, alternate acceptance/decision, and bilateral fallback. Compare delivery evidence separately. Treat proposed reappointment and stall states as pending. | Trigger and deadline traces, decision/referral history, duplicate/retry outcomes, and proof a missed deadline does not terminate affiliation. **1–3 days** for adopted behavior after clock conventions. |
| **6 · V-06 revocation and recovery** | Reuse tenant and membership fixtures. Add a disposable worker, Redis/cache integration as appropriate, scoped job/approval cases and isolated PostgreSQL recovery. Runtime integration and operating targets are absent. | Suspend one membership and revoke a grant, verify stale sessions/cache and queued retry are rejected at the relevant effect boundaries, reassign pending approvals with history, and recover from an interrupted transition. Keep already completed work attributable and original retention independent. | Revocation and cache traces, queued and committed outcomes, scoped audit, restore/reconciliation record and measured results against approved targets. **3–5 days** once the preceding slices and operational targets are available. |

All six proofs can be **designed as isolated validation work**, subject to explicit authorization and approved inputs. Current work can include reviewer walkthroughs of adopted policy, static contract review and candidate planning. Do not treat these activities as executed technical evidence. Prefer automated normal-path functional and isolation assertions with synthetic data once a candidate exists.

### Architecture and Security review package

The sources below show intended architecture and documented gaps. Finding severities are proposed design-risk ratings. No runtime defect or attack was demonstrated, and no reviewer outcome has been recorded.

| Finding | Severity and verification | Evidence and affected components | Risk and recommended review action | Responsible reviewer and status |
| --- | --- | --- | --- | --- |
| AR-01 · No runnable system boundary | High · verified repository state | Inventory above and [system architecture](../03-architecture/SYSTEM-ARCHITECTURE.md). Next.js → NestJS → Prisma/PostgreSQL, with optional reviewed queue/cache paths, are documentation-level boundaries. | A stale architectural assumption could be carried into the first protected path. Review the deployment and API trust boundaries on a small candidate before building production features. | Solution Architect + Infrastructure · Architecture Review Pending. |
| AR-02 · Affiliation, primary-parent and classification transition | High · verified policy/authority gap | [A-03 and clarifications](P0-DECISION-RESPONSE-WORKSHEET.md#adopted-a-03-and-a-05-decisions), [D-12 model](../03-architecture/DATA-MODEL.md#organizational-hierarchy-lifecycle). Affects schema, lifecycle, program scope and primary assignments. | A case could leave wrong cardinality or change coverage outside authority. Agree a dated representation, atomic endpoint/assignment rules, case authority, cohort behavior and reconciliation. Keep structural hierarchy and owner independent. | Architecture + Database Architect + Product Owner · Clarification Required. |
| AR-03 · Transaction and async delivery | High · design evidence missing | [Validation plan](D01-VALIDATION-TEST-PLAN.md#criteria-added-after-tabletop-execution) and [job design](../03-architecture/MULTI-TENANCY.md#17-background-jobs-and-notifications). Affects consent, adjudication, delayed receipt, Redis, clocks and retries. | Duplicate logical effects or conflicting transition order. Agree effective-time versus committed-order semantics, failure boundaries, idempotency and audited reconciliation. | Architecture + Database Architect + Operations · Architecture Review Pending. |
| AR-04 · Recovery and dependency selection | High · design evidence missing | [Schema lifecycle](../03-architecture/SCHEMA-CONVENTIONS.md#lifecycle-retention-and-postgresql), [deployment overview](../06-deployment/README.md). Affects backups, host/pool, isolation, archive and restore. | Restore may reintroduce stale authority or lose audit or membership history. Rehearse isolated recovery with approved reconciliation and release criteria. | Infrastructure + Operations + Database Architect · Technical Validation Not Run. |
| SR-01 · Cross-tenant query and grant language | Critical · verified documentation conflicts | [C-01 and query-isolation findings](P0-ARCHITECTURE-REVIEW-REPORT.md#5-known-contradictions). Affects repositories, reporting and cross-organization grant paths. | A grant might be treated as same-tenant or owners' keys mistaken for query scoping. Reconcile C-01, preserve owner and acting context, verify D-19 independently of RLS and separately authorize every cross-organization path. | Security + Architecture + Database Architect · Security Review Pending. |
| SR-02 · Session binding and context isolation | Critical · untested design risk | [Sessions and authorization](../03-architecture/AUTH-AND-AUTHORIZATION.md#sessions-revocation-and-security). Affects Next.js SSR, browser tabs, NestJS guards, membership and caches. | Bound context could become stale or be confused across sessions, including session fixation risk. Review renewal and context re-establishment, independent tabs, membership revocation and invalidation. | Security + Architecture · Technical Validation Not Run. |
| SR-03 · Approval authority, delegation and platform support | High · authority gaps verified, implementation untested | [Permission matrix](../01-product/ROLE-PERMISSION-MATRIX.md), A03-C01/C02 and A05-C02 in the [clarification register](P0-DECISION-RESPONSE-WORKSHEET.md#a-03-and-a-05-clarification-register). Affects College Institution Admin, governing officials, authorized delegates, leave approvals and Super Admin support. | Titles, delegation or platform role could create unintended authority. Map explicit scope, approval provenance, no self-approval and time-boxed support, then validate narrowly permitted cases. | Product Owner + Security + Architecture · Clarification Required. |
| SR-04 · Audit integrity and jurisdiction | High · design evidence missing | [Q17](P1-DECISION-RESOLUTION-PLAN.md#q17) and [Multi-Tenancy audit](../03-architecture/MULTI-TENANCY.md#21-audit-logging). Affects referrals, approvals, notifications and scoped audit access. | Unattributable or mutable authority history and overbroad audit access. Define actor/scope, audit viewers and protected history, then verify integrity and recovery with authorized reviewers. | Security + Operations · Security Review Pending. |
| SR-05 · Cutoff, jobs and cache isolation | Critical · untested design risk | [Architecture validation criteria](P0-ARCHITECTURE-REVIEW-REPORT.md#validation-for-the-approved-d-01-recommendations). Affects grants, workers, repositories and cached responses. | Old access could outlive a cutoff. Verify current authority at disclosure, protected effects, retries and queued execution and capture cache and reconciliation evidence. | Security + Operations + Architecture · Technical Validation Not Run. |
| SR-06 · Governance reporting, retention and export | High · policy boundary verified, enforcement untested | [A-03 policy and open lock](P0-DECISION-RESPONSE-WORKSHEET.md#adopted-a-03-and-a-05-decisions), [Q15](P1-DECISION-RESOLUTION-PLAN.md#q15). Affects roll-ups, historical view, exports, archival, legal holds and backups. | A held roll-up or expired audience could retain visibility, or an unapproved lock could affect owner records. Verify scoped reporting/export and separate retention. Resolve lock access and recovery before enabling it. | Security + Operations + Product Owner · Clarification Required. |

### Transition gates

| Gate | Status | Evidence and remaining work |
| --- | --- | --- |
| G1 · Product Owner decisions recorded | Recorded locally | Worksheet holds A-03/A-05 product adoption and identified proposals. Local updates have not been published. |
| G2 · A-03 clarifications resolved | Pending | Authority, post-cutoff revision, re-onboarding, lock behavior and case authorization. Q15 source checked. |
| G3 · A-05 clarifications resolved | Pending | Dispatch/delivery choice, alternate escalation authority, termination-pending semantics and proposed reappointment window. Q17 source checked. |
| G4 · D-01 evidence and revision history reconciled | Reconciled locally | Original audit at `2724344`, tabletop at `e19a772`, latest PR and local HEAD at `e19a772` with unpublished Markdown edits. Historical outcomes unchanged. |
| G5 · C-01 and ownership/isolation wording reconciled | Pending | Canonical Architecture/Security/Database review and authoritative corrections. |
| G6 · Architecture review completed | Pending | Effective-dated model, transaction and lifecycle decisions, deployment boundaries and evidence. |
| G7 · Security review completed | Pending | Scope, tenant isolation, sessions, audit and lifecycle controls. |
| G8 · Database and Operations review completed | Pending | Constraint, clock, worker role and restore evidence and operating targets. |
| G9 · Required runtime validation completed | Not Run | No runnable candidate or runtime evidence. |
| G10 · Formal Architecture approval | Pending | Record attributable outcomes, baseline, evidence and conditions in the [formal approval record](FORMAL-APPROVAL-RECORD.md). |
| G11 · Implementation authorization | Not Granted | Separate approval remains required. |

**Shortest safe path to a working MVP.** Close only the case authority, cutoff and evidence questions that affect the first protected slice. Request separate authorization for a disposable PostgreSQL/Prisma and NestJS validation candidate. Run the first automated isolation and multi-membership checks on synthetic fixtures, then add scoped authorization and D-01 effective-time/revocation scenarios. Obtain the Architecture, Security, Database and Operations sign-offs against that evidence, with unresolved exception/lock workflows disabled. After formal approval and separate implementation authorization, carry the verified boundaries into one end-to-end Next.js and NestJS MVP workflow, with CI checks, then expand within the already approved scope.
