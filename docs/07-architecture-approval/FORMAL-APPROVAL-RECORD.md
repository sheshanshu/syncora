# Formal architecture approval record

**Approval preparation.** Formal architecture approval and implementation authorization remain pending. Only explicit, attributable decisions by authorized approvers establish an outcome. See [FB-FDN-01](#foundation-only-baseline-decision-packet).

**Candidate for new signatures.** Review merged `main` at `d3901aea1df54dccc66e7c6e07414bef274832bc`, containing PR #3 merge `5d0e73dfb09783d7ceb23c890f418f04a5c4edb9` and PR #4 merge `d3901aea1df54dccc66e7c6e07414bef274832bc`. [Post-merge CI](https://github.com/sheshanshu/syncora/actions/runs/53281744984) passed at that SHA. Harness evidence stays at `0d612053620dccfc3192326f59c80862a8e5db9f`. The [impact assessment](IMPLEMENTATION-READINESS.md#impact-assessment-through-the-current-draft-revision) records continuity. Older reviewer references below retain their historical meaning.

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

### Foundation reviewer evidence packet

The [current approval snapshot](#current-approval-snapshot) controls new reviewer requests. The revision references and observations below are retained as historical technical evidence.

**Technical assessment date 2027-01-01.** The unsigned human records below target PR #3 `84bdc5ae77e16e1f6ff9dc23a6dc1848b01ade19`, PR #4 `50f97c5d4052253302246650a0d09b7f7052bad0`, and common `main` base `7c4b438e1f317bcc05e1ec2a038e28ebc0473bc3`. The separate tested and Product Owner-approved harness implementation is `0d612053620dccfc3192326f59c80862a8e5db9f`. The three later PR #3 commits change governance documents only, and the last commit preserves the technical basis of the RA-01–RA-04 confirmations at `00050e3aa1c3cac21cbc904804a54d51c12864fe`. Apply the [recorded impact assessment](IMPLEMENTATION-READINESS.md#impact-assessment-through-the-current-draft-revision) if including the later revision in the formal packet. Recheck the live heads before a reviewer attests.

Use [product scope](../01-product/SCOPE-AND-BOUNDARIES.md), [permissions](../01-product/ROLE-PERMISSION-MATRIX.md), the [architecture overview](ARCHITECTURE-OVERVIEW.md), [decision register](../05-decisions/README.md), and [D-01 plan](D01-VALIDATION-TEST-PLAN.md) at the exact PR #3 revision. The [earlier advisory review](https://github.com/sheshanshu/syncora/pull/3#issuecomment-8254797747) is historical input. Both draft PRs have engineering comments and no formal GitHub approvals or outstanding GitHub review requests. The sole direct collaborator listed is the contributor. There are no repository teams or CODEOWNERS nominations, and [CONTRIBUTING.md](../../CONTRIBUTING.md#pull-requests-and-review) sets review expectations without naming approval authorities.

#### RA-05 Architecture reviewer request and decision record

**Human disposition and signature: PENDING.** Reviewer **UNASSIGNED**. Request a qualified application architect or equivalent with relevant public web/API, TypeScript workspace and service-boundary review evidence. Ask them to confirm their relationship to both PRs, role overlap, ability to review these exact SHAs, and actual review date. A self-review, if substantiated and permitted for this scope, must disclose no independence.

| Qualification dimension | Evidence for Sheshanshu Kumar | Relevance and limitation |
| --- | --- | --- |
| Professional experience, education, training and certifications | Unavailable in the reviewed project materials. | No inference from repository ownership or role titles. |
| Project work and technical artifacts | Attributed PR authorship, foundation workspace, ADR and scope records, and disposable validation artifacts. | Relevant to design boundaries. Project authorship does not establish which decisions the candidate personally evaluated or how they weighed trade-offs. |
| Practical review and scope-specific competence | Product Owner decision and prior scoped technical applicability confirmations. | Establish project accountability. Personal Architecture review examples or a documented architecture walkthrough and judgment for this scope are still needed. |
| Role overlap and independence | PR author/contributor and Product Owner, with prior Database, Infrastructure and Operations roles. | Self-review relationship. Independence is none. |

**Eligibility recommendation: evidence insufficient at present.** A candidate may supply verifiable design/review artifacts and explain the workspace, API boundary, evidence limitations and deferral decisions. Formal education or certification is one possible source of evidence. A separate qualified reviewer is an alternative to substantiating self-review.

| Perspective | Evidence and Architecture finding |
| --- | --- |
| Engineering management | Separate branch diffs and public-only scope limit delivery dependencies. Keep the baseline pending while human reviews, accepted gate owners and final authority are missing. |
| Principal engineering | [Workspace configuration](https://github.com/sheshanshu/syncora/blob/50f97c5d4052253302246650a0d09b7f7052bad0/pnpm-workspace.yaml) selects apps and shared packages. The harness has its own lockfile and workspace. Web and API consume the shared package and do not import harness infrastructure. |
| Application architecture | Browser preview, API health and contracts have distinct responsibilities. Shared outputs publish compiled JavaScript and TypeScript declarations without framework runtime dependencies. Neither branch introduces a second application foundation or a persistence path. |
| Backend | The NestJS app wires a single health module, validated environment configuration, safe public errors, and graceful shutdown hooks. Liveness and readiness both report the same dependency-free process contract. Production dependency readiness remains outside scope. |
| Frontend | The App Router renders the status server-side and separates checking, unavailable and ready states. Semantic sections, status text and responsive styles were inspected. Full accessibility and responsive-browser conformance remain unevidenced. |
| Database | Four fixture migrations, scoped fixture roles, explicit ownership and RLS probes belong to the harness. Its own workspace and storage preserve the foundation’s no-persistence boundary. D19-OWN, production schema and RLS adoption remain deferred. |
| Application Security | Public routes and synthetic fixtures are within this scope. Authentication, tenant context, permissions, grants and sensitive data require separate design and review. RA-06 remains a separate decision. |
| DevOps and CI/CD | [Hosted CI](https://github.com/sheshanshu/syncora/actions/runs/53118982256) passed on exact PR #4. Node 24.19.0, pnpm 11.25.0, frozen installation, lint/typecheck, package tests, build and smoke are scoped to the foundation. Harness execution evidence is local. |
| Quality and automation | The 166 fixture cases cover tenant predicates, membership context, scoped policy, RLS/pool reuse, REST concealment and lifecycle/recovery within the harness. The 22 D-01 runtime cases remain Not Run. The additional Windows smoke rerun on exact PR #4 passed all eight cases using the existing build, with verified outage, recovery and port closure. Earlier Linux deadlines remain a reliability observation. |

**Engineering recommendation: DEFER the formal disposition now.** A qualified reviewer could consider **APPROVE WITH CONDITIONS** after personally verifying boundaries and evidence, accepting the foundation exclusions, and recording named owners and release criteria for C-01, D19-OWN and D-01. Keep production database, RLS adoption, hosting, performance and recovery decisions deferred. Verify that public-shell approval imposes no authorization for protected implementation.

**Requested decision response.** Record name, role, verifiable qualification evidence, relationship, independence, review date and personal attestation. Identify the exact revision set above and evidence reviewed, confirm findings and each deferral, and select APPROVE, APPROVE WITH CONDITIONS, DEFER or REJECT with explicit conditions. The human reviewer completes and signs this record after their own review.

#### RA-06 Application Security reviewer request and decision record

**Human disposition and signature: PENDING.** Reviewer **UNASSIGNED**. Request a qualified application-security reviewer or equivalent who can show relevant secure web/API and CI review practice, threat assessment, and isolation or privilege review experience. Require a separate RA-06 decision, conflict disclosure and evidence walkthrough. The [independent-review gates](IMPLEMENTATION-READINESS.md#independent-external-review-gates) apply when triggered.

| Qualification dimension | Evidence for Sheshanshu Kumar | Relevance and limitation |
| --- | --- | --- |
| Professional security experience, education, training and certifications | Unavailable in reviewed evidence. An Advanced Cyber Security course record, syllabus or practical assessment was not supplied in the reviewed materials. | A course title alone would be insufficient. Verify content relevant to app security, CI and isolation if evidence is supplied. |
| Project work and technical artifacts | Attributed fixture and CI work with loopback, role boundaries, sanitized error responses and isolation tests. | Relevant implementation artifacts. Individual security-review reasoning, threat assessment and mitigation verification are still needed. |
| Practical review and scope-specific competence | Attributable scoped Infrastructure and Database applicability decisions. Earlier Architecture/Security reviews are advisory. | Evidence of project involvement. A documented security review or reviewed threat-model walkthrough is needed before assigning RA-06. |
| Role overlap and independence | PR author/contributor and Product Owner, with prior Database, Infrastructure and Operations roles. | Self-review relationship. Independence is none. |

**Eligibility recommendation: evidence insufficient at present.** A candidate may provide a verifiable app-security review artifact or demonstrate a defensible walkthrough of this packet. An independent reviewer is necessary before affected high-risk implementation where the existing policy is triggered, and should be sought for this disposition if contributor competence remains unsubstantiated.

| Public surface on exact PR #4 | Purpose and returned information | Scope and evidence |
| --- | --- | --- |
| Web `GET /` | Public preview and status labels, including HTTP 200 during API unavailability. | App Router server component, server-only base URL, no credentials or backend endpoint in rendered status. Framework static assets and not-found handling are also public. |
| API `GET /api/v1/health/live` | Process liveness with constant status and public service label. | Intended public method. No identifiers, dependency checks, versions or config. Response is no-store. |
| API `GET /api/v1/health/ready` | Dependency-free shell readiness, same constant status and service label. | Intended public method. No data store or external health checks. Public fallback errors are sanitized. |

The route inventory is from [web App Router source](https://github.com/sheshanshu/syncora/tree/50f97c5d4052253302246650a0d09b7f7052bad0/apps/web/src/app) and [NestJS health source](https://github.com/sheshanshu/syncora/tree/50f97c5d4052253302246650a0d09b7f7052bad0/apps/api/src). App source exposes no other domain controllers or protected pages. Framework-generated methods and assets remain subject to framework behavior. The smoke evidence covers health and failure states rather than a comprehensive route or penetration test.

| Asset and failure source | Exposure boundary and existing control | Evidence, residual risk and release gate |
| --- | --- | --- |
| Public response, config and diagnostic data. External callers and configuration mistakes. | Server-side API fetching rejects redirects and embedded credentials, avoids cached responses and uses a 2.5 second timeout. HTML shows status text. NestJS uses Helmet, leaves CORS disabled, emits safe errors and generic startup logs, and defaults to loopback. | [Web fetch](https://github.com/sheshanshu/syncora/blob/50f97c5d4052253302246650a0d09b7f7052bad0/apps/web/src/lib/api-health.ts) and [API setup](https://github.com/sheshanshu/syncora/blob/50f97c5d4052253302246650a0d09b7f7052bad0/apps/api/src/create-app.ts). An operator can bind the API to another valid IP or change the server base URL. Keep those settings trusted and local for this preview. Review controlled targets, transport, logs and exposure before deployment. |
| Build integrity and CI token. Untrusted PR or dependency update. | `pull_request` verification uses read-only contents permission, pinned actions, checkout without persisted credentials, frozen install, no deployment step or secret inputs, and a 20 minute timeout. | [Executed workflow](https://github.com/sheshanshu/syncora/blob/50f97c5d4052253302246650a0d09b7f7052bad0/.github/workflows/ci.yml). Pinning narrows drift. Review enabled dependency build scripts and updates before broader use. This is not a dependency advisory scan. |
| Fixture database and elevated migration access. Incorrect local target, accidental network exposure, or accidental fixture reuse. | Compose host bindings stay on loopback and recovery uses disabled networking. Port overrides keep database/user/instance identity validation, and app/RLS roles remain separate from the migrator. | [Port delta](https://github.com/sheshanshu/syncora/commit/0d612053620dccfc3192326f59c80862a8e5db9f) and [fixture documentation](https://github.com/sheshanshu/syncora/blob/0d612053620dccfc3192326f59c80862a8e5db9f/validation/tenant-isolation-harness/README.md). Static synthetic DB fixture credentials are committed by design, and the optional manual API prints ephemeral synthetic tokens. Keep local isolation, avoid sharing those logs, and never reuse fixture credentials or privileges outside the harness. Interrupted runs require the documented teardown. |
| Tenant ownership and privileged access. Future cross-tenant design assumptions. | Fixture relationship keys support referential integrity, repo filters support application isolation, and RLS checks transaction-local context and pooling in a separate candidate path. | The 166-case evidence is synthetic. Fixture recovery only establishes its exercised outcomes. D-19 requires application proof independently of RLS, grant paths need C-01 resolution, and privileged or sensitive production paths trigger separate independent review. |

**Findings and disposition recommendation.** No P0 or P1 finding was identified within the reviewed public/fixture scope. P2 residuals are local exposure if operator-controlled configuration is broadened, synthetic credential and log confinement, supply-chain verification limits, and earlier smoke timing variation. Preserve safe local defaults and keep production exposure outside this decision. The P1 design risks C-01 and D19-OWN remain open for the affected capabilities. Recommend **DEFER** the formal RA-06 disposition now. A qualified human may consider **APPROVE WITH CONDITIONS** for the public and disposable scope after reviewing intended disclosures, logging and workflow controls, fixture credentials and privileges, the evidence limits and explicitly owned deferral gates.

**Requested decision response.** Record name, role, relevant qualification evidence, relationship, independence, date, exact revision set above, controls personally verified, finding severity and residual risks, and APPROVE, APPROVE WITH CONDITIONS, DEFER or REJECT. List every condition, attestation and applicable independent-review gate separately from RA-05.

**Suggested review order.** First verify identity, role competence, overlap and availability separately for each reviewer. Provide this exact-revision packet and ask each to walk through their own criteria and record a dated decision. Then have the baseline authority review the two decisions and accepted gate-owner assignments together. No invitation or reviewer request has been sent.

### Foundation-only baseline decision packet

**Baseline ID FB-FDN-01. Formal outcome PENDING. Final approval unsigned.** On 2027-01-01 Sheshanshu Kumar explicitly accepted responsibility for the foundation-only baseline approval decision and directed that his approval intent be recorded within the scope and limitations below. The source is his direct instruction dated 2027-01-01. Finalization remains subject to the required human dispositions and accepted gate ownership.

#### Current approval snapshot

| Review input | Verified identity and evidence |
| --- | --- |
| Merged foundation candidate | [Syncora main](https://github.com/sheshanshu/syncora/commit/d3901aea1df54dccc66e7c6e07414bef274832bc) at `d3901aea1df54dccc66e7c6e07414bef274832bc`. PR #3 merged at `5d0e73dfb09783d7ceb23c890f418f04a5c4edb9`. PR #4 merged at the current main SHA. |
| Executable evidence | Public application sources, workspace, lockfile and CI match PR #4 head `50f97c5d4052253302246650a0d09b7f7052bad0`. Harness sources match tested `0d612053620dccfc3192326f59c80862a8e5db9f`. [Exact-main CI, local Windows verification and evidence limits](DEVELOPMENT-START-HANDOFF.md#current-candidate-and-evidence) |
| Review snapshot | [Draft PR #5](https://github.com/sheshanshu/syncora/pull/5) targets main and contains governance documentation only. Each reviewer records the exact published commit they personally reviewed, alongside the merged main and source revisions. Reassess later changes before carrying a disposition forward. |

The existing Product Owner and RA-01 through RA-04 records retain their original dispositions, scope and evidence revisions. This packet records no new approval or owner acceptance.

#### Requests for qualified human reviewers

Repository collaborator, contributor and prior review records yielded no eligible candidate for either open disposition. The Product Owner's personal qualification evidence for either self-review remains unsubstantiated. No reviewer was assigned or contacted. Send these requests separately after verifying a candidate’s relevant work and availability.

| Request | Evidence and decision to return |
| --- | --- |
| **RA-05 · Architecture.** Please provide an attributable example of reviewing or designing TypeScript web/API service boundaries and dependency direction, then personally review the foundation snapshot. | Verify workspace and shared contracts, App Router/NestJS and health boundaries, CI/recovery evidence, and harness isolation. Confirm exclusions and accepted deferrals with owners and release criteria. [Architecture evidence and disposition](#ra-05-architecture-reviewer-request-and-decision-record) |
| **RA-06 · Application Security.** Please provide attributable secure web/API and CI review work with threat assessment and privilege or isolation review, then personally review the foundation snapshot. | Verify public routes and disclosure, configuration, redirects and safe errors, CI permissions/dependencies, fixture roles, teardown and residual risks. Confirm applicable independent gates. Record the AppSec disposition separately. [Application Security evidence and disposition](#ra-06-application-security-reviewer-request-and-decision-record) |
| **ER-02 · Independent protected authentication and authorization review.** Please show relevant independent identity, web session and authorization review work and disclose relationships to the design and implementation. | Review the provider and identity binding, session/CSRF and revocation contracts, membership and context propagation, concealment, audit, threat model and acceptance evidence. Record the reviewed protected design revision, findings, required changes and disposition before protected implementation. [Independent gates](IMPLEMENTATION-READINESS.md#independent-external-review-gates) · [Protected security and acceptance evidence](DEVELOPMENT-START-HANDOFF.md#security-assessment-and-acceptance-evidence) |

For RA-05 and RA-06 return name, role, relevant evidence, relationship, overlap and independence, reviewed revisions, actual date, verification performed, conditions, and one personally signed disposition from APPROVE, APPROVE WITH CONDITIONS, DEFER or REJECT. An eligible self-review discloses the overlap and absence of independence. The [system-wide cybersecurity architecture assessment](DEVELOPMENT-START-HANDOFF.md#principal-cybersecurity-architecture-assessment) remains separate from the Application Security disposition.

#### Authority acceptance and foundation-only approval intent

| Field | Record |
| --- | --- |
| Decision authority and relationship | **Sheshanshu Kumar** accepted the foundation-only baseline decision role. He authored and contributed to both PRs, is the Product Owner, and recorded the prior scoped Database, Infrastructure and Operations confirmations. Independence is none. |
| Intended decision | Approve only the foundation scope below when the mandatory prerequisites are satisfied. Authority acceptance and approval intent are recorded. Formal effect, approval date and final attestation remain pending. |
| Historical candidate revision set | PR #3 `dc0eae62da4bc17c8c81b9467999a44b09acc828`, PR #4 `50f97c5d4052253302246650a0d09b7f7052bad0`, and common `main` base `7c4b438e1f317bcc05e1ec2a038e28ebc0473bc3`. The reviewer packet at `84bdc5ae77e16e1f6ff9dc23a6dc1848b01ade19` remains historical evidence. The subsequent commit changes only this record and the readiness register. Confirm the exact revision set before signing. |
| Prior dispositions and evidence | PO-FDN-01 retains its original approved SHAs. RA-01–RA-04 at `00050e3aa1c3cac21cbc904804a54d51c12864fe` retain their documented scope. The 166-case local Compose evidence belongs to tested harness `0d612053620dccfc3192326f59c80862a8e5db9f`. [Foundation CI](https://github.com/sheshanshu/syncora/actions/runs/53118982256) passed on the exact PR #4 SHA. The recorded Windows smoke run covered the built preview’s outage and recovery. [Revision impact and limitations](IMPLEMENTATION-READINESS.md#impact-assessment-through-the-current-draft-revision) |
| Known limitations and residual risks | The harness verifies synthetic fixtures in an isolated environment. Public-shell evidence covers local health and failure states, and historical smoke deadline variation remains a reliability observation. Keep local exposure and fixture credentials confined. Production access, data, supply-chain assurance, hosting and recovery retain separate gates. |
| Unmet prerequisites | RA-05 and RA-06 require separate qualified, personally attested decisions. C-01, D19-OWN and D-01 need named, consenting accountable and technical owners and accepted release conditions before a deferral can support conditional baseline approval. See the [deferred-gate register](IMPLEMENTATION-READINESS.md#deferred-gate-ownership-and-release). |

#### Outstanding decisions before formal approval

On 2027-01-02, Sheshanshu Kumar accepted [Product Owner coordination for C-01, D19-OWN and D-01](IMPLEMENTATION-READINESS.md#deferred-gate-ownership-and-release). Architecture accountable and technical owners remain unassigned. All three release gates remain in effect.

The [development handoff](DEVELOPMENT-START-HANDOFF.md#current-candidate-and-evidence) verifies both merges, exact-main CI and evidence boundaries. The final baseline authority should record the exact merged candidate, accepted deferred-gate owners and separately signed RA-05 and RA-06 decisions following their personal reviews. Use the separate [Milestone 1 authorization proposal](DEVELOPMENT-START-HANDOFF.md#milestone-1-implementation-authorization-proposal) when foundation and protected-scope conditions are satisfied.

| Authority | Evidence and outstanding confirmation |
| --- | --- |
| Product Owner | Sheshanshu Kumar holds scope authority under PO-FDN-01. The approved SHAs and recorded applicability constraints remain in effect. |
| Architecture | [RA-05](#ra-05-architecture-reviewer-request-and-decision-record) remains unsigned and unassigned. Provide verifiable personal design or review evidence covering the workspace, API boundary and deferral trade-offs for scoped self-review, or nominate a qualified human reviewer. |
| Security | [RA-06](#ra-06-application-security-reviewer-request-and-decision-record) remains unsigned and unassigned. Provide verifiable personal application-security review or threat-assessment evidence covering the exposed routes, CI and fixture privilege boundaries, or nominate a qualified human reviewer. |
| Formal baseline authority | **Sheshanshu Kumar — responsibility accepted.** Personally record the final outcome, actual date, exact SHAs and conditions after the technical decisions and accepted owner assignments are complete. |
| Separate implementation authorizer | **Unassigned.** Record a separate dated decision after formal baseline approval. Current status **PENDING**. |

The intended scope is pnpm tooling and CI, the public non-sensitive Next.js and NestJS shells, framework-independent TypeScript contracts, disposable synthetic validation and developer documentation. Excluded are authentication, account persistence, sessions, protected routes, organization selection and membership persistence, tenant context and persistence, production authorization, cross-organization grants, privileged databases, production cryptographic key management, sensitive institutional data, business modules, AI, production integrations, deployment, recovery, and any other capability whose required review or evidence is incomplete.

After the applicable independent reviews, qualified decisions and accepted owners and conditions are recorded, the baseline authority may enter the actual outcome. Any new revision needs impact review. For a first protected slice, obtain separate Product Owner scope approval, D-03/D-04/D-15/D-19 decisions and schema/query proof, a threat model, synthetic acceptance cases, an ER-02 independent review and explicit authorization before implementation.

| Remaining gate | Evidence or decision required | Status |
| --- | --- | --- |
| Formal architecture baseline | Name accountable reviewers and designate the immutable baseline. Review the [166 passing fixture cases](IMPLEMENTATION-READINESS.md#engineering-evidence) against the applicable criteria and preserve the [historical result](#recorded-validation-evidence). Record dated approvals and dispositions, the baseline outcome, and the owner and gate for each deferred dependency. | Pending |
| Foundation implementation | The named authorizing authority records separate explicit authorization for the agreed foundation-only scope after formal baseline sign-off and before implementation starts. | Pending |
| First protected slice | Approve its exact scope separately. Resolve applicable D-01/D-02/D-03/D-12 ownership and schema decisions, D-04/D-15/D-19 session, API and tenant access contracts, and relevant D-17 cutoffs and evidence. | Pending |

#### FB-FDN-01 final response for the baseline authority

Once the recorded prerequisites are satisfied, Sheshanshu Kumar personally records the following fields. The response is unsigned and pending.

> I record [outcome] for FB-FDN-01 on [date], for merged main [SHA] and governance snapshot [SHA]. I reviewed RA-05 [signed record], RA-06 [signed record], scoped RA-01 through RA-04 [evidence], and deferred-gate owners and release conditions [acceptance records]. This decision applies solely to the recorded foundation scope and exclusions. Conditions and evidence limits are [list]. Any revision change requires impact assessment. Implementation authorization remains a separate decision.

## Implementation authorization

**Status pending.** Record the authorized work and approving authority separately from the Product Owner's scope decision and formal baseline approval. Apply the [implementation readiness rules](IMPLEMENTATION-READINESS.md) to any later protected work.

| Approved work category or explicit restriction | Applicable decisions | Authority and supporting record |
| --- | --- | --- |
| Foundation-only first slice. Implementation authorization pending. | Formal baseline sign-off, followed by separate explicit authorization | PO-FDN-01 and RA-01 record Product Owner scope and revision applicability. Implementation authorization remains pending. |
