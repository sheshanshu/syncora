# P1 architecture approval readiness checklist

**Approval preparation.** Checked items record supplied Product Owner directions or collected fixture evidence. Reviewer acceptance, formal architecture approval and implementation authorization remain pending in the [formal approval record](FORMAL-APPROVAL-RECORD.md).

## Architecture approval readiness

### Product Owner business direction

- [x] Record supplied Q1–Q3 selections in the [response worksheet](P1-DECISION-RESPONSE-WORKSHEET.md).
- [x] Record all nine additional supplied business directions and identify unanswered details; no technical or formal approval is implied.


- [ ] Confirm the four selected P0 directions exactly as recorded in the [P0 consolidation report](P0-DECISION-CONSOLIDATION-REPORT.md#2-product-owner-decision-record). Record formal P0 architecture outcomes separately.
- [ ] Confirm still-open actor and workflow details for Q1/Q2/Q3 where reviewer input is insufficient. Do not re-ask the supplied selections.
- [ ] Review remaining exact scope, consent, audit, retention and lifecycle details where needed, using the recorded Product directions as constraints.
- [ ] Confirm no new role or module is being inferred. Preserve the 34 existing module rows, four confirmed roles, and AI and commercial billing exclusions. Record any required product changes through separate change control.

### Architecture Reviewer

- [ ] Confirm reviewed revision/snapshot, the selected P0 boundaries, and a documented plan for the affected [source inconsistencies](P1-DECISION-RESOLUTION-PLAN.md#existing-inconsistencies-awaiting-authoritative-correction).
- [ ] Review Q4–Q6 and Q12: authentication/session ownership, organization binding, REST route classes/forwarding/error contract and tenant-scoped repository design.
- [ ] Review scope boundaries for D-11/D-13 and contract exceptions for D-07/D-14. Explicitly track dependencies and gates in the [approval dependency map](P1-DECISION-RESOLUTION-PLAN.md#approval-dependency-map).
- [ ] Ensure proofs use an approved candidate context and evidence. Record adopted or explicitly deferred options and what work remains blocked. Approval of a design is separate from implementation authorization.

### Security Reviewer

- [ ] Review Q7–Q10 and Q14: linking/recovery and revocation; delegation and expiry; support and aggregate privacy; concealment and safe audit; cutoff and in-flight effects.
- [ ] Confirm deny-by-default operation scopes and separate platform/support/ordinary institutional access. Validate no authority from title, affiliation or hierarchy alone.
- [ ] Review the recorded fixture results for wrong-tenant requests, support expiry, withdrawn grants and protected asynchronous work. Verify production stale-session and cache behavior, and record residual exposure and compensating controls.

### Infrastructure Reviewer

- [ ] Answer Q11 with an actual candidate host, deployed-version and pool matrix, migration/runtime/maintenance role boundaries, network/data interface assumptions, backup/restore capability and workload/cost considerations.
- [ ] Approve role/pool test conditions for D-05. Treat PostgreSQL, hosting and authentication provider as different decisions. D-06 remains pending until environment evidence and recovery obligations agree.

### Technical Validation / Proof of Concept

- [x] Record the local Docker Compose run at [draft PR #3, revision 90c1e2b](https://github.com/sheshanshu/syncora/pull/3). The seven Jest suites covering V-01 through V-06 reported **165 passed, 0 failed, 0 skipped**. PostgreSQL 17.9, PgBouncer 1.25.2 and all four fixture migrations were exercised. [Run details](../../validation/tenant-isolation-harness/README.md#v-06-reactivation-regression-on-docker-compose)
- [ ] Accept the candidate environment, versions, configuration, role and path inventory, fixtures, reviewer assignments, and pass/fail or deferral rules for the intended implementation scope.
- [ ] Review V-01 application isolation with RLS off separately from V-04 RLS and pool evidence. D-19 application isolation remains mandatory under either D-05 outcome.
- [ ] Review proposed numerical thresholds before use. Record actual measurements and limitations, and classify every unmet criterion as failure, unresolved or explicitly deferred. See [acceptance criteria](P1-VALIDATION-ACCEPTANCE-CRITERIA.md).

| Track | Local tests passed | Evidence still needed for the affected scope |
| --- | ---: | --- |
| V-01 · Tenant isolation | 37 | First-slice access path inventory, including raw and maintenance paths, migration and backfill checks, and explicit disposition of export and aggregate paths. |
| V-02 · Membership context | 19 | Production identity provider and browser/SSR session binding, invitation and recovery, renewal and logout, and stale responses and caches across devices. |
| V-03 · Scoped authorization | 55 | Approved actors, resource actions and exceptions, persisted effective dates, concurrent authority changes, and required audit coverage. |
| V-04 · RLS and pooling | 19 | Candidate host, roles and pool under representative load, then D-05 adoption or explicit deferral. The local direct RLS-off p95 was 10.840 ms and the pooled RLS-on p95 was 16.275 ms. |
| V-05 · REST, support and audit | 20 | Production API and disclosure policy, timing tolerances, durable audit and required events. Keep aggregates, exports and downloads gated until their evidence is accepted. |
| V-06 · Lifecycle and recovery | 15 | The four reactivation regressions passed. Old links, cache bindings and queued jobs stayed invalid after membership or tenant reactivation, including both tenants in a grant. Production cutoff, external effect and retry rules, retention, and recovery objectives and rehearsal remain open. |

### Operations / Business Continuity

- [ ] Confirm Q15–Q17 with Product/Infrastructure/Security: retention and recovery objectives, suspend/reactivate/offboard ownership, interrupted work and link handling, evidence access/redaction and incident review.
- [ ] Approve backup scope, demonstration criteria, audit retention and replay policy before promising production recovery. The bounded termination export is a selected direction pending review. General tenant-specific export and restore stay deferred unless separately approved.
- [ ] Review what remains risky after controls: shared-schema exposure from unscoped paths, stale permission propagation, affiliation/grant drift, support overreach, and recovery reactivating expired authority.

## Eligibility and required next evidence

**Current disposition.** Product Owner directions and local fixture results are available for review. Product Owner clarifications and Architecture, Security, Database, Infrastructure and Operations sign-offs remain open. Record reviewer dispositions at the exact evidence revision and identify what each deferral blocks.

- [ ] Reconcile C-01 cross-organization grant wording and the ownership-key/query-isolation finding before unconditional sign-off. [Known contradictions](P0-ARCHITECTURE-REVIEW-REPORT.md#5-known-contradictions)
- [ ] Resolve or explicitly gate the remaining D-01 case authority, cutoff and ordering questions. The separate D-01 validation plan records 22 runtime cases as **Not Run**, including evidence needed for primary-parent handoff, autonomous transition and cancellation ordering. [D-01 runtime evidence](D01-TABLETOP-VALIDATION-REPORT.md#8-runtime-validation-dependencies)

| Decision | Eligible for formal approval only after | Current workshop gate |
| --- | --- | --- |
| D-04 | Q4/Q5/Q7/Q14 resolved, D-03 formally accepted for the affected contract, candidate V-02 evidence reviewed | Pending |
| D-05 | V-01 and V-04 evidence reviewed for adoption, or explicit deferral with residual risk accepted | Proof of Concept Required before adoption |
| D-06 | Q11/Q15 host/role/pool and service objectives agreed; deployment and restore evidence reviewed | Pending |
| D-07 | Product confirms eligible resources/actions and grant authority; Security/Architecture approve scope/expiry and V-03/V-05 outcomes | Pending |
| D-11 | Product confirms title/duty policy and Architecture verifies membership/unit boundaries; affected assignment/authority evidence reviewed | Pending |
| D-13 | Product confirms employee eligibility, approval chain and any specialized-role decision; V-03 authority evidence reviewed | Pending |
| D-14 | Support and disclosure policy, approval and expiry approved; V-05 evidence demonstrates separate contexts and auditable termination | Pending |
| D-15 | Route/error/forwarding/compatibility contract and V-02/V-05 evidence accepted; exceptional paths separately approved before use | Pending |
| D-17 | Reviewers approve immediate cutoff and controlled transition, and the termination export, read-only archive, hold and cryptographic erasure design and evidence. Verify recovery and timing independently. | Pending |
| D-19 | Tenant-aware repository and context contract approved; V-01 proves isolation independently of RLS; relevant V-02/V-04/V-05/V-06 evidence reviewed | Pending |

## Formal architecture approval — separate outcome

- [ ] Assemble and review evidence against the current snapshot. Resolve or explicitly gate pending dependencies and record formal outcomes and conditions only after authorized reviewer sign-off.
- [ ] Keep D-05 Proof of Concept Required before adoption; keep all other P1 decisions and the four recorded P0 selections in their existing formal states until authorized evidence is recorded.

## First development slice — Product Owner scope decision

- [x] Record the Product Owner's approval of a foundation-only first slice, contingent on formal architecture baseline sign-off. The agreed scope is pnpm workspace tooling and CI, public non-sensitive Next.js and NestJS shells, and framework-independent shared TypeScript utilities and synthetic contracts.

The first slice excludes login and session handling, protected routes or pages, tenant persistence and context, and production integrations. A protected slice requires a separately approved scope and the schema, session, authorization and lifecycle gates below. [Implementation readiness](IMPLEMENTATION-READINESS.md)

### Foundation-only sign-off and evidence

| Role | Evidence to review | Required disposition |
| --- | --- | --- |
| Product Owner | Conditional scope decision, approved product scope and permission matrix, and the boundaries of the public foundation and later protected work. | Formal Product sign-off pending. |
| Architecture | Exact baseline revision, reviewed documents and exceptions, pnpm workspace and module boundaries, public web and API shells, shared utilities and synthetic contracts. Map applicable harness evidence and record what each deferred decision blocks. | Formal Architecture sign-off pending. |
| Security | Proposed CI and credential boundaries, public routes, synthetic data, and handling of logs and errors. Identify controls that must be reviewed before login, tenant access or protected routes. | Scoped review and disposition pending. |
| Database | Separation of disposable fixture migrations and roles from application persistence. Identify ownership, schema and query-isolation decisions that gate later tenant persistence. | Scoped review and disposition pending. |
| Infrastructure | Proposed build and CI configuration, pinned runtime and dependency versions, separation from live services, and the local Compose run and its limits. Record hosting and pool evidence required for later work. | Scoped review and disposition pending. |
| Operations / Business Continuity | Foundation limits on production deployment and operational commitments, with recovery, retention and service objectives tracked for later work. | Determine applicability and obtain formal Operations approval where required. Pending. |

- [ ] Name the accountable reviewers and the authority for separate implementation authorization. Identify the immutable baseline revision and reviewed document set. Link the [165 passing fixture cases](FORMAL-APPROVAL-RECORD.md#recorded-validation-evidence) to the relevant criteria and record the reviewers' evidence dispositions and any deferred gates.
- [ ] Record formal Product and Architecture signatures and Operations approval where required. Record the scoped Security, Database, Infrastructure and Operations dispositions, the review date, baseline outcome and conditions in the [sign-off record](FORMAL-APPROVAL-RECORD.md#foundation-only-sign-off-roles-and-evidence).
- [ ] After baseline sign-off, obtain and record explicit authorization for the foundation-only scope before implementation starts.

## Implementation readiness — separate authorization required

- [ ] Relevant P0/P1 outcomes recorded with accountable approvers, verified evidence, conditions and affected work. No staging of an unapproved outcome as accepted.
- [ ] Record the exact scope and authority for any protected slice separately from the foundation-only scope.
- [ ] Before schema design: finalize affected ownership, tenant integrity, membership and hierarchy. Apply D-04/D-07/D-11/D-13/D-17 only where the particular affected structures require them.
- [ ] Before protected APIs and frontend authentication: approve D-04/D-15/D-19 and lifecycle cutoffs, confirm per-route resource and role policy, and validate explicit switching and failure/response semantics.
- [ ] Before exceptional access: approve D-07 institutional grants or D-14 platform support separately. Confirm authority, grant expiry/revocation, concealment and evidence.
- [ ] Before production: approve D-06 hosting, D-17 retention/recovery, relevant deployment and runtime evidence, and RLS adoption/explicit deferral. Resolve D-08/D-09/D-10 only for integrations actually enabled.
- [ ] If a decision is deferred, record the blocked functionality without silently deferring any confirmed module. No fallback to unrestricted queries, global membership authority, implicit hierarchy/title permissions, or standing platform record access.

**Current readiness.** Local V-01 through V-06 fixture validation and conditional Product Owner scope approval are recorded. Reviewer acceptance, formal architecture baseline sign-off and separate implementation authorization remain pending.
