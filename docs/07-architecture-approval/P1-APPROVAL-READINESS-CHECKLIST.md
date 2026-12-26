# P1 architecture approval readiness checklist

**Approval preparation only.** The only checked items are receipt and documentation of supplied Product Owner directions. Reviewer, evidence, formal approval and implementation boxes remain open. The [canonical register](../05-decisions/README.md) is unchanged; the [formal record](FORMAL-APPROVAL-RECORD.md) separates the Product notes from the still-pending outcomes.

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
- [ ] Require documented verification of stale sessions/caches, wrong-tenant requests, support expiry, withdrawn grants and protected async effects. Record any residual exposure and compensating controls. No P1 security evidence has been collected for this package.

### Infrastructure Reviewer

- [ ] Answer Q11 with an actual candidate host, deployed-version and pool matrix, migration/runtime/maintenance role boundaries, network/data interface assumptions, backup/restore capability and workload/cost considerations.
- [ ] Approve role/pool test conditions for D-05. Treat PostgreSQL, hosting and authentication provider as different decisions. D-06 remains pending until environment evidence and recovery obligations agree.

### Technical Validation / Proof of Concept

- [ ] Approve test environment, versions/configuration, fixtures, tester/reviewer assignment, pass/fail and failure/deferral rules. No proof is authorized by this checklist.
- [ ] Collect V-01 app-level isolation without RLS and V-04 candidate RLS/pool evidence separately. Do not relax D-19 if D-05 is explicitly deferred.
- [ ] Collect V-02 concurrent membership/context and V-03 explicit resource/delegation evidence for affected protected paths.
- [ ] Collect V-05 concealment, support and audit evidence and V-06 suspension, queued/in-flight processing and restore findings.
- [ ] Review proposed numerical thresholds before use. Record actual measurements and limitations, and classify every unmet criterion as failure, unresolved or explicitly deferred. See [acceptance criteria](P1-VALIDATION-ACCEPTANCE-CRITERIA.md).

### Operations / Business Continuity

- [ ] Confirm Q15–Q17 with Product/Infrastructure/Security: retention and recovery objectives, suspend/reactivate/offboard ownership, interrupted work and link handling, evidence access/redaction and incident review.
- [ ] Approve backup scope, demonstration criteria, audit retention and replay policy before promising production recovery. The bounded termination export is a selected direction pending review. General tenant-specific export and restore stay deferred unless separately approved.
- [ ] Review what remains risky after controls: shared-schema exposure from unscoped paths, stale permission propagation, affiliation/grant drift, support overreach, and recovery reactivating expired authority.

## Eligibility and required next evidence

**Current disposition:** Product direction collection is complete for the supplied questions. Architecture, Security, Infrastructure and Operations reviews remain open. No pending P0 or P1 decision has the formal evidence required for approval; no proof or timing result is recorded. Document any explicit deferral and preserve independent application tenant enforcement.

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

## Implementation readiness — separate authorization required

- [ ] Relevant P0/P1 outcomes recorded with accountable approvers, verified evidence, conditions and affected work. No staging of an unapproved outcome as accepted.
- [ ] Obtain separate authorization for the exact scope of implementation, even if an architecture direction is approved.
- [ ] Before schema design: finalize affected ownership, tenant integrity, membership and hierarchy. Apply D-04/D-07/D-11/D-13/D-17 only where the particular affected structures require them.
- [ ] Before protected APIs and frontend authentication: approve D-04/D-15/D-19 and lifecycle cutoffs, confirm per-route resource and role policy, and validate explicit switching and failure/response semantics.
- [ ] Before exceptional access: approve D-07 institutional grants or D-14 platform support separately. Confirm authority, grant expiry/revocation, concealment and evidence.
- [ ] Before production: approve D-06 hosting, D-17 retention/recovery, relevant deployment and runtime evidence, and RLS adoption/explicit deferral. Resolve D-08/D-09/D-10 only for integrations actually enabled.
- [ ] If a decision is deferred, record the blocked functionality without silently deferring any confirmed module. No fallback to unrestricted queries, global membership authority, implicit hierarchy/title permissions, or standing platform record access.

**Current readiness:** Product Owner directions are consolidated and prepared for reviewer review. Validation has not been authorized or run. Formal approval and implementation authorization remain pending.
