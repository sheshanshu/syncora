# P0 Product Owner decision response worksheet

**D-01 product direction recorded. Formal architecture approval is pending. Implementation is not authorized.** This worksheet records the latest Product Owner decisions supplied for College Ownership and University Affiliation. The [decision register](../05-decisions/README.md#d-01) and [ADR-003](../05-decisions/ADR-003-ORGANIZATION-OWNERSHIP.md) retain their authority over formal decision status. The [P1 response worksheet](P1-DECISION-RESPONSE-WORKSHEET.md) remains the source for the previously selected reporting and compliance-access baseline.

## Confirmed Product Owner decisions

### D-01.1 — Independent College Ownership

- Each independently managed affiliated college remains a separate organization and tenant.
- The college retains ownership and control of its institutional records.
- University affiliation does not transfer record ownership.

### D-01.2 — Multiple Concurrent Affiliations

- A college may have multiple concurrent affiliations with different universities.
- Affiliations must be effective-dated.
- Affiliations may be scoped to specific programs and/or departments.
- Historical affiliation records must be preserved.

### D-01.3 — Primary Administrative Parent

- Each college must have exactly one active Primary Administrative Parent at any given time.
- The Primary Administrative Parent may change over time.
- Changes must use effective-dated transitions.
- Previous assignments must never be overwritten.
- Every transition must be auditable.
- Overlapping active Primary Administrative Parent assignments must be prevented.

### D-01.4 — Bilateral Authorization for Establishing Affiliations

Establishing an affiliation requires dual consent:

1. Parent University's Authorized Official.
2. College's Institution Admin.

Either party may initiate an affiliation request.

An affiliation becomes active only after both required approvals are completed.

Both approvals, authorized individuals, timestamps and effective dates must be recorded.

### D-01.5 — Termination Initiation

- Either the Parent University or the College may initiate affiliation termination.
- Mandatory notice must be provided to the other party.
- Termination must follow defined governance safeguards.
- The request, notices, responses, decisions and effective date must be auditable.

### D-01.6 — Affiliation During the Notice Period

- An affiliation remains active throughout the mandatory notice and governance period.
- Termination takes effect only on the approved effective termination date.
- Specific cross-organization access grants may be temporarily restricted before that date only through a separately authorized, scoped and audited process.
- Termination does not transfer ownership of college records.

### D-01.7 — Cross-Organization Authorization

- Affiliation does not automatically grant access to institutional data.
- Cross-organization access requires explicit, scoped and audited authorization.
- Parent University access remains subject to the previously selected baseline: aggregate reports and statistics only.
- Individual student or academic records require explicitly authorized, purpose-bound, read-only compliance access.
- Termination requires review of existing access grants.

## Product Owner responses to follow-up questions

**Product policy responses recorded.** The assessments below apply to the individual recommendations. Formal D-01 and architecture approval remain pending. The open details require explicit resolution before the affected design is finalized.

| # | Topic | Product Owner assessment | Recorded direction | Open clarification |
| --- | --- | --- | --- | --- |
| 1 | Effective termination date | **Approve with clarification** | Bilateral agreement is the normal route. Establish a named escalation authority. | Name the escalation authority. Define who appoints it, its jurisdiction and whether its decision is binding. |
| 2 | Disputed termination | **Approve with clarification** | Silence or disagreement must never automatically terminate an affiliation. | Define the response period, escalation deadline, decision owner and how the outcome is recorded. |
| 3 | Mandatory safeguards | **Approve** | Common minimum safeguards apply to every affiliation. Institution-specific extensions may add protection but must not weaken the minimum. | Specify the concrete minimum safeguards, including the notice and governance details. |
| 4 | Existing grants | **Approve with clarification** | Affiliation-dependent grants expire at the effective cutoff. Independently justified grants may continue only through separate authorization. | Define treatment of in-flight requests, queued jobs, retries and cached access at cutoff. |
| 5 | Historical visibility | **Approve with clarification** | Preserve records under their original owners. Individual-record access requires fresh authorization. | Specify which aggregate reports and audit evidence remain visible, to whom and for how long. |
| 6 | Authorized Official | **Approve** | Use a verified, institution-scoped assignment of approval authority. | Define delegation, substitution, expiry and revocation, including the disposition of pending approvals when the official's authority ends. |
| 7 | Primary Administrative Parent transition | **Approve with clarification** | Require successor approval before transition. End the old assignment and start the new assignment at the same effective instant. | Define the transition if the college loses its last eligible affiliation. |
| 8 | Same-pair affiliations | **Approve** | Start with one college–university relationship per pair, with separately approved and effective-dated scope terms. Allow multiple agreements only for a documented business need. | The one-per-pair rule and exception criterion are settled. Any actual exception must supply a documented business need. |
| 9 | Conflicting scopes | **Approve with clarification** | Fail closed when scope combinations are ambiguous and require explicit review. Affiliation scope never grants data access. | Define who reviews ambiguous combinations and how approved scope interpretations are recorded. |
| 10 | Withdrawal before activation | **Approve with clarification** | Permit withdrawal before activation, preserve the audit trail and require fresh consent for resubmission. | Distinguish withdrawal before both approvals from cancellation after both approvals and before a future activation date. |

## Product Owner review of nine refinements

The Product Owner retained all nine recommendations with the assessments below. This records the earlier refinement review. The later [Product Owner approval](#product-owner-approval-of-the-eight-d-01-directions) governs the approved directions and leaves unspecified details open. Formal D-01 and architecture approval remain pending.

| # | Refinement | Assessment | Retained recommendation and review condition | Remaining clarification |
| --- | --- | --- | --- | --- |
| 1 | Escalation authority | **Approve with clarification** | Jointly appoint the escalation authority when establishing the affiliation. Limit its binding authority to the termination decision and effective date. Ownership, grants and general institutional governance remain outside its mandate. | Name the jointly appointed authority and document its limited mandate and escalation procedure. |
| 2 | Dispute deadlines | **Approve** | Set separate response, escalation and decision deadlines and record the outcome. The affiliation stays active through notice and governance until the approved effective date. Silence, disagreement or a missed deadline does not end it. | Set the periods and specify the fallback if the escalation authority misses its decision deadline. |
| 3 | Minimum notice safeguards | **Approve** | Require an authorized initiator, written notice identifying the affiliation and proposed date, delivery evidence, a chance to respond, an escalation route and an auditable decision and date. Institution-specific extensions can add protection. | Decide the minimum notice period and any permitted exceptions, including who authorizes and records them, while preserving the common safeguards. |
| 4 | Grant cutoff and work underway | **Approve** | Affiliation-dependent grants expire at cutoff. Independent continuation requires separate authorization. Recheck before disclosing an in-flight response, committing a pending write, retrying or executing queued work. Prevent stale cached access even if invalidation is delayed. Reconcile work already committed or delivered separately. | Authorization rechecks are retained. Specify the enforcement and reconciliation details and their validation evidence. |
| 5 | Historical visibility and retention | **Approve with clarification** | Use an explicit visibility catalogue for approved historical aggregates and audit evidence. Require fresh authorization for individual records. Preserve original ownership. Treat visibility expiry separately from underlying retention obligations. | Identify eligible views, audiences and visibility periods. Specify underlying retention separately. |
| 6 | Authorized Official lifecycle | **Approve with clarification** | Keep approval authority verified and institution-scoped. Use named substitutes and delegation with defined scope and validity. Revoke future approval authority when the assignment ends and retain the audit trail. | Decide whether further delegation is permitted and how pending approvals are reassigned or revalidated. Specify expiry and revocation handling. |
| 7 | Loss of the last eligible Primary Administrative Parent | **Approve** | Use an approved successor and a same-instant handoff wherever possible. Escalate before cutoff if the last eligible affiliation would end without a successor. The exactly-one rule remains in force. | A formal Product Owner decision is required before an exceptional transition. No fallback, extension or gap has been authorized. |
| 8 | Ambiguous program or department scopes | **Approve** | Fail closed on the disputed scope. Require documented interpretation by a reviewer with authority over the affected institutional relationship. Record affected scopes, rationale and effective date. Affiliation scope confers no data access. | Identify the authorized reviewer and how the interpretation is recorded for the affected relationship. |
| 9 | Withdrawal versus cancellation | **Approve with clarification** | Before both approvals, allow initiator withdrawal or withdrawal of a party's own consent. After both approvals and before activation, use a separate cancellation process with notice to both parties. Prevent activation after effective cancellation, preserve the audit trail and require fresh consent for resubmission. | Define who can authorize cancellation and whether mutual consent is always required. |

## Eight proposed D-01 clarifications

**Proposal history.** This section preserves the eight recommendations and their assessments before the [Product Owner approval](#product-owner-approval-of-the-eight-d-01-directions). The approval section is the current product-policy record. The [previously confirmed directions](#confirmed-product-owner-decisions) retain original D-01.3 wording for traceability. Formal architecture approval remains pending.

### 1. Escalation authority

**Assessment: Approve.** The institutions jointly appoint a primary and alternate at establishment. Record both identities, jurisdiction, appointment and validity, replacements and grounds for recusal. Preserve referral and decision history. Bilateral agreement remains the normal termination route. Binding adjudication is limited to termination and its effective date. Ownership, data grants and organizational hierarchy are outside the mandate.

### 2. Dispute deadlines

**Assessment: Approve.** The response period starts at verified notice delivery. The escalation period starts when a dispute is recorded or the response period expires. The decision period starts when the authority accepts the referral. Use common defaults and allow documented extensions only. If the primary misses its deadline, refer to the alternate. If the alternate is unavailable, conflicted or misses its own deadline, return to bilateral governance. Keep the affiliation active until a valid termination decision and effective date are recorded. No missed deadline terminates it.

### 3. Minimum notice

**Assessment: Approve.** Measure a common minimum from verified delivery. Define when longer academic or operational handovers apply, including active examinations. Require an authorized initiator, written notice identifying the affiliation, affected scope and proposed effective termination date, delivery evidence, an opportunity to respond and a recorded decision. Any shorter notice needs an explicitly approved authorization procedure. Urgent restriction of a particular grant remains on its separate scoped and audited path.

### 4. No eligible Primary Administrative Parent

**Assessment: Approve with architectural clarification.** The original D-01.3 text says each college must have exactly one active Primary Administrative Parent at any given time. The proposed Case B permits zero active primary assignments after an explicitly approved autonomous transition. That outcome cannot satisfy the original rule if the rule applies to every college at all times. Product must explicitly approve narrowing the invariant before it changes.

| Case at the effective cutoff | Proposed direction |
| --- | --- |
| A · College remains affiliated and has an approved successor | End the old primary assignment and start the successor at the same instant. Keep the other affiliations active. Retain assignment history. |
| B · Final affiliation ends and the college qualifies to operate autonomously | Require explicit approval of the institutional classification transition. At the instant the final affiliation ends, end the active primary assignment and apply the autonomous classification. Preserve historical affiliations and primary assignments, the college’s `organization_id`, ownership and existing records. The transition creates no automatic memberships or grants. |
| C · Other affiliations remain and none is eligible as primary | Escalate for an explicit Product Owner decision before cutoff. Automatic selection, extension, a gap or an invented fallback state has no authorization. |

**Proposed modeling interpretation for review.** Autonomous describes the institution’s governance classification. The final affiliation separately becomes terminated. It is not proposed as a status of that affiliation. Reviewers must decide whether dated classification history can represent the transition or additional institutional lifecycle states are needed. D-01 cardinality and eligibility checks would become classification-aware, retaining no overlap and exactly one eligible active primary for affiliated colleges, with zero permitted only for an expressly approved autonomous case. Review the effective-time and history constraints under D-02 and D-19. D-12 still gives each non-root unit one same-tenant structural parent. A Primary Administrative Parent is an administrative designation between organizations and does not alter that tree. [Autonomous governance model](../01-product/ROLE-PERMISSION-MATRIX.md#54-autonomous) · [Architecture assessment](P0-ARCHITECTURE-REVIEW-REPORT.md#autonomous-transition-and-the-existing-invariant)

### 5. Historical visibility and retention

**Assessment: Approve.** Retain original ownership. The proposed catalogue covers expressly authorized historical aggregates and relationship audit evidence. For each item record the information category, authorized institution and audience, purpose, visibility expiry, export restrictions and audit requirements. Unlisted information is unavailable by default. Individual-record access requires fresh, purpose-bound, scoped, read-only authorization. The original owner controls underlying retention under a separate schedule. Visibility expiry alone does not trigger archive, deletion or purge.

### 6. Authorized Official lifecycle

**Assessment: Approve.** Permit named, verified substitutes and one level of time-limited, institution-scoped delegation within the grantor’s authority and validity. Further delegation is disabled by default. On expiry or revocation, stop new approval decisions under that authority and reassign pending approvals to a verified successor. Preserve completed decisions under the original official’s identity. Revalidate a completed decision if authority at the time is disputed. Retain the audit trail. A title alone confers no approval authority.

### 7. Ambiguous scope review

**Assessment: Approve.** An explicitly authorized college reviewer may classify its own programs and departments against unambiguous affiliation terms. Any interpretation that changes or expands agreed scope requires both institutions’ authorized representatives. Keep disputed scope unavailable until the interpretation, rationale, affected programs or departments and effective date are recorded. An interpretation grants no data access. No automatic intersection or precedence rule is selected.

### 8. Cancellation before activation

**Assessment: Approve with clarification.** Before both approvals, the initiator may withdraw the unactivated request and either institution may withdraw its own pending consent. After both approvals and before activation, either institution’s authorized representative may formally withdraw that institution’s consent without mutual consent. Notify both institutions, record the cancellation and its effective time, retain the original approvals and cancellation history, and require fresh bilateral consent for resubmission. Activation must check current consent. Cancellation effective before activation must prevent it, including under concurrent operations. After activation, use normal termination rules. The exact ordering semantics and the technical mechanism remain open.

## Product Owner approval of the eight D-01 directions

**Product Owner directions approved.** The latest Product Owner response approves the narrow autonomous-status exception and the other seven recommendations. This records product-policy approval. Formal architecture approval remains pending, technical validation has not been executed, and implementation is not authorized. The subsequent [approved operating parameters](#approved-d-01-operating-parameters) specify the numerical defaults and operating choices. The [remaining details](#open-d-01-parameters) still require decisions or architectural evidence.

1. **Escalation authority.** Jointly appoint the primary authority and alternate at affiliation establishment. Record validity, conflicts, recusal and loss of authority. Use a jointly approved replacement when required. Bilateral agreement remains the normal route. Binding authority extends only to termination and its effective date, with no authority over ownership, data grants or structural hierarchy.
2. **Dispute deadlines and fallback.** Use common defaults with documented extensions. Start response at verified delivery, escalation at a recorded dispute or response expiry, and decision at acceptance of the referral. Give the alternate a separate acceptance window and decision period. Refer a primary deadline miss to the alternate. If the alternate is unavailable, conflicted or overdue, return the dispute to bilateral governance. Keep the affiliation active until a valid decision and effective date are recorded. A missed deadline cannot terminate it.
3. **Minimum notice.** Use a common minimum from verified notice delivery and longer notice for defined academic or operational handovers. Keep shorter notice unavailable unless the Product Owner approves specific grounds, authority and evidence. Preserve the common notice safeguards. Urgent grant restriction follows the separate scoped and audited process.
4. **Narrow autonomous-status exception to D-01.3.** An affiliated college still requires exactly one eligible active Primary Administrative Parent. If it remains affiliated and has an approved successor, end the old assignment and start the successor at the same effective instant. Zero active assignments are permitted only when the final affiliation ends and an explicitly approved autonomous institutional classification takes effect at that same instant. Preserve the original organization, tenant identifier, record ownership, memberships, internal D-12 hierarchy and dated history. This transition gives no access or grants. If other affiliations remain and none is eligible, require a separate explicit Product Owner decision before cutoff. No automatic parent, extension, fallback state or gap is approved. The original D-01.3 wording above is the historical baseline. This approval narrows it solely for the stated autonomous case.
5. **Historical visibility and retention.** Use a limited, explicitly authorized catalogue of historical aggregates and audit evidence. Specify authorized institutions and audiences, purposes, visibility expiry, export restrictions and audit for each entry, and deny unlisted access. Require fresh, purpose-bound, scoped, read-only authorization for eligible individual records. The original owner retains control of the records and underlying retention remains separate from visibility expiry.
6. **Authorized Official delegation and pending approvals.** Permit named, verified substitutes and one institution-scoped, time-limited delegation level with a stated expiry. Disallow further delegation by default. Authority stops when the grantor loses authority or the delegated assignment expires or is revoked. Reassign pending work through a named authority to a verified successor. Preserve completed decisions under the original official's identity and revalidate when authority at the time is disputed.
7. **Scope-review authority.** The authorized college reviewer may classify its programs and departments against unambiguous terms. Changes or expansions require both institutions' authorized representatives. Keep ambiguity unavailable until the approved interpretation, affected programs or departments, rationale and effective date are recorded. No data access is granted by interpretation.
8. **Cancellation before activation.** Before both approvals, the initiator may withdraw the request and either institution may withdraw its own pending consent. After both approvals and before activation, either institution's verified authorized representative may cancel by withdrawing its own consent without mutual consent. Notify both institutions, retain the approvals and cancellation record, and require fresh bilateral consent on resubmission. Use authoritative effective times and recheck consent at activation. An earlier effective cancellation prevents activation. If effective times tie while activation is still pending, cancellation takes precedence and the outcome is audited. Once activation has taken effect, use normal termination rules without retroactive cancellation.

## Approved D-01 operating parameters

**Product Owner approved these parameters and durations.** Apply them alongside the eight approved directions. This approval records product policy. Formal architecture approval remains pending, and implementation is not authorized.

| Area | Approved operating parameters |
| --- | --- |
| Autonomous eligibility and authority | Use a standard eligibility checklist and explicit Product Owner approval for each autonomous transition. Confirm that the final affiliation is ending, that the college can operate autonomously, and that the new classification and the end of the final affiliation and primary assignment share an effective instant. If another affiliation remains but none is eligible as primary, escalate for a specific Product Owner decision before cutoff. No automatic extension, parent selection or temporary gap is authorized. |
| Escalation appointments and recusal | Jointly name a primary authority and alternate at establishment and record their authority and validity. Require recusal for a conflict of interest or loss of authority. Refer to the alternate as applicable and require joint approval for replacements. The binding mandate remains limited to termination and its effective date. |
| Dispute clocks and fallback | Allow **10 business days** to respond from verified notice delivery, **5 business days** to refer a dispute from its recording or response expiry, and **15 business days** to decide after the primary accepts the referral. Give the alternate **5 business days** to accept the referral and **15 business days** to decide after acceptance. Any extension must be approved and recorded before the affected deadline. If the alternate cannot act, return the case to both institutions’ authorized representatives and record the outcome. A missed deadline leaves the affiliation active. |
| Minimum notice | Measure from verified delivery. Require **30 calendar days** of ordinary notice and **60 calendar days** for a defined academic or operational handover, such as an active examination cycle. Shorter notice is unavailable at launch. Any future exception needs separate Product Owner approval of its grounds, authority and evidence. Urgent grant restrictions remain separately authorized and audited. |
| Historical catalogue and retention | Start with authorized, non-identifying reports already provided to the recipient institution and relevant relationship audit evidence. Limit access to named institutions, audiences and purposes. Disable export by default. Apply **90 calendar days** of catalogue visibility from termination. Unlisted information remains unavailable and individual records require fresh scoped, purpose-bound, read-only authorization. The original owner approves the separate retention schedule and audit process. Visibility expiry does not trigger deletion. |
| Delegation and reassignment | Cap each delegation at **90 calendar days** and end it earlier when the grantor’s authority ends, or when the delegation expires or is revoked. Preserve the one-level limit. Stop new decisions at effective revocation or expiry. The named institution governance owner reassigns pending work to a verified successor. Preserve attribution and revalidate completed decisions if authority at the time is disputed. |
| Scope-review authority | Name a college reviewer per affiliation to classify programs and departments against clear terms. Verified representatives from both institutions must approve scope changes or expansions. Keep ambiguity unavailable until the decision, rationale, affected scope and effective date are recorded. Classification and interpretation confer no data access. |
| Cancellation effective time | Before activation, a currently verified representative with cancellation authority may withdraw their own institution’s consent. Use verified receipt as the effective instant, record it without backdating, notify both institutions and audit the actor, authority and outcome. Earlier effective cancellation blocks activation. At an effective-time tie while activation is still pending, cancellation prevails. Completed activation follows normal termination rules. |

## Five approved D-01 policy details

**Product Owner approval recorded.** These decisions apply alongside the approved operating parameters. Formal architecture approval remains pending.

1. **Still affiliated with no eligible primary.** Escalate as soon as it is known that no eligible successor will be available at cutoff. Prefer an approved successor and a same-instant handoff. Otherwise, obtain a case-specific Product Owner decision before cutoff. A revised effective date can be agreed through authorized bilateral governance where permitted and requires explicit authorization. If a valid cutoff cannot be moved, any gap requires a separately approved exception with a named accountable owner, expiry and exit criteria. This policy approves no gap in any specific case and authorizes no automatic parent selection or extension. The exactly-one rule remains in force for affiliated colleges. The narrow autonomous exception applies only if the final affiliation ends and expressly approved autonomous classification takes effect at that same instant.
2. **Autonomous-readiness checklist.** Require explicit Product Owner approval for each transition. Record the final affiliation end date, verified college administration, continuity of active academic and operational work, and review of dependent grants and pending work. Confirm continuity of the organization, tenant, record ownership, memberships and internal D-12 structure. Record one effective instant for final affiliation termination, closure of the final primary assignment, and autonomous classification.
3. **Qualifying 60-day notice.** Use 60 calendar days when the affiliation change would materially disrupt an active examination, assessment, results-publication or other essential academic or operational handover. Record the affected activity, accountable owner and expected completion date. Use 30 calendar days otherwise. Both periods start at verified delivery. Shorter notice remains unavailable at launch.
4. **Dispute extension authority.** Both institutions’ authorized representatives must approve and record an extension before the affected deadline, with the reason and revised deadline. An adjudicator cannot extend their own deadline unilaterally. Without timely approval, use the existing alternate referral or bilateral fallback. Missing a deadline never ends an affiliation.
5. **Historical catalogue, audiences and retention.** Include authorized non-identifying reports already supplied to the recipient and relationship audit evidence needed to verify approvals, notices, decisions and effective dates. Name separate reporting and governance audiences and limit each to its authorized purpose. Retain the 90-calendar-day visibility period from termination and disable export by default. The original owner approves a separate retention schedule by record class. Unlisted material remains unavailable, and individual records require fresh, scoped, read-only authorization.

## Open D-01 parameters

These items remain **Open**. The approved durations and [five policy details](#five-approved-d-01-policy-details) are settled. Record case-specific decisions, assignments and evidence before applying the policy.

| Area | Remaining details |
| --- | --- |
| Autonomous transition | Apply the approved eligibility checklist and record each case-specific Product Owner decision. Decide dated classification representation and any additional lifecycle states, and verify effective-time and cardinality enforcement. A revised date or gap for a still-affiliated college requires its own case authorization. |
| Escalation appointments | Name the actual primary and alternate for each affiliation. Document their jurisdiction, validity and replacement and recusal evidence. |
| Dispute implementation | Define the business-day calendar, receipt and referral evidence, and how both authorized representatives’ timely extension approval is recorded. |
| Notice implementation | Capture the materially affected handover, accountable owner, expected completion date and verified delivery evidence. Shorter notice remains unavailable at launch. |
| Historical catalogue and retention | Identify the exact eligible items, separate named reporting and governance audiences, purposes and audit arrangements. The original owner approves underlying retention schedules by record class. |
| Delegation and reassignment | Name the responsible governance owner and verified successor for each case. Specify revocation propagation and the review process for disputed completed decisions. |
| Scope review | Assign the named college reviewer and bilateral representatives per affiliation. Define and verify evidence of scope interpretations and scope changes. |
| Cancellation and activation | Define representative verification and verified-receipt evidence, authoritative clock and timestamp precision, notification and audit details, and concurrency evidence for activation and cancellation.

## Unresolved Product Owner questions

Use the [Product Owner approval](#product-owner-approval-of-the-eight-d-01-directions) and [approved operating parameters](#approved-d-01-operating-parameters) and [five approved policy details](#five-approved-d-01-policy-details) for current policy, the [open D-01 parameters](#open-d-01-parameters) for remaining details, and the [architecture review](P0-ARCHITECTURE-REVIEW-REPORT.md#9-technical-validation-requirements) for evidence requirements. The earlier [responses](#product-owner-responses-to-follow-up-questions), [nine refinements](#product-owner-review-of-nine-refinements) and options below preserve decision history. The two approvals for establishing an affiliation do not determine who approves termination, a primary-parent designation or a data-access grant.

### Original questions and options

| Priority and unresolved question | Why a decision is needed | Policy options | Recommendation for consideration | Decisions and documents affected |
| --- | --- | --- | --- | --- |
| 1 · Who approves the effective termination date? | The approved date determines when the active affiliation ends and prevents an initiating party from unilaterally treating its request as effective. | Bilateral date approval; delegated governance authority; named authority for uncontested cases with escalation for disputes. | Define named authorities for ordinary and escalated cases. This makes the cutoff attributable even when the parties cannot agree. Confirm whether and when bilateral agreement is required. | D-01.5–D-01.6, D-17 · [ADR-003](../05-decisions/ADR-003-ORGANIZATION-OWNERSHIP.md), [lifecycle](../03-architecture/MULTI-TENANCY.md#16-tenant-lifecycle-and-provisioning) |
| 2 · What happens when the other party disputes termination? | The workflow needs a clear path to resolution while the affiliation stays active during notice and governance. | Bilateral resolution; escalation to a named authority; a defined dispute window and adjudication. | Document a response window and named escalation owner. Require a recorded disposition and approved effective date before the affiliation ends, which avoids cutoff by silence or dispute alone. | D-01.5–D-01.6, D-17 · [ADR-003](../05-decisions/ADR-003-ORGANIZATION-OWNERSHIP.md), [dependency map](DECISION-DEPENDENCY-MAP.md) |
| 3 · Which governance safeguards are mandatory? | An auditable record alone does not establish adequate notice, opportunity to respond or a decision authority. | Common policy; institution-specific rules; common minimum with authorized extensions. | Define common minimums for notice length, delivery/receipt evidence, authorized decision makers, response and escalation, with extensions where an approved policy requires them. This improves consistency while allowing institution-specific obligations to be reviewed. | D-01.4–D-01.6, D-17 · [ADR-003](../05-decisions/ADR-003-ORGANIZATION-OWNERSHIP.md), [audit rules](../01-product/ROLE-PERMISSION-MATRIX.md#176-audit-logging-recommendations) |
| 4 · What happens to existing grants when the affiliation ends? | Review is confirmed, but the outcome for affiliation-dependent grants, independent authorizations and work already underway is open. | Expire relationship-dependent grants at cutoff; require individual revocation; permit separately reauthorized continuation for a valid independent basis. | Review grants before cutover and propose automatic cutoff for affiliation-dependent grants at the effective end. Preserve a grant only after confirming a valid independent basis under approved policy. This limits stale access without canceling unrelated authority. Define in-flight and retry treatment separately. | D-01.6–D-01.7, D-07, D-14, D-17, D-19 · [ADR-008](../05-decisions/ADR-008-CROSS-ORGANIZATION-AUTHORIZATION.md), [grant contract](../03-architecture/MULTI-TENANCY.md#151-proposed-affiliation-grant-contract) |
| 5 · Which historic records may each party see after termination? | Preservation of affiliation history establishes no ongoing rights to institutional content. Historical aggregates, audit evidence, already-disclosed records and new record-level access pose different risks. | No new access; bounded access to previously approved non-identifying reports and relationship evidence; a fresh, separately authorized compliance exception. | Preserve records with their owners and audit history with authorized viewers. Allow only expressly approved historical aggregate or audit views, and require fresh authorization for any eligible record-level access. This retains evidence without extending the defunct relationship’s privileges. | D-01.1, D-01.7, D-07, D-14, D-17 · [Scope](../01-product/SCOPE-AND-BOUNDARIES.md), [P1 response worksheet](P1-DECISION-RESPONSE-WORKSHEET.md) |
| 6 · Who qualifies as the university’s Authorized Official? | A title, affiliation or global identity alone cannot prove authority to bind the university. | Named office with verified assignment; explicitly designated officer per university; bounded substitute under an approved delegation policy. | Require a verified, institution-scoped designation of approval authority with traceable validity. Establish substitution and authority-loss rules separately. This lets institutions name the right official without creating a new system role by implication. | D-01.4, D-03, D-12, D-07 · [ADR-005](../05-decisions/ADR-005-IDENTITY-AND-MEMBERSHIP.md), [permission matrix](../01-product/ROLE-PERMISSION-MATRIX.md) |
| 7 · How does the Primary Administrative Parent change while other affiliations remain active? | A parent change and an affiliation change have different effects. The policy must prevent overlaps and gaps even if the current primary affiliation ends first. | Coordinated same-instant handoff; schedule a successor before termination; governing authority resolves a blocked handoff before the transition. | Use a reviewed effective-dated handoff that preserves other affiliations and triggers review of dependent grants without transferring them. Decide who approves the handoff and how initial assignment or loss of the last eligible affiliation is handled under the exactly-one rule. This avoids an implied exception or a silent change to unrelated rights. | D-01.2–D-01.3, D-01.5–D-01.7, D-02, D-12, D-17, D-19 · [ADR-003](../05-decisions/ADR-003-ORGANIZATION-OWNERSHIP.md), [ADR-013](../05-decisions/ADR-013-DESIGNATION-AND-STRUCTURE.md) |
| 8 · Can the same university and college hold overlapping scoped affiliations? | Concurrent affiliations with different universities are confirmed. Same-pair overlap can make consent, reporting and cutoff ambiguous. | One relationship with dated scopes; several relationships with disjoint scopes; reviewed overlap for explicit purposes. | Prefer one auditable relationship per pair with separately dated and approved scope terms, unless Product identifies a need for several agreements. This reduces duplicate and conflicting authority while preserving approved distinctions. | D-01.2, D-02, D-07, D-19 · [ADR-003](../05-decisions/ADR-003-ORGANIZATION-OWNERSHIP.md), [data model](../03-architecture/DATA-MODEL.md) |
| 9 · How are conflicts between program and department scopes resolved? | A program spanning departments or a department reorganization can yield ambiguous applicability and aggregate counts. | Intersection where both constraints apply; explicit precedence; explicit lists with ambiguity routed for review. | Propose explicit scope terms and reject or route ambiguous combinations for review until precedence is approved. Avoid widening access by combining scopes implicitly. This keeps results explainable and prevents affiliation scope from substituting for a grant. | D-01.2, D-01.7, D-07, D-12, D-14, D-19 · [Permission matrix](../01-product/ROLE-PERMISSION-MATRIX.md#6-scope-model), [hierarchy lifecycle](../03-architecture/DATA-MODEL.md#organizational-hierarchy-lifecycle) |
| 10 · Can either party withdraw a pending request? | Either party can initiate, while activation requires both approvals. Withdrawal rights before activation and treatment after approval need explicit rules. | Initiator withdrawal before activation; either party may withdraw its consent before activation; governance review once both have approved. | Allow an initiator to withdraw an unactivated request and either party to withdraw its own pending consent under an approved cutoff. Preserve prior decisions and require renewed approvals for a resubmission. Define treatment for an approved but future-dated activation. This prevents activation from superseded consent. | D-01.4, D-01.5, D-17 · [ADR-003](../05-decisions/ADR-003-ORGANIZATION-OWNERSHIP.md), [consolidation report](P0-DECISION-CONSOLIDATION-REPORT.md) |
