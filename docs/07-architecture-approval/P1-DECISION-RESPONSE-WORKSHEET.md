# P1 decision response worksheet

**Product Owner business directions recorded.** All twelve supplied directions are captured below. Original prompts and options remain as workshop history. Follow-up fields remain blank where the supplied record did not answer them. Product direction, technical recommendation, reviewer approval, validation evidence, formal approval and implementation authorization are separate. No technical choice, approval date, signature or implementation authorization is recorded here.

## Product decisions and recorded responses

### Q1 · Parent-university examination and reporting access

**Decision and impact.** Say exactly what a university needs from an independently owned college and who can authorize it. Your answer defines D-07 grant design and the D-15 API boundary.

- **Summary only.** A reviewed aggregate provides oversight with less exposure; it cannot verify an individual submission.
- **Named records and read/verify actions.** A university can review approved submissions; the college needs a granting and revocation workflow.
- **Named write/export actions.** Can support an essential correction or handoff; adds accountability, retention and separate action approval.
- **Defer an affected action.** Avoids premature disclosure. Confirm that the launch workflow still has an approved way to operate.

**Recommendation for consideration:** Identify the smallest necessary action and have the record owner authorize it. Review extra approval for sensitive actions. Affiliation is never sufficient.

**Recorded Product Owner direction — Parent university access:** Option A + Scoped Option B.

Baseline MVP permits a parent university to view college-level performance, student/enrollment/examination statistics, consolidated academic and comparative institutional reports across independently tenant-owned affiliated colleges. Baseline reports expose no individual student records. Legitimate compliance may use an explicitly authorized, purpose-bound, narrowly scoped, read-only grant for particular student records, examination registrations, academic records or results. Access is auditable and revocable. Affiliation alone grants nothing; no unrestricted record/database browsing, write or delete, or access beyond purpose.

**Still open:** Requester and approver, grant lifetime, renewal and revocation, exact record scope, aggregate disclosure controls, and approval/audit workflow.

**Additional response, if needed (actions, resources, approver, refusal, expiry):** ____________________

**Approval status / conditions:** ____________________

### Q2 · Concurrent titles, duties and temporary appointments

**Decision and impact.** Decide which titles and duties a person may hold at the same time, in which unit, and who can start/end or extend them. D-11 assignment history and D-13 workflow authority depend on this; titles and duties by themselves grant no access.

- **One active title plus separate duties.** Simpler screens; less support for legitimate concurrent titles.
- **Concurrent, effective-dated title and duty assignments.** More representative; requires rules for overlapping windows, unit changes and who may edit history.

**Recommendation for consideration:** Keep title and duty histories separate and allow review of concurrent cases. Record access through explicit grants or role assignments.

**Recorded Product Owner direction — Designations and responsibilities:** Multiple concurrent, effective-dated assignments.

An employee may hold multiple designations and responsibilities at the same time. Keep the concepts separate. For example, Professor is a designation; Head of Department and Examination Coordinator may be responsibilities. Each assignment has its own organizational scope and start date, with an optional end date. Retain history and audit changes. Titles and duties confer no automatic system role or permissions; authorization depends on explicit assignment, permission, scope and policy.

**Still open:** Exact scope and assignment workflow, authorized operators, overlapping/effective-date behavior, validation and UI.

**Additional response, if needed (examples, multiplicity, unit, authority, expiry):** ____________________

**Approval status / conditions:** ____________________

### Q3 · Employee leave and delegation of approvals

**Decision and impact.** Identify eligible employees, who reviews/rejects/approves, and what happens when the approver is absent. D-13 needs this workflow. Confirmed Faculty self-service, institution administration, student exclusion and no self-approval are preserved.

- **Named, scoped existing-role authority.** Keeps the four confirmed roles; still requires a clear substitute rule.
- **Separately approve a narrowly specialized role where justified.** May fit recurring duties; adds explicit Product and permission review and lifecycle work.
- **Leave unconfirmed actions unavailable pending decision.** Avoids speculative grants, without removing confirmed leave functionality.

**Recommendation for consideration:** Start by identifying action-specific authority within the existing role model. Require a separate decision if a proposed function truly needs a new active role.

**Recorded Product Owner direction — Employee leave approval authority:** Option A — Existing organizational authority.

