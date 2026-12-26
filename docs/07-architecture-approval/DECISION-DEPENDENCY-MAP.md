# Decision dependency map

**Approval preparation.** Arrows indicate that a decision supplies input to an affected design. Shared reviews can proceed in parallel. This map does not establish new release gates. See the [central crosswalk](../05-decisions/README.md#decision-crosswalk).

```mermaid
flowchart TD
  D01[D-01 Ownership] --> D02[D-02 Physical isolation]
  D01 --> D03[D-03 Identity and membership]
  D01 --> D12[D-12 Unit hierarchy]
  D01 --> D07[D-07 Institutional grants]
  D03 --> D04[D-04 Session architecture]
  D03 --> D11[D-11 Assignments]
  D03 --> D15[D-15 API integration]
  D12 --> D11
  D02 --> D06[D-06 Hosting]
  D02 --> D19[D-19 Prisma enforcement]
  D02 --> D05[D-05 RLS evaluation]
  D06 --> D05
  D19 --> D05
  D05 --> Proof[Proof before RLS adoption]
  D04 --> D15
  D04 --> D19
  D12 --> Scope[Hierarchy-backed scope]
  D07 --> External[Institutional grant paths]
  D14[D-14 Platform support] --> Support[Scoped support and aggregate disclosure]
  D17[D-17 Lifecycle and retention] --> Jobs[Background work and recovery]
  D08[D-08 Redis duties] --> Jobs
```

## Practical review order

1. **Set the product boundary.** Decide D-01 first; discuss D-03 and D-12 in parallel using the candidate ownership boundary. Approve D-02 after confirming what each tenant owns. Resolve ambiguity before finalizing the dependent logical and physical model.
2. **Review isolation and hosting together.** D-02 informs the choice of D-06 providers and the D-19 repository contract. D-05 proof evaluates candidate pooling, role and transaction behavior. Do not require RLS adoption to approve an independently fail-closed repository contract. Architecture can explicitly defer RLS and document residual risk.
3. **Align sessions and shared APIs.** D-03 supplies membership and identity rules to D-04 and D-15. Decide session binding, then agree how the browser and SSR hand it to the API. Route and response contracts can be drafted concurrently; authenticated integration requires agreement.
4. **Approve exceptional and hierarchy-backed access separately.** D-12 establishes unit/scope semantics, D-11 handles assignment lifecycle, D-13 gates unresolved employee leave and specialized roles. D-07 governs institutional grants. D-14 independently governs platform support and aggregate disclosure. D-07/D-14 can share audit controls without sharing authority.
5. **Review operations before enabling affected features.** D-17 governs provisioning, suspension, retention, pending jobs and recovery. Coordinate D-08 if queue or distributed coordination is selected, D-09 for delivery, D-10 for files, and D-18 for moderation and retention. D-16 decisions are resolved per affected module contract.

## Cross-review dependencies added by Product direction

The four selected P0 directions remain pending formal architecture approval. Product direction narrows the candidate choices without authorizing implementation.

- D-01 → D-07 → D-15/D-19 for authorized parent aggregates and explicitly approved read-only compliance grants. Keep D-14 platform support independent. The [D-01 Product Owner decisions](P0-DECISION-RESPONSE-WORKSHEET.md#confirmed-product-owner-decisions) distinguish affiliation, the active Primary Administrative Parent designation and grants. D-02 checks effective-time uniqueness and retained history, D-12 retains single structural parentage, and D-03 retains membership isolation. Coordinate D-17 lifecycle with notice and the approved affiliation cutoff, and apply any earlier grant restriction through separate authorization.
- D-03 → D-04/D-15 → D-19 for hybrid onboarding, explicit independent organization contexts and visibility rules; D-17 supplies cutoff and restart policy. Validate V-02/V-05 before affected integration.
- D-12 → D-11/D-13 → D-19 for effective-dated scoped assignments and configured approval authority. D-17 handles suspension and reassignment without losing history.
- D-06 and D-19 candidate configurations feed D-05 proof, not adoption. D-19 enforcement is mandatory independently of RLS. D-06 hosting evidence and D-10 where used feed D-17 retention, export, archive, purge and recovery; no vendor or timing level selected.
- D-17 lifecycle and D-14 audit/support controls coordinate D-07 revocation, D-15 API semantics and D-19 jobs/caches. A termination export opportunity is a recorded product direction. Reconcile its bounded scope with the earlier deferred general tenant export/restore before enabling it.

See the [P1 matrix](P1-DECISION-DEPENDENCY-MATRIX.md) and [validation acceptance criteria](P1-VALIDATION-ACCEPTANCE-CRITERIA.md).

## Proposed D-01 clarification dependencies

The [eight proposed D-01 clarifications](P0-DECISION-RESPONSE-WORKSHEET.md#eight-proposed-d-01-clarifications) add review dependencies only. They do not authorize implementation.

| Dependency | Review gate |
| --- | --- |
| D-01 → D-02 / D-12 | Decide classification, eligibility and the proposed autonomous exception before finalizing cardinality and effective-time rules. D-12 structural parentage stays independent. |
| D-01 → D-03 / D-19 | Affiliation and classification changes preserve independent memberships and validated organization context. Verify current consent at activation and cancellation ordering without relying on tenant relationship status for authorization. |
| D-01 → D-07 / D-14 → D-19 | Separate approval, classification and scope review from data grants. Explicitly authorize historical catalogue items, enforce purpose and expiry, and keep platform support separately gated. |
| D-01 → D-17 / D-19 | Coordinate notice, termination cutoffs, grant expiry, pending work and audits. Historical visibility expiry is independent of retention, archival, purge, legal hold, backup and restore. |

## Blockers and coordination

| Gate | Prerequisite and implementation impact |
| --- | --- |
| Shared tenant, identity and hierarchy schema | D-01, D-02, D-03 and D-12, scoped to each design. Entity ownership and composite key exceptions need explicit acceptance. |
| Protected tenant reads/writes | D-04 authorization context, approved action and scope rules, D-19 repository enforcement, D-15 integration contract and applicable lifecycle rules. |
| RLS adoption | D-05 proof passing ADR-006 and explicit approval. D-06 and D-19 provide the candidate role, pool and execution path. |
| Institutional grants and platform support | D-07 and D-14 apply to separate features. Confirm lifecycle and audit effects before either is enabled. |
| Data retention and async delivery | D-17 lifecycle policy precedes dependent automatic expiry, suspended-tenant job behavior and recovery promises. Queue/provider decisions apply only if used by the feature. |

A decision can have downstream effects without blocking unrelated scaffolding. An approval can be staged or conditional only when the record identifies the affected work, condition and owner.
