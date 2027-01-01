# Formal architecture approval record

**Approval preparation.** Formal architecture approval and implementation authorization remain pending. Only explicit, attributable decisions recorded by the authorized approvers establish an outcome.

| Baseline field | Review entry |
| --- | --- |
| Architecture baseline version or immutable reviewed snapshot | Pending designation by reviewers |
| Reviewed repository revision and any working-tree snapshot identifier | Fixture evidence revision `90c1e2b40dadfe2b57d46bc5cb5c4cd275a84cb6` in [draft PR #3](https://github.com/sheshanshu/syncora/pull/3). Formal review snapshot pending. |
| Review date | |
| Product approval and approval date | |
| Architecture approval and approval date | |
| Operations approval where required | |
| Baseline outcome and conditions | Pending reviewer disposition of the evidence and blockers below |

## Documents reviewed

Record revision/snapshot and review evidence for the [product scope and matrix](../01-product/README.md), the [six architecture drafts](../03-architecture/README.md), the [canonical decision register and ADRs](../05-decisions/README.md) and [this package](README.md). List any exceptions to the reviewed set.

| Document or snapshot reference | Revision | Review evidence or notes |
| --- | --- | --- |
| [Disposable harness evidence](../../validation/tenant-isolation-harness/README.md#v-06-reactivation-regression-on-docker-compose) | [`90c1e2b`](https://github.com/sheshanshu/syncora/commit/90c1e2b40dadfe2b57d46bc5cb5c4cd275a84cb6) | Local Compose execution recorded. Formal reviewer acceptance pending. |

## Recorded validation evidence

The [draft PR #3](https://github.com/sheshanshu/syncora/pull/3) Compose run used PostgreSQL 17.9 and PgBouncer 1.25.2. All four fixture migrations applied. The seven Jest suites covering V-01 through V-06 reported **165 passed, 0 failed, 0 skipped**.

| Track | Local tests passed | Recorded evidence |
| --- | ---: | --- |
| V-01 | 37 | Application-scoped queries, mutations and integrity checks with RLS off |
| V-02 | 19 | Independent memberships, explicit context and concurrent fixture requests |
| V-03 | 55 | Scoped roles, delegation, grant issuance and hierarchy moves |
| V-04 | 19 | Local RLS and connection pooling, including seven PgBouncer cases |
| V-05 | 20 | Concealed REST responses, bounded support access and correlated audit |
| V-06 | 15 | Suspension, revocation, asynchronous effects, quarantined recovery and four reactivation regressions |

The V-06 fixture tests verified that old links, cache bindings and queued jobs stayed invalid after membership or tenant reactivation, including either tenant involved in a grant. Fresh authorized work and unrelated access continued to operate. Reviewers still need to determine which fixture results satisfy the [acceptance criteria](P1-VALIDATION-ACCEPTANCE-CRITERIA.md) for the intended implementation.

## Product Owner directions on file — separate from formal approval

The [response worksheet](P1-DECISION-RESPONSE-WORKSHEET.md) is the source for the 12 selected business directions. The supplied record does not specify a direction date. No signature, approval date, outcome or implementation authorization is entered here.

| Related decisions | Product Owner direction summary | Formal approval status | Outstanding review |
| --- | --- | --- | --- |
| D-07 | Parent aggregate MVP and scoped read-only compliance verification | Pending | Record scope, grant authority, expiry/revocation and audit |
| D-11, D-13 | Concurrent dated title/duty assignments; existing scoped leave authority, temporary delegation, audited permanent reassignment | Pending | Scope, approvers, fallback, exceptions and history |
| D-04, D-15, D-19 | Controlled independent contexts, institution-configured hybrid onboarding and recovery, visibility-based 404/403 | Pending | Provider, binding, identity proof, API contract and scoped enforcement |
| D-14, D-17 | No standing support data access, institution-approved named cases, separate institutional/platform audit | Pending | Consent/expiry/audit controls and exception review |
| D-06, D-17 | Phased managed infrastructure, immediate scoped cutoff with gated reactivation, termination export/archive/purge lifecycle | Pending | Hosting and evidence, exact recovery/retention/hold/key/backup policy and timing |

## Decision outcomes

For each item, record approved, approved with conditions, deferred or rejected only after formal approval. Identify the exact approved option, alternative selected, evidence, owner and conditions or scope of deferral. D-05 needs proof-of-concept evidence before adoption.

| Decision | Outcome | Approved recommendation or explicit deferral | Conditions, evidence and approving owner |
| --- | --- | --- | --- |
| [D-01](../05-decisions/README.md#d-01) | Pending | | |
| [D-02](../05-decisions/README.md#d-02) | Pending | | |
| [D-03](../05-decisions/README.md#d-03) | Pending | | |
| [D-04](../05-decisions/README.md#d-04) | Pending | | |
| [D-05](../05-decisions/README.md#d-05) | Pending | | |
| [D-06](../05-decisions/README.md#d-06) | Pending | | |
| [D-07](../05-decisions/README.md#d-07) | Pending | | |
| [D-08](../05-decisions/README.md#d-08) | Pending | | |
| [D-09](../05-decisions/README.md#d-09) | Pending | | |
| [D-10](../05-decisions/README.md#d-10) | Pending | | |
| [D-11](../05-decisions/README.md#d-11) | Pending | | |
| [D-12](../05-decisions/README.md#d-12) | Pending | | |
| [D-13](../05-decisions/README.md#d-13) | Pending | | |
| [D-14](../05-decisions/README.md#d-14) | Pending | | |
| [D-15](../05-decisions/README.md#d-15) | Pending | | |
| [D-16](../05-decisions/README.md#d-16) | Pending | | |
| [D-17](../05-decisions/README.md#d-17) | Pending | | |
| [D-18](../05-decisions/README.md#d-18) | Pending | | |
| [D-19](../05-decisions/README.md#d-19) | Pending | | |

## Outstanding blockers and conditions

| Decision or blocker | Affected work | Required evidence or correction | Owner | Status |
| --- | --- | --- | --- | --- |
| C-01 and ownership-key wording | Cross-organization grants and protected repositories | Reconcile independent owner and acting scope in the canonical sources. Agree the reviewed D-19 query paths, including raw access, migrations and backfills, separately from relational constraints and RLS. [Known contradictions](P0-ARCHITECTURE-REVIEW-REPORT.md#5-known-contradictions) | Architecture, Security, Database | Pending |
| D-01 lifecycle evidence | Affiliation, primary-parent and autonomy workflows | Resolve or explicitly gate case authority and cutoff ordering. The D-01 plan records 22 runtime cases as Not Run, including evidence needed for handoff, autonomous transition and cancellation ordering. [D-01 tabletop record](D01-TABLETOP-VALIDATION-REPORT.md#8-runtime-validation-dependencies) | Product Owner, Architecture, Security, Operations | Pending |
| D-04, D-15 and D-19 | Authentication and first protected slice | Approve identity/session and REST contracts. Validate browser/SSR context binding, stale-session handling and all admitted repository paths with RLS off. | Architecture, Security, Product Owner | Pending |
| D-07, D-11, D-13 and D-14 | Grants, scoped roles, leave approvals and exceptional support | Confirm eligible actors, resource actions, approval authority and exceptions. Review persisted and concurrent authority changes, disclosure thresholds, and durable audit and retention before enabling affected paths. | Product Owner, Architecture, Security, Operations | Pending |
| D-05 and D-06 | RLS adoption and hosting | Test the selected host, role and pool combination under a representative workload. Review the measured local overhead and record RLS adoption or explicit deferral separately from D-19. | Architecture, Security, Database, Infrastructure | Pending |
| D-17 cutoff and recovery | Production effect boundary, retention and recovery | Approve in-flight cutoff, retry and external-effect rules, retention and recovery objectives. Review representative restore and reconciliation evidence. The quarantined fixture snapshot leaves production recovery and retention obligations open. | Product Owner, Architecture, Security, Infrastructure, Operations | Pending |
| Reviewer disposition and approval | Architecture baseline | Assign accountable reviewers, map test evidence to the reviewed revision and criteria, and record unresolved or deferred work with its gate. Record formal outcomes only after sign-off. [Readiness checklist](P1-APPROVAL-READINESS-CHECKLIST.md) | Product Owner, Architecture, Security, Database, Infrastructure, Operations | Pending |

## First development slice — Product Owner scope decision

The Product Owner approved a foundation-only first slice contingent on formal architecture baseline sign-off. The agreed scope is pnpm workspace tooling and CI, public non-sensitive Next.js and NestJS shells, and framework-independent shared TypeScript utilities and synthetic contracts.

The scope excludes login and session handling, protected routes or pages, tenant persistence and context, and production integrations.

### Scoped revision-applicability confirmations

**Recorded 2027-01-01.** The reviewed set targets `main` at `7c4b438e1f317bcc05e1ec2a038e28ebc0473bc3` and consists of PR #3 at `00050e3aa1c3cac21cbc904804a54d51c12864fe` and PR #4 at `50f97c5d4052253302246650a0d09b7f7052bad0`. The approved and tested harness remains `0d612053620dccfc3192326f59c80862a8e5db9f`. The two later commits affect only the readiness register. The 166-case local Compose result belongs to the approved harness SHA, and [hosted Foundation CI](https://github.com/sheshanshu/syncora/actions/runs/53118982256) belongs to the exact PR #4 SHA.

Sheshanshu Kumar (@sheshanshu) authored and contributed to both PRs and holds the Product Owner and previously recorded Database, Infrastructure and Operations roles for this scope. RA-01–RA-04 are separate scoped self-review confirmations with no independence. The [readiness register](IMPLEMENTATION-READINESS.md#review-applicability) contains the inspected evidence and role-specific limitations. The earlier dispositions at `81455fca2d323ccb6cfdff43d850c9302b167ea0` remain part of the [decision history](https://github.com/sheshanshu/syncora/pull/3#issuecomment-8254373697).

| Reference | Role | Recorded outcome and scope |
| --- | --- | --- |
| RA-01 / PO-FDN-01 | Product Owner | **Approved — revision applicability confirmed** for the reviewed set. Original approved SHAs remain unchanged. The live PR #3 head is consistent with the approved scope, subject to separate review of updated register content. |
| RA-02 | Database | **Confirmed applicable with conditions** for disposable fixtures and the public foundation boundary. Alternate ports preserve fixture identity, role checks, migrations and recovery isolation. Tenant schema, ownership keys, D-19 query isolation, production roles and pooling remain deferred. RLS adoption requires a separate decision. |
| RA-03 | Infrastructure | **Confirmed applicable with conditions** for local Compose and the non-production foundation CI. Production hosting, provisioning, representative pooling and performance, deployment and recovery remain deferred. |
| RA-04 | Operations / Business Continuity | **Confirmed applicable unchanged** for the no-deployment and no-service-commitment scope. Formal Operations approval remains outside this slice. Production retention, recovery and restore, external effects, service levels, disaster recovery, monitoring and incident response remain deferred. |

Qualified Architecture sign-off, qualified Security disposition, independent review where triggered, overall formal baseline approval and separate implementation authorization remain pending. C-01 and ownership-key/query-isolation remain open with owners unassigned. The 22 D-01 runtime cases remain Not Run.

### Foundation-only sign-off roles and evidence

Record each accountable reviewer by name, the evidence reference, the disposition and date, and any scope limits. Assign the separate implementation authorizer when recording the baseline outcome.

| Role | Required evidence or decision | Reviewer and disposition |
| --- | --- | --- |
| Product Owner | Confirm the conditionally accepted foundation scope against the named baseline revision, product scope and permission matrix. Confirm the boundary for later protected work. | PO-FDN-01 approved. RA-01 confirms revision applicability within the recorded foundation limits. |
| Architecture | Identify the immutable baseline revision, reviewed documents and exceptions. Confirm workspace and module boundaries, the public web and API shells, and shared synthetic contracts. Map the fixture results to applicable criteria and record deferral conditions. | Formal Architecture sign-off pending. |
| Security | Review proposed CI credentials, public routes, synthetic data, and log and error handling. Record the gates for authentication, tenant context and protected access. | Scoped disposition pending. |
| Database | Review separation of harness migrations and roles from application persistence. Record the ownership, schema and query-isolation gates for later tenant persistence. | RA-02 confirmed applicable with conditions. |
| Infrastructure | Review build and CI configuration, pinned dependencies and runtime, isolation from live services, and the Compose evidence and limits. Identify later hosting and pool evidence. | RA-03 confirmed applicable with conditions. |
| Operations / Business Continuity | Review limits on production deployment and service commitments, and document later retention and recovery obligations. Determine whether formal Operations approval applies to this baseline. | RA-04 confirmed applicable unchanged. Formal Operations approval remains outside this scope. |

| Remaining gate | Evidence or decision required | Status |
| --- | --- | --- |
| Formal architecture baseline | Name accountable reviewers and designate the immutable baseline. Review the [166 passing fixture cases](IMPLEMENTATION-READINESS.md#engineering-evidence) against the applicable criteria and preserve the [historical result](#recorded-validation-evidence). Record dated approvals and dispositions, the baseline outcome, and the owner and gate for each deferred dependency. | Pending |
| Foundation implementation | The named authorizing authority records separate explicit authorization for the agreed foundation-only scope after formal baseline sign-off and before implementation starts. | Pending |
| First protected slice | Approve its exact scope separately. Resolve applicable D-01/D-02/D-03/D-12 ownership and schema decisions, D-04/D-15/D-19 session, API and tenant access contracts, and relevant D-17 cutoffs and evidence. | Pending |

## Implementation authorization

**Status pending.** Record the authorized work and approving authority separately from the Product Owner's scope decision and formal baseline approval. Apply the [implementation readiness rules](IMPLEMENTATION-READINESS.md) to any later protected work.

| Approved work category or explicit restriction | Applicable decisions | Authority and supporting record |
| --- | --- | --- |
| Foundation-only first slice. Implementation authorization pending. | Formal baseline sign-off, followed by separate explicit authorization | PO-FDN-01 and RA-01 record Product Owner scope and revision applicability. Implementation authorization remains pending. |