Use explicitly configured organization/unit-scoped authority. HOD or appropriate departmental authority can approve within their authorized scope; Dean, Director or another designated institutional authority may act under policy. Institution Admin handles exceptions and escalation within its institution. No self-approval and no default dedicated Leave Approver system role. A title or duty alone grants nothing. Preserve Faculty self-service and Institution Admin boundaries. Existing Student exclusion from employee Leave Management remains explicit; do not infer any new Student eligibility.

**Still open:** Eligible Staff/Management representation, named approvers and fallback/escalation policy, eligible cases and other unresolved leave rules.

**Additional response, if needed (eligibility, review/reject/approve, substitute):** ____________________

**Approval status / conditions:** ____________________

## Product direction supplied for reviewer-led questions

The business directions below are recorded. Review ownership and remaining technical questions stay with the associated reviewers.

### Q5/Q6/Q10 · Working across institutions and safe recovery feedback

**Decision and impact.** Confirm how concurrent tabs/devices should behave and what a user should see when a previously usable institution is no longer available. This informs D-04, D-15 and D-19. Multiple memberships may remain enabled under the selected D-03 direction.

- **Independent selected context per tab/device as supported.** Allows concurrent work; each view must clearly identify its institution.
- **One selected context across the session, with stale views rejected.** Simpler navigation; switching interrupts other views, and old requests may never be retargeted.
- **Generic recovery prompt versus returning to organization choice.** Both preserve concealment; the latter can simplify recovery when other memberships are valid. Security reviewers choose the status/error mapping.

**Recommendation for consideration:** Evaluate independently bound operations and a safe path back to permitted institution choices. Call out workflows that require several active views.

**Recorded Product Owner direction — Multiple institutional contexts:** Option C — Controlled switching with multiple independent contexts.

One global identity may have multiple enabled memberships. Allow controlled switching and multiple independent contexts when needed, including separate browser tabs. Each context explicitly selects an organization. Each protected operation remains bound to that selected organization and validated membership with independent permissions. No permission inheritance. Preserve scope across session, cache, jobs and workflows. Suspension of one membership leaves other valid memberships usable. A browser context alone is no authority.

**Still open:** Binding and forwarding mechanisms, browser/device concurrency contract, stale response handling, credential/session and in-flight request semantics.

**Recorded Product Owner direction — Unauthorized resource visibility:** Option C — Context-dependent 404/403 responses.

Return 404 Not Found for a foreign-tenant resource on an ordinary tenant route, and 404 for resources outside authorized organizational scope. Return 403 Forbidden when the caller is within the authorized visibility boundary but the action is forbidden. Return normal success with required authorization. Do not reveal sensitive existence, counts or other details. Enforce this in the backend across APIs. A separately approved grant route validates the granted visibility and action; it does not widen ordinary tenant routes. The draft 401 behavior is still a reviewer-owned authentication detail.

**Still open:** Exact visibility boundaries, stale-binding/expired-grant responses, disclosure-safe API and audit enforcement.

**Additional response, if needed (required UX, client compatibility or workflow constraints):** ____________________

**Approval status / conditions:** ____________________

### Q7 · Invitations, verification and recovery policy

**Decision and impact.** Confirm who can invite or help resolve ambiguous accounts and recover access without exposing other institutional relationships. D-04 and D-17 implementation depend on that policy.

- **Verified self-service with reviewed exceptions.** Less manual work; needs a defined proof threshold and fallback.
- **Human-reviewed linking or recovery where proof is ambiguous.** Stronger control on unusual cases; slower recovery and dedicated owners.

**Recommendation for consideration:** Require verified proof and a named exception path. Do not use contact equality alone to link identities or convey membership.

**Recorded Product Owner direction — Identity verification and account recovery:** Option C — Configurable hybrid onboarding.

Support institution-controlled invitations from authorized actors, verification of institutional identifiers against appropriate institutional records, institution-level configuration of onboarding methods, authorized manual review for exceptions, and verified account recovery before restoring access. Employee IDs, university IDs and enrollment IDs are examples. No specific verification vendor, authentication provider or recovery mechanism has been selected.

**Still open:** Proof thresholds, identifier uniqueness/linking and duplicate handling, approvers, recovery and provider mechanisms.

**Additional response, if needed (inviter, support owner, eligibility and acceptable recovery delay):** ____________________

**Approval status / conditions:** ____________________

### Q8 · Delegation, substitution and further delegation

**Decision and impact.** Decide which institutional authority may be handed to another person and whether that recipient may pass it on. D-07/D-13 need this policy; D-11 still manages titles and duty records independently.

