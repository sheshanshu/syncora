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

The Product Owner retained all nine recommendations with the assessments below. This records the latest review position. The additional details must be resolved before treating the refinements as final Product Owner directions. Formal D-01 and architecture approval remain pending.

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

**Proposed Product Owner directions.** The latest assessment recommends accepting all eight proposals. “Approve” below records the assessment of the proposal. The operating parameters remain open, the autonomous exception requires an explicit policy decision, and formal architecture approval remains pending. The [previously confirmed directions](#confirmed-product-owner-decisions), earlier responses and refinement assessments are retained as decision history.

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

## Open D-01 parameters

All entries are **Open**. No timing values, approver identities or new lifecycle states have been selected.

| Area | Parameters requiring a decision |
| --- | --- |
| Escalation authorities | Joint appointment procedure, named primary and alternate, authority validity and jurisdiction, replacements, recusal criteria and referral handoff. |
| Dispute clocks and fallback | Response, escalation and decision periods, the alternate’s acceptance and decision deadline, authorized extension rules, bilateral fallback owner and recorded outcome. The proposed fallback does not terminate the relationship. |
| Notice | Minimum notice duration, conditions for longer notice, and the approval authority and evidence for any shorter-notice exception. |
| Autonomous transition | Eligibility and approving authority, whether and how to narrow D-01.3, representation of dated institutional classification versus relationship termination, any additional lifecycle states, timing and cardinality checks, and an explicit decision for Case C. |
| Historical access and retention | Catalogue entries, authorized institutions, audiences, purposes, visibility expiry, export limits and audit. Decide underlying retention and its audit separately from visibility. |
| Delegation and reassignment | Validity and duration, revocation and expiry effects, verified reassignment authority, and the process for disputed completed approvals. |
| Scope review | Eligible college classifier and bilateral approvers, evidence and review process for ambiguous or changed terms. |
| Cancellation effective time | Verification of representative authority, effective-time and equal-time semantics, ordering relative to activation, and notification and audit requirements. |

## Unresolved Product Owner questions

Use the [open D-01 parameters](#open-d-01-parameters) for current policy questions and the [architecture review](P0-ARCHITECTURE-REVIEW-REPORT.md#9-technical-validation-requirements) for evidence requirements. The earlier [responses](#product-owner-responses-to-follow-up-questions), [nine refinements](#product-owner-review-of-nine-refinements) and options below preserve decision history. The two approvals for establishing an affiliation do not determine who approves termination, a primary-parent designation or a data-access grant.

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
