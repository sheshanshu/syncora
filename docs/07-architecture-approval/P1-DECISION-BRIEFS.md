# P1 decision briefs

**Approval preparation.** Every recommendation remains pending. D-05 additionally requires a proof of concept before adoption. Gates apply to the named implementation paths.

## D-04 · Authentication provider and session architecture

[Canonical decision](../05-decisions/README.md#d-04) · **Review owner:** Architecture

**Product direction / review boundary.** Hybrid institution-configurable onboarding and verified recovery are selected business policy. Controlled, independently selected contexts must support separate tabs where needed. No provider, credential, recovery or binding mechanism is chosen. [Multiple institutional contexts](P1-DECISION-RESPONSE-WORKSHEET.md#q5q6q10--working-across-institutions-and-safe-recovery-feedback) · [Identity verification and account recovery](P1-DECISION-RESPONSE-WORKSHEET.md#q7--invitations-verification-and-recovery-policy).

- **Decision and why it matters** — Which provider, session credential and forwarding path should Next.js and NestJS use? Binding and revocation control all protected browser requests.
- **Options and trade-offs** — Same-origin opaque server-managed sessions centralize revocation but require durable session handling and CSRF controls. Token-based sessions can serve additional clients but need careful expiry, renewal, revocation and storage. A managed identity provider reduces credential operations but introduces integration and recovery dependencies.
- **Recommendation** — Evaluate same-origin server-managed opaque sessions first. Require a validated membership binding, session lifecycle, protected server rendering, CSRF, secure cookies, logout and concurrent renewal criteria. Supabase Auth needs separate approval.
- **Dependencies** — D-03 informs binding. Coordinate with D-15 forwarding and D-06 if topology matters.
- **Blocked work** — Protected routes, login, refresh, logout and authenticated rendering.
- **Independent work after baseline approval** — Public route shell, synthetic error examples and review of provider requirements.
- **Approval question** — Can the launch browser use a same-origin opaque session? Confirm the provider, membership binding, revocation, CSRF and renewal contracts.

## D-05 · PostgreSQL RLS adoption

[Canonical decision](../05-decisions/README.md#d-05) · **Review owner:** Architecture

**Product direction / review boundary.** Shared PostgreSQL remains selected under D-02. Product choices do not approve RLS; V-01 must prove application-level isolation without it, and V-04 remains required before adoption.

- **Decision and why it matters** — Should RLS add a database-level tenant boundary, or be explicitly deferred? It can reduce the impact of a query defect but depends on role and context correctness.
- **Options and trade-offs** — Adopt after a successful proof, explicitly defer with independent repository enforcement, or reject for the initial model. Adoption adds context/role complexity; deferral loses a defense-in-depth layer and needs explicit acceptance of residual risk.
- **Recommendation** — Require the ADR-006 proof before adoption. Use the intended Prisma path, database roles and candidate pool to demonstrate isolation of reads, writes, deletes, joins, workers, concurrent connections and rollback. If the proof fails, defer or revise in an explicit decision.
- **Dependencies** — Coordinate D-02, D-06 and D-19. The enforcement contract must work without RLS.
- **Blocked work** — RLS policies, RLS-dependent role and connection design, and any release that assumes database row isolation.
- **Independent work after baseline approval** — Design repository scope and synthetic acceptance scenarios; no proof is authorized by this preparation task.
- **Approval question** — Which candidate role and pool setup should the proof exercise, and who must accept its results or sign an explicit deferral?

## D-06 · PostgreSQL hosting provider

[Canonical decision](../05-decisions/README.md#d-06) · **Review owner:** Architecture / Operations

**Product direction / review boundary.** Managed MVP application/PostgreSQL hosting (with managed Redis where required), backups, security and monitoring are selected. HA follows measured demand; production DR specifies independently reviewed recovery targets and evidence. Managed-first is now a Phase 1 business direction, while vendor, pool, topology and timing remain technical. [Hosting and infrastructure](P1-DECISION-RESPONSE-WORKSHEET.md#q11q15--hosting-obligations-retention-and-recovery-objectives).

- **Decision and why it matters** — Which deployment will meet connection, roles, recovery and operations requirements? Hosting affects the feasibility of the chosen enforcement pattern.
- **Options and trade-offs** — A managed provider, including Supabase as a candidate, reduces operational burden but requires validation of pool modes, privileges, data interfaces and recovery. Self-management offers control and increases staffing, patch and backup responsibilities.
- **Recommendation** — Compare managed and self-managed candidates against the same isolation and recovery checklist. Require evidence for dedicated application and migration roles, network exposure, pool behavior and verified restoration. Preserve portability where practical.
- **Dependencies** — D-02 determines tenancy model. D-05 proof and D-17 recovery requirements inform acceptance.
- **Blocked work** — Hosted environment provisioning and provider-dependent role, pooling and recovery setup.
- **Independent work after baseline approval** — Portable PostgreSQL assumptions and acceptance criteria.
- **Approval question** — Which candidates and recovery targets should Operations compare before approving the PostgreSQL host?

## D-07 · Cross-organization grant approval authority

[Canonical decision](../05-decisions/README.md#d-07) · **Review owner:** Product + Architecture

**Product direction / review boundary.** MVP parent aggregates expose no individual records. Compliance access is explicit, purpose-bound, scoped, read-only, auditable and revocable. Temporary delegation must stay within the grantor's authority, with start/expiry and no further delegation by default. Neither affiliation nor designation grants access. [Parent university access](P1-DECISION-RESPONSE-WORKSHEET.md#q1--parent-university-examination-and-reporting-access) · [Delegation and reassignment](P1-DECISION-RESPONSE-WORKSHEET.md#q8--delegation-substitution-and-further-delegation).

- **Decision and why it matters** — Who can request, approve, decline, revoke or use institutional grants, and on which resources and actions? Parent oversight must remain explicit.
- **Options and trade-offs** — Owning-organization approval is direct but depends on defined authority. Dual approval can reduce risk for sensitive actions but adds latency. Deferring cross-organization operations avoids speculative access and restricts affiliated workflows.
- **Recommendation** — Use enumerated, owner-approved, time-boxed and auditable grants after defining approver and delegation policy. Confirm recipient rejection, revocation propagation, suspension behavior and response to loss of approver authority. Start only with approved resource/action pairs.
- **Dependencies** — D-01 determines whether a path crosses tenants. D-03, D-17 and the resource model constrain actor and entity validity. D-14 covers platform support separately.
- **Blocked work** — Parent access to institutional content, authorized cross-organization actions and grant tooling.
- **Independent work after baseline approval** — Ordinary same-organization workflows once their own gates are met.
- **Approval question** — Which parent workflows require grants at launch? Who requests, approves, declines and revokes each permitted resource/action pair?

## D-11 · Designation configuration and assignment model

[Canonical decision](../05-decisions/README.md#d-11) · **Review owner:** Product + Architecture

**Product direction / review boundary.** Concurrent effective-dated designation and responsibility assignments are selected. Retain separate scope and history without implicit permission changes; permanent reassignment closes the prior record, creates a new one and is audited. [Designations and responsibilities](P1-DECISION-RESPONSE-WORKSHEET.md#q2--concurrent-titles-duties-and-temporary-appointments) · [Delegation and reassignment](P1-DECISION-RESPONSE-WORKSHEET.md#q8--delegation-substitution-and-further-delegation).

- **Decision and why it matters** — Which titles and responsibilities can co-exist, how are they assigned and ended, and what history and launch UI are required? The design must accommodate institution-specific titles without changing access.
- **Options and trade-offs** — A single active title plus duties is simpler but may omit legitimate concurrent titles. Multiple effective-dated title and duty assignments preserve flexibility and increase validation and UI complexity.
- **Recommendation** — Represent separate membership-scoped title and duty assignments conceptually, with optional units and auditable history. Approve launch multiplicity, effective dates, approval and reactivation rules. Grant any associated access through a separate explicit mechanism.
- **Dependencies** — D-03 membership and D-12 unit rules; coordinate specialized authority with D-13. This is not a universal session prerequisite.
- **Blocked work** — Designation and responsibility persistence, UI and lifecycle automation.
- **Independent work after baseline approval** — Core identity/session decisions and unrelated role/access design.
- **Approval question** — Which concurrent titles or duties may be active, who assigns them, and which lifecycle changes need approval?

## D-13 · Employee leave and specialized role policies

[Canonical decision](../05-decisions/README.md#d-13) · **Review owner:** Product

**Product direction / review boundary.** Use existing explicitly configured institutional and unit authority. Authorized HOD/department, Dean, Director or other appointed authorities may approve only in scope; Institution Admin handles escalation. No self-approval or default dedicated role. Preserve Faculty self-access and Student exclusion. [Employee leave approval authority](P1-DECISION-RESPONSE-WORKSHEET.md#q3--employee-leave-and-delegation-of-approvals).

- **Decision and why it matters** — How are eligible Staff/Management members represented, and who reviews, approves or rejects employee leave? Confirmed module scope is broader than the settled workflow grants.
- **Options and trade-offs** — Use currently approved roles plus explicit scoped authority, or approve narrow specialized roles where required. The first constrains role growth but needs clear assignment rules. The second can represent distinct duties but expands review and audit obligations.
- **Recommendation** — Preserve Faculty self-service and institution-scoped administration, keep students excluded, prohibit self-approval, and decide final authority and escalation before enabling approval. Approve specialized roles individually if necessary.
- **Dependencies** — D-03, D-11 and explicit delegation policy. D-07 applies only if an approved workflow crosses tenant ownership.
- **Blocked work** — Unresolved staff representation and employee approval or specialized-role actions.
- **Independent work after baseline approval** — Review confirmed leave data boundaries and Faculty self-service acceptance criteria.
- **Approval question** — Which Staff/Management participants and review or approval actions are required? Who holds final authority and how is self-approval excluded?

## D-14 · Platform support and aggregate visibility

[Canonical decision](../05-decisions/README.md#d-14) · **Review owner:** Product + Architecture

**Product direction / review boundary.** Routine technical metadata, health and controlled logs only under normal support. Any institutional-content case needs authorized institution representative approval, scope, purpose, expiry, revocation and audit for every access. Institutional audit and central platform security audit stay separate. Emergency procedure is separately reviewed. [Super Admin and support access](P1-DECISION-RESPONSE-WORKSHEET.md#q9--platform-support-emergencies-and-aggregate-visibility) · [Audit visibility](P1-DECISION-RESPONSE-WORKSHEET.md#q17--audit-visibility-and-evidence-retention).

- **Decision and why it matters** — What summary detail can Super Admin see and will support access to raw tenant records ship? Standing record access remains excluded.
- **Options and trade-offs** — Defer raw support access and use platform diagnostics. Alternatively approve incident-specific, time-limited grants. Narrower aggregate disclosure reduces re-identification risk and may limit operational reporting.
- **Recommendation** — Keep raw access unavailable until scope, approver, expiry, revocation, purpose, audit and any masking are approved. Review non-identifying aggregate disclosure thresholds and operational metadata separately.
- **Dependencies** — D-01 and D-17 establish ownership and lifecycle. D-07 has related controls but approves a separate path.
- **Blocked work** — Raw institutional support and affected aggregates.
- **Independent work after baseline approval** — Approved platform account, lifecycle and health metadata design within its separate scope.
- **Approval question** — Should raw institutional support ship at launch? Which approver, scope, expiry, audit and aggregate disclosure thresholds are required?

## D-15 · REST contract and tenant routing

[Canonical decision](../05-decisions/README.md#d-15) · **Review owner:** Architecture

**Product direction / review boundary.** Product selected 404 for foreign or out-of-scope resources, 403 for forbidden actions within visibility and normal success for authorized operations. Explicit grant routes and independent organization bindings need reviewed contracts. Route classes, 401 and stale-binding behavior remain reviewer-owned. [Unauthorized resource visibility](P1-DECISION-RESPONSE-WORKSHEET.md#q5q6q10--working-across-institutions-and-safe-recovery-feedback) · [Multiple institutional contexts](P1-DECISION-RESPONSE-WORKSHEET.md#q5q6q10--working-across-institutions-and-safe-recovery-feedback).

- **Decision and why it matters** — Agree versioning, request and response envelopes, filters, sorting, paging, errors, route classes, forwarding, idempotency and compatibility.
- **Options and trade-offs** — Versioned paths make compatibility explicit and add version discipline. Cursor paging favors changing lists but needs stable ordering; offsets suit numbered pages with consistency costs. Typed resources and generic envelopes trade simplicity for uniform metadata.
- **Recommendation** — Review /api/v1, typed responses, an explicit error contract, scope-first queries and protected-by-default route classification. Keep missing and unauthorized foreign resources indistinguishable; allow safe 403 cases. Document context establishment and route-specific idempotency in OpenAPI.
- **Dependencies** — D-03 and D-04 supply context and forwarding. D-07 supplies special cross-organization paths only where approved.
- **Blocked work** — Shared client/API integration and public commitments to contracts.
- **Independent work after baseline approval** — OpenAPI skeleton, safe example DTOs and error vocabulary outside production contracts.
- **Approval question** — Which base path, response and pagination formats, forwarding behavior and safe error policy should frontend and API consumers share?

## D-17 · Tenant lifecycle, retention and recovery

[Canonical decision](../05-decisions/README.md#d-17) · **Review owner:** Product + Architecture / Operations

**Product direction / review boundary.** Immediately stop new unauthorized work and invalidate affected membership contexts. Review delegations and reassign pending work with history; require authorization, verification, status check and scope reassessment on reactivation. The selected termination lifecycle is export window, read-only archive, then cryptographic purge subject to applicable retention and legal holds. Retention, key/backup expiry, in-flight effects and recovery targets remain open. [Suspension, revocation and reactivation](P1-DECISION-RESPONSE-WORKSHEET.md#q14q16--what-happens-when-access-ends-or-an-institution-is-reactivated) · [Data retention and recovery](P1-DECISION-RESPONSE-WORKSHEET.md#q11q15--hosting-obligations-retention-and-recovery-objectives) · [Audit visibility](P1-DECISION-RESPONSE-WORKSHEET.md#q17--audit-visibility-and-evidence-retention).

- **Decision and why it matters** — Define onboarding prerequisites, suspension/reactivation, offboarding, retention, pending work and recovery. A lifecycle transition affects all tenant side effects.
- **Options and trade-offs** — Fail closed on suspension and hold pending jobs, or fail them with reviewed replay and reconciliation. Retention may differ by record class. The earlier comparison leaves general tenant export and restore deferred; the selected termination export opportunity is bounded and still needs approval.
- **Recommendation** — Fail closed on suspension. Choose hold/fail, resume rules and record-class retention explicitly. Require auditable transitions, expiry and recoverability evidence. Keep general tenant export and restore deferred until explicitly approved. Review the new, bounded termination export direction separately.
- **Dependencies** — D-02 and D-06 constrain recovery, D-10 constrains files, D-08 needs lifecycle rules where background jobs are enabled.
- **Blocked work** — Lifecycle automation, retention jobs, production restore promises and suspension-related delivery behavior.
- **Independent work after baseline approval** — Draft lifecycle cases, retention inventory and existing scoped platform metadata.
- **Approval question** — What happens to sessions, grants, active jobs, files and retention timers at suspension, reactivation and offboarding?

## D-19 · Prisma tenant enforcement and cache invalidation

[Canonical decision](../05-decisions/README.md#d-19) · **Review owner:** Architecture

**Product direction / review boundary.** Independent membership contexts and immediate cutoff of new unauthorized access constrain repository, cache, job and transaction design. Scoped queries remain mandatory independently of integrity keys and RLS; no mechanism or timing threshold selected. [Multiple institutional contexts](P1-DECISION-RESPONSE-WORKSHEET.md#q5q6q10--working-across-institutions-and-safe-recovery-feedback) · [Suspension, revocation and reactivation](P1-DECISION-RESPONSE-WORKSHEET.md#q14q16--what-happens-when-access-ends-or-an-institution-is-reactivated).

- **Decision and why it matters** — Choose context propagation, transaction scope, tenant-aware repositories and joins, raw-query policy and invalidation. Missing or mismatched context must fail closed.
- **Options and trade-offs** — Scoped repository wrappers make boundaries explicit but add conventions. Prisma extensions may centralize enforcement but need verified coverage across transactions and query shapes. A reviewed hybrid can help while increasing complexity.
- **Recommendation** — Prefer one scoped repository boundary with explicit validated context at job entry, reviewed raw operations, validated transaction scopes and no unrestricted fallback. Partition cache entries by organization and relevant actor/scope; invalidate on permission, delegation or membership changes.
- **Dependencies** — D-02 ownership and D-04 context bindings inform it. Coordinate rather than presuppose D-05 adoption. D-08 matters if distributed caching or job coordination is used.
- **Blocked work** — Protected Prisma reads, writes, joins, background data access and shared authorization caching.
- **Independent work after baseline approval** — Data-access interface review and synthetic scenarios; no production repository or cache.
- **Approval question** — Which Prisma context and transaction mechanism covers ordinary queries, joins, jobs and platform exceptions? How soon must changed permissions invalidate cached access?

See the [RLS proof criteria](../05-decisions/ADR-006-POSTGRESQL-RLS.md#proof-of-concept-acceptance-gate) and the [decision dependency map](DECISION-DEPENDENCY-MAP.md).