- **Explicit bounded delegation with no further delegation.** Easier to review and revoke; may be less flexible for complex approval chains.
- **Explicit, narrowly approved further delegation.** Handles defined multi-level workflows; adds lineage, duration and revocation obligations.
- **Withhold unconfirmed delegations.** Protects scope while that workflow is reviewed.

**Recommendation for consideration:** List eligible actions and scopes first, then approve any needed re-delegation as a specific exception. Preserve separation of duties.

**Recorded Product Owner direction — Delegation and reassignment:** Option C — Temporary delegation and permanent reassignment.

Authorized users may delegate specific responsibilities temporarily. Define scope, mandatory start and expiry dates, revocation and audit. Delegation cannot exceed the grantor's authority; re-delegation is disabled by default. Authorized institutional administrators may permanently reassign a responsibility by closing the previous assignment and creating a new one. Preserve and audit history. Delegating a duty does not transfer the grantor's full permissions; any delegated authority is evaluated explicitly.

**Still open:** Eligible grantors/actions, conflict and expiry handling, source-authority loss and any proposed re-delegation exception.

**Additional response, if needed (grantor, actions, scope, lifetime, re-delegation):** ____________________

**Approval status / conditions:** ____________________

### Q9 · Platform support, emergencies and aggregate visibility

**Decision and impact.** Decide whether platform staff need access to named institutional records for support and which aggregates are allowed. D-14 governs these paths independently from institutional grants.

- **Operational metadata only.** Limits exposure; the institution may need to supply diagnostics for particular incidents.
- **Temporarily approved named-case access.** Enables an essential investigation; requires consent or approved exception, expiry, revocation and audit.
- **Approved aggregate reports with disclosure limits.** Helps platform oversight; low counts and drill-down restrictions need review.

**Recommendation for consideration:** Start with metadata and approve only necessary support cases. Decide emergency authority and aggregate policy explicitly. No standing content access.

**Recorded Product Owner direction — Super Admin and support access:** Option C — Zero standing data access with approved exceptional access.

Normal support may use technical metadata, system health and appropriately controlled application logs. Platform and support roles have no automatic institutional record browsing or standing access. Exceptional institutional-data access requires a specific case, documented purpose, approval by an authorized institutional representative, explicit scope, time limit, revocability and audit of every access and relevant action. Any emergency procedure is separate, expressly safeguarded, audited and reviewed; no bypass is introduced.

**Still open:** Exact approver identity and workflow, case scope, expiry, audit visibility and aggregate disclosure rules; whether a separate emergency procedure is needed.

**Additional response, if needed (support need, consent/approver, emergency rules, safe aggregates):** ____________________

**Approval status / conditions:** ____________________

### Q11/Q15 · Hosting obligations, retention and recovery objectives

**Decision and impact.** Specify any contractual location requirements, how much service interruption or data loss is tolerable, retention obligations, and whether launch needs recovery of one tenant. Infrastructure uses those inputs for D-06; D-17 governs approved recovery and retention.

- **Platform recovery with verified isolation.** Lower operating complexity; cannot promise individual tenant recovery.
- **Separately approve tenant-specific recovery if required.** Could meet a stronger obligation; changes design, validation and operational cost.
- **Compare managed and self-managed hosting against obligations.** Product supplies business constraints; reviewers choose the hosting provider and pool.

**Recommendation for consideration:** Define recovery-time and recovery-point objectives and rehearse platform restore first. Keep tenant-specific restore deferred unless explicitly required and approved.

**Recorded Product Owner direction — Hosting and infrastructure:** Option C — Phased infrastructure.

Phase 1 uses managed PostgreSQL and application hosting, managed Redis where required, automated backups, secure deployment, and essential monitoring/alerting. Phase 2 adds demand-driven redundant application instances, PostgreSQL HA, improved connection management and caching, workload-based scaling and availability monitoring. Phase 3 adds formal DR, defined recovery objectives, restoration testing, PITR where supported, disaster-recovery exercises and operating procedures. No vendor, topology, pooling implementation or recovery target is approved.

**Still open:** Provider, role/pool/network topology, measurable triggers and sizing for HA, backup evidence, DR and recovery objectives.

**Recorded Product Owner direction — Data retention and recovery:** Option C — Institution-controlled lifecycle.

