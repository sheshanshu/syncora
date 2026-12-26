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
