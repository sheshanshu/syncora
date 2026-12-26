# P1 decision resolution plan

**Approval preparation only.** The [canonical register](../05-decisions/README.md#open-decision-register) and existing ADRs own status. The P0 Product Owner selections remain recorded directions pending formal architecture approval: D-01 independent tenants with parent-child association, D-02 shared PostgreSQL database and schema, D-03 global identity with multiple enabled memberships, and D-12 typed hierarchy with one structural parent per non-root unit. The supplied P1 Product Owner directions are linked below. The worksheet owns those responses; reviewer approvals and evidence remain outstanding.

## Status and routing

Distinguish **Product Owner direction recorded** (selected P0 and supplied P1 business direction) from a **workshop recommendation**. A question may await a **Product Owner decision**, **Architecture Reviewer approval**, **Security Reviewer approval**, **Infrastructure Reviewer approval**, **Technical Validation / Proof of Concept**, or **Operations / Business Continuity confirmation**. These labels route work and do not change canonical status. **Formally Approved**, **Deferred** and **Rejected** require a documented authorized outcome; none is recorded here. Canonical D-05 is **Proof of Concept Required**; the other nine P1 decisions remain **Pending Approval**.

The lead below organizes the response and evidence. It is not a new decision owner or delegated approval authority. Product and reviewers co-sign affected decisions according to the [register](../05-decisions/README.md#decision-crosswalk). The [worksheet](P1-DECISION-RESPONSE-WORKSHEET.md) captures Product input; the [criteria](P1-VALIDATION-ACCEPTANCE-CRITERIA.md) and [checklist](P1-APPROVAL-READINESS-CHECKLIST.md) govern evidence and review.

| Lead | Original questions |
| --- | --- |
| Product Owner | [Q1](#q1), [Q2](#q2), [Q3](#q3) |
| Architecture Reviewer | [Q4](#q4), [Q5](#q5), [Q6](#q6), [Q12](#q12) |
| Security Reviewer | [Q7](#q7), [Q8](#q8), [Q9](#q9), [Q10](#q10) |
| Infrastructure Reviewer | [Q11](#q11) |
| Technical Validation / Proof of Concept | [Q13](#q13), [Q14](#q14) |
| Operations / Business Continuity | [Q15](#q15), [Q16](#q16), [Q17](#q17) |

## Question resolution records

Original wording and comparisons are retained from the [P1 questions](P1-OPEN-QUESTIONS.md). The new Product Owner inputs precede the historical comparisons. Reviewer routing and unresolved items still apply.

### Q1

**Product Owner input:** MVP aggregate reporting without individual records; purpose-bound read-only compliance grants for explicitly authorized records. [Worksheet](P1-DECISION-RESPONSE-WORKSHEET.md#q1--parent-university-examination-and-reporting-access). **Still open:** Requester and approver, grant lifetime, renewal and revocation, exact record scope, aggregate disclosure controls, and approval/audit workflow. **Review:** Architecture and Security, with Product input on eligible actors. **Evidence to review:** V-03/V-05 authorized compliance read and aggregate examples, denial of raw drill-down, writes and ungranted or revoked access.

**Original question (D-07):** Which parent-university exam or reporting actions need college-owned data at launch, and who can approve or decline them?

- **Lead and required input** — Product Owner. Architecture and Security for the grant contract.
- **Why it matters** — D-01 separates college ownership from affiliation.
- **Options and consequences** — Aggregate-only reduces exposure but limits named verification; scoped record reads meet specified exam needs but add consent/revocation and audit; writes/exports increase ownership and reconciliation risk.
- **Workshop recommendation** — Confirm launch exam actions, then evaluate the narrowest grant. Keep unsupported actions unavailable.
- **Dependencies** — D-01 ownership, D-03 actor, D-17 lifecycle; D-15 route and D-19 enforcement consume the result.
- **Evidence** — Named parent/college workflow and permitted actor/resource/action examples; V-03/V-05 evidence before enabling.
- **Blocking stage** — Affected grant schema, implementation and integration only.
- **Current resolution** — Product direction recorded; technical review and formal approval pending.

### Q2

**Product Owner input:** Concurrent, separately scoped effective-dated titles and duties with optional end dates, history and audit. No automatic permissions. [Worksheet](P1-DECISION-RESPONSE-WORKSHEET.md#q2--concurrent-titles-duties-and-temporary-appointments). **Still open:** Exact scope and assignment workflow, authorized operators, overlapping/effective-date behavior, validation and UI. **Review:** Architecture and Security. **Evidence to review:** V-03 concurrent assignments, dates/history, independent scope and no access change from title/duty edits alone.

**Original question (D-11):** Can concurrent titles and duties be active, in which units, and who can assign, end or extend a temporary appointment?

- **Lead and required input** — Product Owner. Architecture for D-12 unit and effective history design.
- **Why it matters** — Professor, HOD and coordinator records must stay separate from authority.
- **Options and consequences** — One title plus independent duties is simpler but can hide legitimate histories; concurrent assignments fit institution variety but require multiplicity, overlap and UI rules.
- **Workshop recommendation** — Support separate effective-dated records conceptually; choose launch combinations explicitly. No title-based access.
- **Dependencies** — D-03 memberships, D-12 unit relationships, D-13 staff and authority.
- **Evidence** — Anonymized title/duty cases and appointment/expiry rules; V-03 confirms title edits do not grant access.
- **Blocking stage** — Affected assignment schema and implementation.
- **Current resolution** — Product direction recorded; technical review and formal approval pending.

### Q3

**Product Owner input:** Existing explicitly configured unit authority with Institution Admin escalation; no self-approval or default Leave Approver role. [Worksheet](P1-DECISION-RESPONSE-WORKSHEET.md#q3--employee-leave-and-delegation-of-approvals). **Still open:** Eligible Staff/Management representation, named approvers and fallback/escalation policy, eligible cases and other unresolved leave rules. **Review:** Architecture and Security, with Product input for unsettled eligibility and workflow. **Evidence to review:** V-03 authorized departmental/fallback actions, scope denial, student exclusion, no self-approval, and no title-based authority.

**Original question (D-13):** Who is eligible for employee leave, who may review/reject/approve, and who acts when the authorized approver is unavailable?

- **Lead and required input** — Product Owner. Architecture and Security for separation of duties.
- **Why it matters** — The matrix preserves Faculty and Institution Admin boundaries; Staff/Management representation and approval rules remain open.
- **Options and consequences** — Scoped actions under existing roles limit new access but need clear approved actors; a separately approved specialized role can fit a recurring duty but expands activation, lifecycle and audit review.
- **Workshop recommendation** — Evaluate existing-role scoped authority first. Preserve Faculty self-service, Institution Admin scope, student exclusion and no self-approval.
- **Dependencies** — D-03 active membership, D-11 assignments, D-07 only for an independently approved cross-organization path.
- **Evidence** — Actor/action approval table, fallback and conflict cases; V-03.
- **Blocking stage** — Affected employee action implementation and workflow integration; schema only if the approved model needs it.
- **Current resolution** — Product direction recorded; technical review and formal approval pending.

### Q4

**Product Owner input:** Hybrid onboarding and verified recovery inform the design. No provider, credential or forwarding approach selected. [Worksheet](P1-DECISION-RESPONSE-WORKSHEET.md#q7--invitations-verification-and-recovery-policy). **Still open:** Proof thresholds, identifier uniqueness/linking and duplicate handling, approvers, recovery and provider mechanisms. **Review:** Security and Architecture. **Evidence to review:** V-02 verified authorized invites, evidence against institutional records, exception review, and denial of unverified recovery or linking.

**Original question (D-04):** Which component manages identity verification, recovery, session lifecycle and browser/SSR credential forwarding?

- **Lead and required input** — Architecture Reviewer. Security for credential controls; Product for onboarding/recovery policy in Q7.
- **Why it matters** — Multiple enabled memberships need explicit context binding even with a valid global identity.
- **Options and consequences** — Opaque app-managed sessions favor central invalidation but need state, CSRF and availability controls; token-based sessions can serve more clients but need renewal, scoped revalidation and revocation; managed identity reduces credential operations but adds vendor linking and migration risks.
- **Workshop recommendation** — Evaluate same-origin opaque sessions first. Provider and transport are separate choices; no provider is selected here.
- **Dependencies** — D-03 identity/membership, Q7 linking, D-06 candidate topology, D-15 forwarding and D-19 context.
- **Evidence** — Candidate trust-boundary diagram, verification/lifecycle contract and V-02 results.
- **Blocking stage** — Affected session structures, protected implementation and browser/SSR integration.
- **Current resolution** — Pending Architecture Reviewer approval.

### Q5

**Product Owner input:** Controlled switching and independent explicitly selected contexts, including separate browser tabs where needed. [Worksheet](P1-DECISION-RESPONSE-WORKSHEET.md#q5q6q10--working-across-institutions-and-safe-recovery-feedback). **Still open:** Binding and forwarding mechanisms, browser/device concurrency contract, stale response handling, credential/session and in-flight request semantics. **Review:** Architecture and Security. **Evidence to review:** V-02 concurrently bound tabs, independent switches, suspended membership and unaffected other memberships; V-05 forwarding.

**Original question (D-04, D-15):** May two tabs/devices retain independent tenant bindings, and how do operations already dispatched behave on a switch?

- **Lead and required input** — Architecture Reviewer. Product confirms concurrent working behavior; Security reviews switching and lifecycle.
- **Why it matters** — A global mutable organization selector can silently retarget a request.
- **Options and consequences** — Independent validated bindings support parallel work but require state separation; one shared active context simplifies presentation but must reject stale requests and can interrupt multi-tab work. Both preserve multiple enabled memberships.
- **Workshop recommendation** — Evaluate stable operation-specific bindings first. Define stale-response and in-flight write handling before approving a shared-context alternative.
- **Dependencies** — D-03 selected C, D-04, D-15, D-17, D-19; Q14 cutoff rules.
- **Evidence** — Multi-tab/device UX cases and V-02 synthetic race and isolated suspension evidence.
- **Blocking stage** — Protected implementation and frontend integration for switching.
- **Current resolution** — Pending Architecture Reviewer approval.

### Q6

**Product Owner input:** Product visibility semantics constrain error behavior only. Route classes, versions, payloads, paging and idempotency remain open. [Worksheet](P1-DECISION-RESPONSE-WORKSHEET.md#q5q6q10--working-across-institutions-and-safe-recovery-feedback). **Still open:** Exact visibility boundaries, stale-binding/expired-grant responses, disclosure-safe API and audit enforcement. **Review:** Architecture and Security. **Evidence to review:** V-05 matched absent/foreign/out-of-scope 404 responses, in-boundary forbidden 403, and authorized success.

**Original question (D-15):** Which route classes, version, success/error envelopes, paging/sort/filter and idempotency conventions are shared?

- **Lead and required input** — Architecture Reviewer. Security for disclosure and Product for client workflow trade-offs.
- **Why it matters** — NestJS, Next.js, SSR and jobs must agree without leaking content.
- **Options and consequences** — Versioned API adds compatibility overhead but gives managed change boundaries; unversioned lowers initial formality but needs an explicit migration plan. Typed responses are concise; envelopes centralize metadata. Cursor paging stabilizes ordered sets; offset suits bounded numbered views but shifts under updates.
- **Workshop recommendation** — Evaluate /api/v1 and typed resource/error responses, authorize before query, and choose paging by workload. Write a reviewed route/context and idempotency contract.
- **Dependencies** — D-03, D-04, D-07 for grant routes, D-14 support, D-19 query enforcement and Q10 errors.
- **Evidence** — Illustrative OpenAPI contract, client/SSR flow, idempotency scope and V-02/V-05 outcomes.
- **Blocking stage** — Protected route implementation and shared API integration.
- **Current resolution** — Pending Architecture Reviewer approval.

### Q7

**Product Owner input:** Institution-configured invitations and identifier verification, exceptional manual review, and verified recovery. [Worksheet](P1-DECISION-RESPONSE-WORKSHEET.md#q7--invitations-verification-and-recovery-policy). **Still open:** Proof thresholds, identifier uniqueness/linking and duplicate handling, approvers, recovery and provider mechanisms. **Review:** Security and Architecture. **Evidence to review:** V-02 verified authorized invites, evidence against institutional records, exception review, and denial of unverified recovery or linking.

**Original question (D-04, D-17):** What identity proof supports invitation linking, duplicate resolution, email/phone changes, password recovery if applicable, and global versus membership revocation?

- **Lead and required input** — Security Reviewer. Product confirms onboarding/recovery policy; Architecture owns session/provider mechanism.
- **Why it matters** — Shared or recycled contact values can be ambiguous, and removal from one institution must not revoke unrelated access.
- **Options and consequences** — Verified linking with a governed exception path supports self-service but needs strong proof and safe failure; manual review of ambiguity lowers automatic linkage risk but adds delay and staff work. Contact equality alone cannot establish identity or membership.
- **Workshop recommendation** — Evaluate verified linking and manual escalation for ambiguity; distinguish identity-, device- and membership-scoped revocation.
- **Dependencies** — D-03 logical identity, D-04 provider/session, D-17 lifecycle, Q4/Q14.
- **Evidence** — Provider and support flow for verified identifiers and duplicate handling; V-02 positive and negative evidence, including unrelated memberships.
- **Blocking stage** — Affected identity/session design and production recovery flow.
- **Current resolution** — Pending Security Reviewer approval.

### Q8

**Product Owner input:** Scoped start/expiry temporary delegation, revocable and audited, with no further delegation by default. Permanent reassignment ends the old assignment and preserves history. [Worksheet](P1-DECISION-RESPONSE-WORKSHEET.md#q8--delegation-substitution-and-further-delegation). **Still open:** Eligible grantors/actions, conflict and expiry handling, source-authority loss and any proposed re-delegation exception. **Review:** Security and Architecture. **Evidence to review:** V-03 deny scope/time excess, default re-delegation and expired/revoked authority; verify historical assignment closure and audit.

**Original question (D-07, D-11, D-13):** Which authorities can be delegated, for how long, by whom, and can a delegate delegate further?

- **Lead and required input** — Security Reviewer. Product defines who may delegate; Architecture implements approved policy.
- **Why it matters** — Position, hierarchy or affiliation cannot grant standing access.
- **Options and consequences** — Explicit scoped delegation with no further delegation is easier to audit but may slow appointments; approved bounded re-delegation offers flexibility but requires lineage, revocation and lineage-cycle checks. Implicit authority is outside scope.
- **Workshop recommendation** — Prefer explicit bounded grants and withhold re-delegation unless approved; prevent self-approval and review loss of grantor authority.
- **Dependencies** — D-07, D-11, D-13, D-12 hierarchy and D-17 revocation.
- **Evidence** — Grant/role/action matrix with effective dates, scope and approver lineage; V-03.
- **Blocking stage** — Implementation of delegated/protected operations, not unrelated scaffolding.
- **Current resolution** — Pending Security Reviewer approval.

### Q9

**Product Owner input:** Zero standing institutional-data access; exceptional scoped, time-bound access requires authorized institutional approval and per-access audit. [Worksheet](P1-DECISION-RESPONSE-WORKSHEET.md#q9--platform-support-emergencies-and-aggregate-visibility). **Still open:** Exact approver identity and workflow, case scope, expiry, audit visibility and aggregate disclosure rules; whether a separate emergency procedure is needed. **Review:** Security and Architecture. **Evidence to review:** V-05 metadata-only default, named case with institutional approval, expiry/revoke and denial without approval. Audit every granted use.

**Original question (D-14):** Who approves emergency or routine support, when is institutional consent needed, what raw content is eligible, and what aggregate disclosure is safe?

- **Lead and required input** — Security Reviewer. Product owns support need, consent and disclosure policy; Architecture owns case enforcement.
- **Why it matters** — Support and reporting can expose institutional content.
- **Options and consequences** — Metadata-only support limits exposure but some investigations need a reviewed institutional contribution. Case-specific, expiring access can help under approval but adds withdrawal/audit risk. Broader aggregate detail can create inference risk.
- **Workshop recommendation** — Keep metadata first and evaluate named support actions only if needed. Review aggregates independently; no standing raw access.
- **Dependencies** — D-01, D-14, D-17; D-07 institutional grants remain separate; Q17 audit.
- **Evidence** — Example case and disclosure risks, approver/consent policy and V-05 expiry, revocation and concealment evidence.
- **Blocking stage** — Support and affected reporting integration/production only.
- **Current resolution** — Pending Security Reviewer approval.

### Q10

**Product Owner input:** 404 outside tenant or authorized scope; 403 for forbidden actions inside the visible boundary. Authorized grant routes remain separate. [Worksheet](P1-DECISION-RESPONSE-WORKSHEET.md#q5q6q10--working-across-institutions-and-safe-recovery-feedback). **Still open:** Exact visibility boundaries, stale-binding/expired-grant responses, disclosure-safe API and audit enforcement. **Review:** Architecture and Security. **Evidence to review:** V-05 matched absent/foreign/out-of-scope 404 responses, in-boundary forbidden 403, and authorized success.

**Original question (D-15, D-14):** What responses and audit are required when a binding is stale, a grant expires, or a foreign resource must be concealed?

- **Lead and required input** — Security Reviewer. Architecture owns API contract; Product confirms client recovery expectations.
- **Why it matters** — Authentication failure, safe authenticated denial and concealed absence require different contracts.
- **Options and consequences** — Uniform 404 protects concealed resources at the cost of less troubleshooting detail; safe 403 clarifies an authenticated denial when disclosure is allowed; 401 identifies invalid authentication. Rich internal audit improves diagnosis and needs access controls.
- **Workshop recommendation** — Use draft distinctions with reviewed status and recovery mapping, including stale membership context, expired grants, lists and bulk requests.
- **Dependencies** — D-15 routes, D-04 credentials, D-14 support, D-07 grants and D-19 enforcement.
- **Evidence** — Golden contract cases and protected audit examples; V-05 paired responses.
- **Blocking stage** — Protected API implementation and client/security integration.
- **Current resolution** — Pending Security Reviewer approval.

### Q11

**Product Owner input:** Managed MVP, measured HA, then production-scale DR. No vendor, pool, topology or recovery target selected. [Worksheet](P1-DECISION-RESPONSE-WORKSHEET.md#q11q15--hosting-obligations-retention-and-recovery-objectives). **Still open:** Provider, role/pool/network topology, measurable triggers and sizing for HA, backup evidence, DR and recovery objectives. **Review:** Infrastructure and Operations, with Architecture and Security. **Evidence to review:** V-04/V-06 candidate role/pool, backup and recovery evidence; review measured demand before advancing phases.

**Original question (D-06, D-05):** Which managed/self-managed host, pool mode, runtime/migration roles and recovery obligations are acceptable?

- **Lead and required input** — Infrastructure Reviewer. Architecture/Security review runtime privileges; Operations owns recovery objectives.
- **Why it matters** — Shared-schema behavior and restore depend on deployment evidence.
- **Options and consequences** — Managed PostgreSQL can reduce upkeep but pool, role, network and restore capabilities need evidence; self-managed gives greater control but adds maintenance, backup and staffing burdens.
- **Workshop recommendation** — Compare managed first and self-managed with equivalent objectives. No host or pool choice is approved; Supabase and Supabase Auth remain separate.
- **Dependencies** — D-02 shared schema, D-05 proof, D-19 transactions, D-17/Q15 recovery.
- **Evidence** — Versioned topology/role matrices, connection behavior and candidate recovery evidence V-04/V-06.
- **Blocking stage** — Environment integration/production; affects role- or pool-dependent database design.
- **Current resolution** — Pending Infrastructure Reviewer approval.

### Q12

**Product Owner input:** Multiple contexts and cutoff rules are binding design inputs; no Prisma mechanism selected. [Worksheet](P1-DECISION-RESPONSE-WORKSHEET.md#q5q6q10--working-across-institutions-and-safe-recovery-feedback). **Still open:** Binding and forwarding mechanisms, browser/device concurrency contract, stale response handling, credential/session and in-flight request semantics. **Review:** Architecture and Security. **Evidence to review:** V-02 concurrently bound tabs, independent switches, suspended membership and unaffected other memberships; V-05 forwarding.

**Original question (D-19):** Which repository/extension pattern, Prisma transaction and raw data exception controls provide coverage?

- **Lead and required input** — Architecture Reviewer. Technical Validation produces V-01; Security reviews exceptions.
- **Why it matters** — Nested reads, jobs and platform handlers must not escape a scoped data-access boundary.
- **Options and consequences** — Scoped wrappers make enforcement visible but require broad query coverage; extensions centralize common work but transaction/nested/raw coverage needs proof; hybrid can combine these at the cost of extra boundary complexity.
- **Workshop recommendation** — Choose one enforceable repository boundary after V-01; use explicit worker context and reviewed least-privilege exceptions.
- **Dependencies** — D-02, D-04, D-17; D-05 if evaluating RLS and D-08 if using jobs/shared cache.
- **Evidence** — Query inventory and scoped transaction/exception traces from V-01, V-04 and V-05.
- **Blocking stage** — Tenant integrity conventions where affected, protected implementation and job/API integration.
- **Current resolution** — Pending Architecture Reviewer approval.

### Q13

**Product Owner input:** No Product Owner RLS adoption or deferral decision. Proof remains required before adoption. [Canonical D-05](../05-decisions/README.md#d-05). Review and evidence remain as described below.

**Original question (D-05):** What proof and reviewer acceptance determine RLS adoption or explicit deferral?

- **Lead and required input** — Technical Validation / Proof of Concept. Architecture and Security decide adoption; Infrastructure reviews host/pool evidence.
- **Why it matters** — Policy and pool compatibility cannot be inferred from choosing a shared schema.
- **Options and consequences** — Prove and adopt adds database row defense and maintenance complexity; explicit deferral leaves shared-schema residual risk to application controls; reject for launch only with documented rationale and review.
- **Workshop recommendation** — Require V-01 without RLS and candidate V-04 before adoption. An approved deferral preserves D-19 and its proof gate.
- **Dependencies** — D-02, D-06/Q11 and D-19/Q12.
- **Evidence** — Runtime/migration-role matrix, pool/rollback/join/worker outcomes, overhead and risk review against agreed thresholds.
- **Blocking stage** — RLS-dependent schema/roles and production adoption only; baseline repository scoping remains mandatory.
- **Current resolution** — Proof of Concept Required.

### Q14

**Product Owner input:** Immediate cutoff of unauthorized new work; invalidate affected authority. No timing guarantee or in-flight behavior selected. [Worksheet](P1-DECISION-RESPONSE-WORKSHEET.md#q14q16--what-happens-when-access-ends-or-an-institution-is-reactivated). **Still open:** Exact behavior of in-flight transactions, queues, background processing, retry, files and outstanding-workflow ownership; revocation propagation and invalidation evidence. No numerical timing guarantee was approved. **Review:** Architecture, Security and Operations. **Evidence to review:** V-02/V-03/V-06 scoped cutoff across devices and jobs; audited reassignment, preserved history, explicit reactivation controls.

**Original question (D-04, D-15, D-17, D-19):** What revocation/invalidation latency and in-flight behavior are acceptable across caches, jobs, API requests and database operations?

- **Lead and required input** — Technical Validation / Proof of Concept. Security sets tolerances; Architecture/Operations approve semantics; Product confirms disruption trade-offs.
- **Why it matters** — Revocation cannot be measured if work already started and new work use unspecified boundaries.
- **Options and consequences** — Revalidate at protected entry and sensitive commit where needed; bounded invalidation can reduce synchronous cost but adds a measured stale-state window if not paired with authoritative checks. Already committed effects need reconciliation.
- **Workshop recommendation** — Fail closed on new unauthorized work. Explicitly choose late commit, in-flight, job and download semantics; measure propagation independently of enforcement.
- **Dependencies** — D-04, D-15, D-17, D-19 and D-07/D-14 for exceptional access.
- **Evidence** — Approved boundary/latency criteria, timed V-02/V-05/V-06 traces and reconciliation evidence.
- **Blocking stage** — Affected protected implementation, session/API/worker/cache integration and production.
- **Current resolution** — Evidence required; pending Security and Architecture reviewer input.

### Q15

**Product Owner input:** Pre-termination export window, read-only archive, then approved cryptographic purge after expiry and legal hold clearance. [Worksheet](P1-DECISION-RESPONSE-WORKSHEET.md#q11q15--hosting-obligations-retention-and-recovery-objectives). **Still open:** Exact export window, format and process, retention and legal-hold handling, key management and erasure verification, backup expiry and restore restrictions and targets. The new termination export direction needs reconciliation with the earlier deferred tenant export/restore wording; general tenant restore remains deferred. **Review:** Operations, Infrastructure, Security and Architecture; legal/contractual obligations to be verified by appropriate owners. **Evidence to review:** V-06 authorized export/integrity and audit, read-only archive, active-hold negative cases, approved key/backup erasure verification and restore restrictions.

**Original question (D-17, D-06):** What retention, permitted recovery scope, recovery-time/data-loss targets and restoration approval apply?

- **Lead and required input** — Operations / Business Continuity. Product confirms service obligations; Infrastructure validates backup/restore capabilities.
- **Why it matters** — Whole-database restore and tenant-specific restore have different effects in a shared schema.
- **Options and consequences** — Platform restore with verified isolation is operationally simpler but serves platform-wide recovery; tenant-only restore requires separate approval, processes and proofs. Shorter recovery time/recovery point can increase infrastructure and staffing cost.
- **Workshop recommendation** — Rehearse isolated platform restore first. Keep tenant-only restore deferred and have stakeholders set targets before demanding production commitments.
- **Dependencies** — D-02, D-06/Q11, D-17, D-10 if files are in recovery.
- **Evidence** — Approved objectives, class-specific retention and V-06 restoration/reconciliation evidence.
- **Blocking stage** — Affected retention/recovery tooling and production commitments.
- **Current resolution** — Pending Operations / Business Continuity and Product confirmation.

### Q16

**Product Owner input:** Cut off affected access, transition work and responsibilities with history retained, and gate reactivation on institutional authorization and verified identity/status. [Worksheet](P1-DECISION-RESPONSE-WORKSHEET.md#q14q16--what-happens-when-access-ends-or-an-institution-is-reactivated). **Still open:** Exact behavior of in-flight transactions, queues, background processing, retry, files and outstanding-workflow ownership; revocation propagation and invalidation evidence. No numerical timing guarantee was approved. **Review:** Architecture, Security and Operations. **Evidence to review:** V-02/V-03/V-06 scoped cutoff across devices and jobs; audited reassignment, preserved history, explicit reactivation controls.

**Original question (D-17, D-07, D-19):** Who can reactivate an institution or membership, and how are jobs, files and grants handled on suspension, affiliation ending or offboarding?

- **Lead and required input** — Operations / Business Continuity. Product names lifecycle authority; Security and Architecture review revoke and replay.
- **Why it matters** — Blind resumption can re-enable stale data access.
- **Options and consequences** — Hold work for revalidated replay preserves intent but requires expiry and deduplication; fail and reconcile limits stale execution but raises support effort; per-job policy balances trade-offs with added complexity.
- **Workshop recommendation** — Fail closed when access is no longer valid. Approve owner and per-job retry/resume conditions, including file links and grants.
- **Dependencies** — D-17, D-07, D-19; D-08/D-09/D-10 only for enabled functions.
- **Evidence** — Lifecycle transition matrix and V-03/V-06 replay, link and audit evidence.
- **Blocking stage** — Lifecycle automation and affected grant, job and storage integration.
- **Current resolution** — Pending Operations / Business Continuity and Product confirmation.

### Q17

**Product Owner input:** Scoped institutional audit and separate central platform security/operational audit. No standing platform access to institutional audit content. [Worksheet](P1-DECISION-RESPONSE-WORKSHEET.md#q17--audit-visibility-and-evidence-retention). **Still open:** Retention, export, review cadence, integrity/tamper resistance, exact visibility permissions and exceptional approval procedure. **Review:** Security and Operations, with Architecture. **Evidence to review:** V-05/V-06 separate institutional and platform views, scope, protected records, exception-use audit and denied backdoor cases.

**Original question (D-14, D-07, D-17):** Who reviews access records and what retention, redaction and incident review policy applies?

- **Lead and required input** — Operations / Business Continuity. Product sets institutional visibility/retention; Security approves redaction and access.
- **Why it matters** — Accountability requires enough evidence without creating a second store of institutional content.
- **Options and consequences** — Scoped audit views provide traceability but increase disclosure surface; restricted incident review is narrower but adds review delays. Both need protected retention and redaction.
- **Workshop recommendation** — Keep attributable actor, scope, purpose and outcome with no secret/raw institutional content by default. Review institution/platform roles separately.
- **Dependencies** — D-14, D-07, D-17; D-06 retention/storage constraints where relevant.
- **Evidence** — Sanitized audit examples, approved viewers/retention and V-05/V-06 completeness and visibility.
- **Blocking stage** — Support/grant and lifecycle audit integration and production use.
- **Current resolution** — Pending Operations / Business Continuity and Security reviewer input.

## Approval dependency map

| Stage | Resolve or explicitly gate | Deferral and safeguard |
| --- | --- | --- |
| Affected schema design | Formal P0 decisions D-01/D-02/D-03/D-12; D-19 tenant ownership/context and integrity; D-04 only for session/identity storage; D-07, D-11, D-13 and D-17 only for affected relationships, workflows or lifecycle/audit structures. | D-05 may be explicitly deferred. RLS-specific schema assumptions then remain gated, while appropriate composite integrity and validated application-level isolation remain required. |
| Protected API implementation | D-04 session binding, D-15 route and disclosure contract, D-19 fail-closed repository enforcement, relevant role/resource policy and D-17 revocation boundaries. D-13 gates unresolved leave actions. | No protected tenant route may bypass these checks. Neutral scaffolding requires separate baseline authorization. |
| Frontend authentication integration | D-03 approved eligibility, D-04 provider/session and validated selection/switching, D-15 browser/SSR forwarding and recovery, D-19 validated organization/cache context. | A public shell does not require choosing credentials. Tenant experiences require the complete bound contract. |
| Cross-organization and platform functionality | D-01 ownership, D-07 for institutional grants, D-14 for separate support and aggregate rules, D-15 bounded routes, D-17 revoke and D-19 execution. | Defer unapproved actions after confirming launch obligations. Preserve separate tenants and affirmative resource/action authorization. |
| Production | D-06 hosting and pool/roles, D-17 retention/recovery, approved candidate controls and relevant evidence for D-04, D-07, D-14, D-15 and D-19. D-05 proof if adopted; documented residual risk if deferred. D-08/D-09/D-10 apply where enabled. | The bounded termination export needs design approval. General tenant export and restore remain deferred. Deferring a provider or optional capability cannot relax approved access boundaries, audit or recovery obligations. |

Review D-01 and D-03 first for grant actors and session context. Evaluate D-04 and D-15 together. D-06 candidate topology and D-19 candidate query/context handling feed D-05 proof; D-19 also stands independently. Resolve D-17 cutoff and recovery behavior before accepting affected grant, support, worker or storage semantics. D-11 and D-13 gate their own workflows.

## Existing inconsistencies awaiting authoritative correction

- The [earlier P0 brief](P0-DECISION-BRIEFS.md#d-03--identity-and-organization-membership) favors one enabled membership, while the recorded Product direction selects multiple enabled memberships. Use the selected direction for evaluation and keep historical briefs unchanged.
- The tenancy [conflict register](../03-architecture/MULTI-TENANCY.md#263-cross-document-issues-and-review-dependencies) includes parent-scope wording inconsistent with independent ownership. Treat actual cross-organization access as grant-mediated and keep the correction for formal source alignment.
- The [relational sketch](../03-architecture/MULTI-TENANCY.md#13-database-multi-tenancy-implementation-assuming-adg-2-option-a-is-approved) overstates composite key protection for missing query scope. V-01 requires query isolation independently of RLS and referential integrity.
- The [API draft](../03-architecture/API-CONVENTIONS.md#authentication-tenancy-and-cross-organization-access) needs alignment to 404 outside visibility and 403 for an action denied within visibility. Stale binding, grant/support route classification and exact visibility boundaries remain open.
- D-17 and MT-D11 source wording defers tenant-level export/restore. The Product Owner selected a termination export opportunity as lifecycle direction; reconcile that bounded export after review without approving a general tenant restore or changing canonical status here.