Export Window → Read-only Archival Retention → Cryptographic Purge upon Legal/Contractual Expiry. Before termination, define a window for explicitly authorized institutional representatives to export data with integrity and relationships intact, and log request and completion. After termination, only expressly authorized archival reads are permitted; ordinary operational writes stop. Applicable legal, regulatory and contractual obligations take precedence and legal holds prevent purge. After expiry and hold clearance, require cryptographic erasure under an approved key-management design, verify unrecoverability in the defined process, apply backup expiry rules and retain minimal purge evidence. Row deletion alone does not evidence erasure.

**Still open:** Exact export window, format and process, retention and legal-hold handling, key management and erasure verification, backup expiry and restore restrictions and targets. The new termination export direction needs reconciliation with the earlier deferred tenant export/restore wording; general tenant restore remains deferred.

**Additional response, if needed (obligations, records/retention, recovery limits, tenant-specific need):** ____________________

**Approval status / conditions:** ____________________

### Q14/Q16 · What happens when access ends or an institution is reactivated

**Decision and impact.** Decide how to handle requests already underway, queued work, file links and outstanding grants during suspension, reactivation, offboarding or affiliation termination. D-17 drives workflow policy; D-07 and D-19 enforce the appropriate access cutoffs.

- **Hold and review before replay.** Preserves desired work; requires expiry, revalidation and a restart owner.
- **Fail and reconcile.** Limits accidental execution; may need manual recovery or customer follow-up.
- **Approve treatment by job class.** Can preserve important workloads without reopening protected work; adds operating rules and review overhead.

**Recommendation for consideration:** Block new unauthorized work, approve any restart explicitly and agree how already-committed or externally delivered work is reconciled. Preserve unrelated valid memberships.

**Recorded Product Owner direction — Suspension, revocation and reactivation:** Option C — Immediate security cutoff plus controlled operational transition and gated reactivation.

On membership suspension or revocation, immediately block new unauthorized operations and invalidate affected sessions and stale authorization across devices, tabs and caches. Review and revoke outstanding delegations as appropriate. Preserve unrelated valid memberships. Review pending approvals, reassign pending workflows to authorized people, transfer outstanding duties, review delegations and preserve assignment, record and audit history. Reactivation requires institutional authorization, identity verification, membership status validation and reassessment of permissions and duties.

**Still open:** Exact behavior of in-flight transactions, queues, background processing, retry, files and outstanding-workflow ownership; revocation propagation and invalidation evidence. No numerical timing guarantee was approved.

**Additional response, if needed (authority, sensitive operations, queued/in-flight disposition and restart):** ____________________

**Approval status / conditions:** ____________________

### Q17 · Audit visibility and evidence retention

**Decision and impact.** Decide who may examine authorization, grant and support actions and how long evidence must be kept. D-14, D-07 and D-17 use these requirements. Audit access can disclose sensitive information even when record access is restricted.

- **Scoped institutional and platform audit views.** Supports accountable review, but needs safe context, redaction and disclosure rules.
- **Restricted incident review workflow.** Limits exposure, but can delay institution visibility and incident investigation.

**Recommendation for consideration:** Capture attributable actor, purpose, timing, scope and outcome. Approve viewers, redaction and retention explicitly and exclude sensitive payloads unless separately authorized.

**Recorded Product Owner direction — Audit visibility:** Option C — Role-based institutional visibility with centralized platform security auditing.

Institution Admin manages institutional audit visibility; compliance/security personnel and department authorities see relevant events only through explicit permissions and organizational scope. Ordinary workflows cannot allow unauthorized audit modification or deletion. Keep centralized platform security/operational records separate, including auth/security, platform admin, infrastructure, support requests/use and incidents. Super Admin has no standing institutional audit access. Explicitly authorize and audit exceptions; centralized auditing is no backdoor.

**Still open:** Retention, export, review cadence, integrity/tamper resistance, exact visibility permissions and exceptional approval procedure.

**Additional response, if needed (reviewers, redaction, retention, incident escalation):** ____________________

**Approval status / conditions:** ____________________

## Handoff

Technical questions **Q4, Q6, Q10, Q11, Q12, Q13 and Q14** still need reviewer decisions or evidence, even where related business direction is recorded. See [resolution ownership](P1-DECISION-RESOLUTION-PLAN.md#question-resolution-records). Formal approval and conditions fields remain blank. The twelve recorded directions above are the Product Owner source for this package.
