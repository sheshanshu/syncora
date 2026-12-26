# Syncora P0 decision consolidation report

**P0 PRODUCT OWNER DIRECTIONS RECORDED — PENDING FORMAL ARCHITECTURE APPROVAL — NOT AUTHORIZED FOR IMPLEMENTATION.**

## 1. Executive summary

The Product Owner selected four compatible directions. University and independently managed college tenants remain separate and are connected by an explicit organizational association. They share one PostgreSQL database and one application schema. A global identity may hold several simultaneously enabled memberships. Each organization's configurable internal hierarchy gives every non-root unit exactly one structural parent. These choices reinforce each other if ownership, request context, and scope remain independent checks.

This report records selected product direction and its technical conditions. It does not amend the [central register](../05-decisions/README.md), [architecture drafts](../03-architecture/README.md), ADRs, [product scope](../01-product/SCOPE-AND-BOUNDARIES.md), [permission matrix](../01-product/ROLE-PERMISSION-MATRIX.md), or [formal approval record](FORMAL-APPROVAL-RECORD.md). The four confirmed system roles remain Student, Faculty, Institution Admin and Super Admin.

## 2. Product Owner decision record

| Decision | Selected option | Product Owner direction | Status |
| --- | --- | --- | --- |
| [D-01](../05-decisions/README.md#d-01) | Option 2 | Independent tenants with parent-child organizational association | Selected — Pending Architecture Approval |
| [D-02](../05-decisions/README.md#d-02) | Option A | Shared PostgreSQL database and shared schema | Selected — Pending Architecture Approval |
| [D-03](../05-decisions/README.md#d-03) | Option C | Global identity with multiple enabled organization memberships | Selected — Pending Architecture Approval |
| [D-12](../05-decisions/README.md#d-12) | Option B | Configurable typed hierarchy with one structural parent | Selected — Pending Architecture Approval |

D-01 **Option 2** is the Product Owner's label. It describes the independent-tenant direction with an explicit parent-child association, matching the independent ownership case called A in the historical workshop. It does not select the historical internal-unit alternative.

## 3. Detailed decision analysis

### D-01 · Independent Tenant Ownership with Parent-Child Organizational Association

The [D-01 Product Owner decisions](P0-DECISION-RESPONSE-WORKSHEET.md#confirmed-product-owner-decisions) refine Option 2. A university and each independently managed college remain distinct tenants. A college may have effective-dated affiliations with several universities, potentially limited to programs and/or departments. An affiliated college requires exactly one eligible active Primary Administrative Parent, an administrative designation among inter-organization relationships. The approved autonomous exception below permits zero active assignments under a narrow condition. The designation and its removal leave the college's ownership, internal unit tree and user authority intact.

Either side may initiate an affiliation. Activation requires both the university Authorized Official's and the college Institution Admin's recorded approvals and effective dates. Either institution can initiate termination. The relationship stays active through mandatory notice and governance until the approved effective termination date. A separately authorized, scoped and audited restriction on an individual grant may take effect before that date. Affiliation-dependent grants expire at the effective termination cutoff. Independently justified grants may continue only under separate authorization. Termination triggers a grant review and preserves institutional ownership and history.

Parent reporting remains limited to authorized aggregates and statistics in the baseline. Access to individual student or academic records is a separate, purpose-bound, read-only compliance exception. Parent administrative designation, affiliation and bilateral consent provide no grant. The [D-01 Product Owner responses](P0-DECISION-RESPONSE-WORKSHEET.md#product-owner-responses-to-follow-up-questions) distinguish approved product policy from design details that remain open.

The [Product Owner approval of the eight D-01 directions](P0-DECISION-RESPONSE-WORKSHEET.md#product-owner-approval-of-the-eight-d-01-directions) and [approved D-01 operating parameters](P0-DECISION-RESPONSE-WORKSHEET.md#approved-d-01-operating-parameters) establish the product-policy baseline for this review. Formal architecture approval remains pending.

- **Escalation and notice.** Jointly name the primary and alternate and require recusal for conflict or loss of authority. Jointly approve replacements. The response, referral and primary decision periods are **10, 5 and 15 business days** respectively. The alternate has **5 business days** to accept and **15 business days** after acceptance to decide. Both institutions’ authorized representatives must approve and record the reason and revised deadline before the affected deadline. Adjudicators cannot extend their own deadlines unilaterally. Ordinary notice is **30 calendar days**, with **60 calendar days** when the change would materially disrupt an active examination, assessment, results publication or other essential handover. Record the activity, accountable owner and expected completion date. Both periods start at verified delivery. Shorter notice is unavailable at launch. Missed deadlines return to the approved alternate or bilateral path without ending the affiliation.
- **Primary-parent boundary.** Affiliated colleges retain exactly one eligible primary. The narrow exception requires the final affiliation to end at the same instant as an expressly approved autonomous classification. Require case-specific Product Owner approval of autonomy with evidence of the final affiliation end date, verified college administration, continuity of academic and operational work, review of grants and pending work, and a shared effective instant. Preserve ownership, memberships, D-12 hierarchy and history. If other affiliations remain without an eligible successor, escalate as soon as known and prefer an approved same-instant handoff. Otherwise obtain a case-specific Product Owner decision before cutoff. A revised date requires explicit authorization through permitted bilateral governance. If a valid cutoff cannot move, a gap requires separate approval with a named owner, expiry and exit criteria. No automatic extension, substitute primary or gap is authorized.
- **Visibility and delegation.** The initial catalogue is limited to approved non-identifying reports already supplied to the recipient and audit evidence for approvals, notices, decisions and effective dates. Name reporting and governance audiences separately and restrict each to its purpose. Export is disabled by default. Visibility lasts **90 calendar days from termination**. The original owner approves separate retention by record class. Delegation ends within **90 calendar days**, sooner if the grantor’s authority ends or the assignment expires or is revoked. A named institutional governance owner assigns pending work to a verified successor.
- **Scope and cancellation.** Name a college reviewer per affiliation. Changes or expansions require representatives from both institutions and ambiguity fails closed. A currently verified representative with cancellation authority may withdraw their institution’s consent before activation. Verified receipt sets the effective time without backdating. Cancellation wins a tie while activation is pending. Completed activation uses termination rules.

The [five approved D-01 policy details](P0-DECISION-RESPONSE-WORKSHEET.md#five-approved-d-01-policy-details) settle the product-policy direction. The [remaining D-01 details](P0-DECISION-RESPONSE-WORKSHEET.md#open-d-01-parameters) cover case-specific approval and assignment, catalogue and retention details, and technical enforcement and evidence. The autonomous exception does not authorize any gap for a still-affiliated college. Affiliation-dependent grant expiry and independently approved access remain separate from the affiliation lifecycle.

**Architecture design direction and evidence.** The [approved D-01 architecture recommendations](P0-DECISION-RESPONSE-WORKSHEET.md#approved-d-01-architecture-recommendations) record Product Owner concurrence with effective-dated classification and combined database and serialized-transition enforcement of the primary rule. Dated classification stays separate from affiliation status. Verify the approved same-instant transition, no overlapping primary periods, exactly one eligible primary while affiliated, and the separately authorized no-successor path.

Record authoritative triggers and calendar versions for notice and dispute deadlines. Verify expiry, approved revisions, recusal and fallback without early termination. Serialize activation with consent changes and verify earlier cancellation, pending-time ties, duplicates and retries. Enforce D-19 authorization at protected disclosures and effects, including cutoff, cache and queue behavior, catalogue expiry and tenant-isolated reads and mutations. D-05 RLS review remains separate.

Resolve the two canonical wording findings before unconditional sign-off and record the reviewed revision, evidence, owners and any explicitly deferred gates. See the [validation checklist for the six recommendations](P0-ARCHITECTURE-REVIEW-REPORT.md#validation-for-the-approved-d-01-recommendations). Technical validation has not been executed. Formal architecture approval remains pending.

### D-02 · Option A — Shared PostgreSQL Database and Shared Schema

One PostgreSQL database and a shared schema serve all organizations. `organization_id` identifies ownership for tenant-owned records. Platform, global reference and relationship-owned classifications remain explicit. Appropriate tenant-aware composite keys protect same-organization relationships. The exact D-19 repository mechanism, exceptional relationships, connection pooling, runtime and migration roles, host and recovery targets are technical follow-ups. D-05 RLS remains a separate proof and adoption decision. Tenant-specific export or restoration is not enabled by choosing the shared database.

Shared resources make cross-tenant safety and noisy-neighbor mitigation measurable gates. Review representative tenant skew, concurrency, job backlog, index/query plans, recovery time and acceptable data loss with Operations. Do not promise independent recovery from a whole-database backup.

### D-03 · Option C — Global Identity with Multiple Enabled Organization Memberships

A person has one global identity under an approved verification and linking policy, and can hold several simultaneously enabled memberships. Each institution independently enables, suspends or revokes its own membership and assigns only its own authority. A local visiting appointment or administrative responsibility gives no automatic system role. Multiple enabled memberships express eligibility, while each protected institutional operation uses one validated membership and organization. Platform operations retain their distinct authorization path.

Entering or switching an organization requires explicit selection and a new validated context. Confirm context establishment and expiry, concurrent sessions per tab/device, selection and renewal races, invalidation and logout semantics, and whether stale responses should be discarded on context changes. An institution suspension or revoked membership must invalidate affected authorization without taking down valid memberships elsewhere. A global account-security event may have different scope; D-04 must define that distinction. The selection does not settle identity proof, login uniqueness, which contact identifiers are verified, invitation deduplication/linking, account recovery, provider, credential format or session transport.

### D-12 · Option B — Configurable Typed Hierarchy with One Structural Parent

Each organization has a configurable internal typed hierarchy. Every non-root unit has exactly one structural parent within the same organization. Levels are optional, custom types are subject to approval and validation, and a university can use campuses, faculties, schools, departments, academic units, administrative units or research centres. Colleges and schools can use shallower structures. Decide root handling, depth, type names and permitted parent-child pairs before implementation. A shared service, program, location or research collaboration can use explicit non-structural associations. Those associations and structural ancestor links confer no authorization by default. No generalized graph of structural parents is selected.

Moves, mergers, splits, deactivation and reactivation preserve effective history. Review teaching and other assignments, designations, responsibilities, delegations and permissions before activating changed scope. Preserve tenant ownership and audit provenance. Validate cycles, self-parenting, invalid parent types, cross-organization parentage and moves into a descendant. D-11 governs assignment policy and D-19 governs context and cache invalidation.

## 4. Cross-decision compatibility

Shared infrastructure changes storage placement. It does not merge tenant authority. A typed hierarchy is local to a tenant. An affiliation connects organization boundaries. An operation that crosses those boundaries requires its own authorization. A global identity can hold separate roles across tenant boundaries without carrying one tenant's privileges into another.

| Scenario and expected behavior | Controls and traceability | Failure mode and outstanding question | Required validation evidence |
| --- | --- | --- | --- |
| **A · University and independent colleges.** U, A and B own their records. A and B remain isolated. | Separate organization ownership and scoped memberships; inter-organization affiliation; bounded grants; shared-schema integrity and repository enforcement. D-01, D-02, D-07, D-19; ADR-003, ADR-004, ADR-008. | Treating association as ancestry exposes siblings or gives U raw access. Which parent oversight operations launch? | With synthetic U/A/B records, prove allowed own-tenant operations, sibling/parent denials, and an explicitly granted record/action only. Verify matching IDs, exports and counts respect scope. |
| **B · Faculty works at multiple institutions.** One identity, independently enabled memberships and distinct permission sets. | Explicit context selection and server binding; authorization derived from current membership; fresh validation on switch; context-specific state and jobs. D-03, D-04, D-15, D-19; ADR-005, ADR-007, ADR-011. | Old role, pending UI response or background job acts under the new context. What are the tab/device and renewal semantics? | Run concurrent reads and writes in A/B, then switch during requests and verify response/cache separation, resource checks, and actor/organization audit. |
| **C · Department restructuring.** One same-organization structural parent before and after; prior effective links survive. | Non-structural links remain separate. Verify move/merge/split, assignment/delegation review, cache invalidation and retained history. D-01, D-11, D-12, D-19; ADR-003, ADR-013. | An old or inherited scope still applies after a move, or history silently shifts. Which role owner approves current-scope changes? | Review move, merge and split fixtures. Reject a cycle and cross-organization parent. Prove old history is readable by authorized actors and obsolete scope cannot act. |
| **D · Parent examination oversight.** College submissions stay college-owned; the university performs only approved actions. | Review resource type, actor, action, purpose, applicable affiliation, expiry and revocation; run authorized operation through a dedicated constrained repository path. D-01, D-02, D-07, D-15, D-19; ADR-003, ADR-004, ADR-008. | A read grant becomes edit, export or sibling access. Who can approve and revoke a grant? | Exercise allowed subset, wrong actor, wrong action, another college, expired/revoked grant and audited use. Cover nested records, lists and exported results. |
| **E · College changes affiliation.** Existing record ownership and college memberships stay intact. | Effective affiliation history; review or revoke related grants; classify pending jobs/exports and audit provenance. Separate approval and reconciliation for true ownership change. D-01, D-07, D-17, D-19; ADR-003, ADR-008. | Old parent retains stale authority or new parent inherits it. Which pending deliveries or support grants must end? | Show old and future parent access denied absent current grants, preserved audited history, unchanged ownership and control of pending work. |
| **F · User has three memberships.** All three may be enabled and explicitly selected; suspension of one leaves the other valid contexts usable. | Validate membership status on protected requests, invalidate affected session binding/cache/jobs, separate organization device and notification context as appropriate. D-03, D-04, D-08, D-09, D-17, D-19; ADR-005, ADR-007, ADR-010, ADR-011. | Revocation hits the global identity or stale context still serves the suspended organization. How do global security incidents differ from scoped suspension? | Use simultaneously enabled U/A/B memberships. Verify isolated loss of A access, continued B and U access, safe re-entry and independent delivery/audit evidence. |

## 5. Security and isolation analysis

Use three separate controls: tenant ownership and referential integrity, context-scoped repository execution, and resource/action authorization. Match the ordinary operation's authenticated identity, validated session, organization and membership to the route first. Then evaluate assigned role, required action, resource ownership, relevant organizational or delegated scope, and any explicit cross-organization grant. Validate the grant before target content is read. Lookups, nested results, counts, aggregates, exports and jobs use the same boundary. Keep absent and unauthorized foreign resources indistinguishable where concealment applies. Use a safe denial when disclosure is permitted. Audit actor, purpose, resource/action, target organization, outcome, grant use and revocation as required.

Affiliation is relationship metadata. Institutional sharing under D-07, platform support under D-14 and authorized aggregate disclosure under D-14 are distinct. No parent, sibling, title or platform role has standing access to underlying college records. Affiliation-dependent grants expire at the effective cutoff, and any continuing independently justified access requires separate authorization. The specific grant conditions, cutoff enforcement evidence and aggregate thresholds remain open.

## 6. Database and data architecture implications

Use canonical `organization_id` on tenant-owned records, including joins where appropriate. Classify platform Organization metadata, memberships, affiliations and grants independently from operational rows. Composite foreign keys protect valid same-organization references. A repository must still scope reads, writes, joins, nested/batch operations and transactions to the validated context. Fail closed on missing, stale, invalid or mismatched context. Apply scope before filtering, paging, totals and reporting. Check queued work and downloads at execution or retrieval. A grant follows a bounded target path without mutating ownership.

Review Prisma query coverage, reviewed raw data-access exceptions, transaction propagation, pool recycling and rollback, database role separation, scoped cache invalidation, job retry and workload partitioning. D-06 evaluates hosts and pool choices. D-05 requires a proof before adopting RLS or an explicit deferral and compensating independent controls. D-17 governs approved restoration and retention; whole-database backup evidence is separate from tenant-specific restore.

## 7. Identity and session architecture implications

Model person identity, membership, title, duty, system role, permission, scope and delegation independently. The institution controls membership status and assignment, while identity linking and account recovery need an approved global policy. Require verified invitation redemption and identity resolution. Shared, changed or recycled email or phone does not prove identity linking. Historical memberships and assignments remain auditable.

Next.js needs an explicit selector and safe handling of concurrently rendered/outstanding responses. NestJS must validate entry and switching and reject stale or revoked membership bindings. Cache keys must reflect the organization and relevant membership/authorization scope. Clear or invalidate stale local data when context changes; backend checks cannot depend on the client. Jobs and notifications retain validated tenant/resource/recipient context. Decide per-tab/device concurrent behavior, logout, credential and refresh rules, CSRF if applicable, binding version and revocation propagation under D-04, D-15, D-17 and D-19.

## 8. Organizational hierarchy implications

The structural edge belongs to the organization and defines one parent for each non-root unit. Associations for shared services, research and academic coordination remain separately governed relationships. They grant no role, permission or inherited child-unit access. Capture effective history during approved restructure and reassess affected roles, teaching assignments, duties, delegations and permission scopes before changes take effect. Reject cycles and mismatched parentage. Invalidate stale authorization and keep historical records explainable. An ownership transfer between organizations is a separately governed D-01 migration rather than a D-12 reparenting.

## 9. ADR and document impact matrix

These are proposed follow-up actions after formal approval. No canonical source has been edited. The [crosswalk](../05-decisions/README.md#decision-crosswalk) owns decision IDs and current status.

| Selected decision | Direct ADR | Indirect ADRs and review | Architecture and product document alignment |
| --- | --- | --- | --- |
| D-01 | [ADR-003](../05-decisions/ADR-003-ORGANIZATION-OWNERSHIP.md) | ADR-004 ownership input; ADR-005 membership boundary; ADR-008 grants; ADR-012 file provenance; ADR-013 separate hierarchies. | Multi-Tenancy, Data Model, Auth, API, System Architecture and Schema Conventions. Product scope already separates platform and institution responsibilities. Review only the matrix's college and Parent University/Affiliation wording for precision after approval. |
| D-02 | [ADR-004](../05-decisions/ADR-004-DATABASE-ISOLATION.md) | ADR-002 backend pattern stays accepted; ADR-003 ownership assumptions; ADR-006 RLS; ADR-009 host and pool; ADR-011 Redis; ADR-012 storage/recovery. | Multi-Tenancy, Schema Conventions, Data Model, System Architecture, Auth, API and relevant deployment docs. No scope or permission change required. |
| D-03 | [ADR-005](../05-decisions/ADR-005-IDENTITY-AND-MEMBERSHIP.md) | ADR-007 session/provider; ADR-008 grant actor; ADR-010 recipient/device association; ADR-011 queues/caches; ADR-013 membership-scoped assignments. | Multi-Tenancy, Auth, Data Model, Schema Conventions, API and System Architecture. Clarify membership-scoped role evaluation in future technical references; retain matrix roles and grants. |
| D-12 | [ADR-013](../05-decisions/ADR-013-DESIGNATION-AND-STRUCTURE.md) for hierarchy only | ADR-003 ownership/affiliation distinction; ADR-005 membership contexts; ADR-008 scope semantics. D-11 in ADR-013 remains separately pending. | Data Model, Multi-Tenancy, Auth, Schema Conventions, API and System Architecture. Preserve flexible product scope and role grants; clarify hierarchy-derived scope in matrix only if required, without implicit inheritance. |

| Decision | Security and data-model impacts | API and frontend impacts | Operations, proof and dependent decisions |
| --- | --- | --- | --- |
| D-01 | Ownership stays independent; model association and grants with distinct purpose/effective history. | Separate ordinary tenant APIs from explicitly granted parent operations. Label the currently selected institution and avoid exposing hidden college records. | Validate multiple university affiliations, single-primary handoff, notice-period activity, scoped grant restriction and the effective termination cutoff. D-07, D-14, D-15, D-17, D-19. |
| D-02 | Shared blast radius requires scoped queries and appropriate tenant-aware keys. Ownership constraints do not substitute for query authorization. | Constrain nested, batch, totals and exports before filtering. Safe errors and explicit reports reveal only authorized data. Frontend cannot compensate for missing backend scope. | Measure query/worker contention, verify backup/restore, pool context and separated privileges. D-05, D-06, D-08, D-10, D-15, D-17, D-19. |
| D-03 | Global identity, independent memberships and scoped roles. Revocation is membership-specific unless global policy applies. | Explicit organization entry and fresh binding; partition query and UI state; pin job/notification processing to verified organization/actor context. | Test concurrent sessions, wrong-binding denials, isolated suspension, revocation and notification/device context. D-04, D-07, D-08, D-09, D-11, D-13, D-15, D-17, D-19. |
| D-12 | One structural parent and separate associations; effective history and authorized reassignment. | Review authorized move/split actions and affected scopes before changes. Present only permitted units and clear stale scope. | Verify cycle rejection, historical links, invalid/missing contexts, reorganization and invalidation. D-07, D-11, D-13, D-15, D-17, D-19. |

### ADR-by-ADR disposition

| ADR | Disposition and proposed review |
| --- | --- |
| ADR-001 · Technology stack | No change. Next.js, NestJS, Prisma and PostgreSQL direction remains in force. |
| ADR-002 · Backend architecture | No status or design change to the modular monolith. D-19 still defines how the accepted repository/service boundary will be enforced. |
| ADR-003 · Organization ownership | Record the independent-tenant and affiliation selection after sign-off. Clarify the Primary Administrative Parent designation and cross-reference the approved affiliation lifecycle and separate grant policy. |
| ADR-004 · Database isolation | Record shared database/schema direction and the required application, data-integrity and operational evidence. |
| ADR-005 · Identity and membership | Replace launch one-enabled recommendation as applicable with Option C after sign-off. Keep linking, identifiers, recovery and membership lifecycle decisions explicit. |
| ADR-006 · RLS | Keep proof-of-concept required before adoption. Validate intended non-privileged roles, context propagation, pool reuse, rollback, jobs and maintenance paths. |
| ADR-007 · Authentication | Evaluate provider and session design against explicit entry/switching and membership-specific invalidation across concurrent tabs/devices. |
| ADR-008 · Cross-organization authorization | Confirm eligible grant parties, permitted actions, activation, revocation, audit and affiliation-change effects. No automatic parent access. |
| ADR-009 · PostgreSQL hosting | Compare approved-role, pool and restore capabilities against the selected topology; no provider is selected here. |
| ADR-010 · Notification providers | Review per-recipient organization/device context, suspension of one membership and retry delivery. Provider approval remains separate. |
| ADR-011 · Redis responsibilities | Review tenant and membership-aware cache keys, job context, revalidation and invalidation if queues/caches use Redis. Selection of responsibilities remains open. |
| ADR-012 · File storage | Review owner isolation and lifecycle for exports, attachments and files tied to affiliation or membership changes. Storage provider remains open. |
| ADR-013 · Designations and structure | For D-12, record exact single-parent typed hierarchy and separate associations. Leave D-11 designation/duty multiplicity and assignment lifecycle pending. |

## 10. Unresolved decisions and source alignment

### Confirmed contradictions or stale wording to correct after formal approval

| Finding in current sources | Proposed follow-up |
| --- | --- |
| Multi-Tenancy C-01 describes parent scope as “grant-mediated, not tenant-crossing,” while C-02 and the grant contract require authorization for crossing independent organizations. | State that parent actions targeting an independent college are cross-organization operations. The approved grant authorizes the action without altering the owner or tenant context. [Source evidence](../03-architecture/MULTI-TENANCY.md#263-cross-document-issues-and-review-dependencies) |
| The relational sketch says ownership on child rows “makes a missing join unable to leak.” | Scope the guarantee to integrity of stored, constrained relationships. Query reads, joins and projections still need repository enforcement and independent authorization; RLS, if separately adopted, is defense in depth. [Source evidence](../03-architecture/MULTI-TENANCY.md#13-database-multi-tenancy-implementation-assuming-adg-2-option-a-is-approved) |
| The earlier approval brief recommends one enabled launch membership, and older architecture language describes switching only “if approved.” The Product Owner now selected C as direction. | Update those baselines only after technical acceptance. Separate concurrently enabled memberships, one validated context per protected operation, and any approved session/device concurrency policy. Treat transition as session/API/UI/job/cache work, not a schema-only relaxation. [Earlier brief](P0-DECISION-BRIEFS.md#d-03--identity-and-organization-membership) · [Current binding draft](../03-architecture/MULTI-TENANCY.md#84-session-binding-and-revocation) |
| The Data Model still presents a typed tree, DAG and fixed hierarchy as live options; the source register leaves affiliation and physical database choices pending. | Preserve the options as history and record selection versus approval. A generalized structural graph and alternative physical isolation are not selected launch directions. Pending canonical statuses stay unchanged now. [Hierarchy draft](../03-architecture/DATA-MODEL.md#organizational-hierarchy-lifecycle) · [Decision register](../05-decisions/README.md#open-decision-register) |

### Remaining approvals and constraints

- **P0 formal review:** D-01 retains the [unresolved D-01 questions](P0-DECISION-RESPONSE-WORKSHEET.md#unresolved-product-owner-questions). Product has settled the ownership, affiliation and primary-parent directions and recorded follow-up responses on termination, grant cutoff and related policy. The remaining operating rules and control evidence still require review. D-02 entity ownership, constraint exceptions, load and recovery evidence. D-03 linking, verification, concurrent session/device behavior and revocation expectations. D-12 roots/depth/type rules, effective history and authorization changes during reorganization. The four directions are selected; these conditions still need review.
- **P1 technical/access gates:** D-04 authentication provider and session contract, D-05 RLS proof and adoption/deferral, D-06 host/pool/role compatibility, D-07 grant governance, D-11 designations and duties, D-13 employee leave and specialized authorities, D-14 support and aggregates, D-15 REST/versioning, tenant routes and forwarding, D-17 lifecycle/retention/recovery, D-19 Prisma isolation and cache invalidation.
- **P2 feature gates:** D-08 Redis duties, D-09 delivery providers, D-10 storage, D-16 module decisions and D-18 messaging retention/moderation. These govern their affected paths; confirmed modules remain in scope. Provider rollout or optional integration timing needs separate approval. MT-D11 tenant-specific export/restore remains deferred.

See the [register](../05-decisions/README.md#open-decision-register) for decision owners and dependencies. Nothing in this report supplies an approval for those items.

## 11. Risks and mitigations

| Risk | Mitigation and owner function |
| --- | --- |
| Critical · Incorrectly inheriting parent/sibling access or moving ownership with affiliation | Explicit relationship, grant validation and tests across three synthetic institutions. Product and Architecture confirm resource-specific policies. |
| Critical · Stale membership/session/cache authorizes the wrong tenant | Explicit bound context, scoped invalidation, attempt/renewal race tests, deny stale bindings, audit by membership and organization. Architecture. |
| Critical · Shared-schema query leaks or inconsistent cross-organization references | Appropriate composite integrity plus mandatory scoped Prisma repositories and reviewed exceptions. Prove joins, raw-path controls, totals, exports and jobs. Architecture. |
| High · Reorganization silently expands scope or rewrites history | Effective dated edges, pre-change impact review, explicit reassignment and revalidation. Product and Architecture. |
| High · Migration or duplicate account linking loses provenance | Verified operator workflow. Preserve references and as-of history; avoid automatic ownership or identity merges. Product and Architecture. |
| High · Noisy neighbors and ambiguous recovery outcomes | Benchmark skewed tenants, background fairness, and pool usage; rehearse isolated restores and agree operational targets without promising tenant-specific restore. Architecture and Operations. |
| High · Grant and job lifecycle mismatch | Define suspension/expiry effects, recheck context at execution, validate revocation propagation and audited terminal outcomes. Architecture and Operations. |

## 12. Implementation readiness assessment

| Category | Readiness gate |
| --- | --- |
| **A · Potentially safe foundations** | After explicit baseline authorization, neutral tooling, public-only Next.js/NestJS shells, TypeScript configuration, framework-independent contracts, safe logging/error conventions, non-provider-specific development Docker and CI foundations can be reviewed. No binding-dependent behavior, schema or protected paths. |
| **B · Blocked by formal P0 approval** | Tenant ownership and relationships, shared-schema design and appropriate constraints, global identity and membership persistence, hierarchy and scoped reorganization. Confirm classification, ownership exceptions and effective history first. |
| **C · Blocked by affected P1 approvals** | Authentication/session/selector, protected routes and guards, context resolution, D-07 grants, D-14 platform support, tenant-aware repositories and approved lifecycle behavior. Do not use P0 selection as an authorization bypass. |
| **D · Requires technical validation** | D-19 Prisma isolation proof; provider/pool/role compatibility; D-05 RLS proof before adoption; queue/caching context and revocation tests; workload testing and observed backup/recovery. No evidence was generated by this documentation task. |
| **E · May be deferred** | Tenant-specific export/restore remains deferred. Approve the timing of optional integrations such as provider selection for delivery and storage before the affected feature is enabled. Do not defer any confirmed module or its required notification behavior by inference. |

## 13. Formal approval checklist

- [ ] Product Owner confirms the four selected directions and the terminology mapping for D-01 Option 2.
- [ ] Architecture approves ownership classifications, exact scope boundaries, hierarchy invariants and explicit conditions for any source changes.
- [ ] Product and Architecture resolve or explicitly gate cross-organization operations, identity linking/recovery, concurrent context behavior, and role/scope implications. Preserve pending P1/P2 decisions independently.
- [ ] Architecture and Operations agree the required Prisma/context, database role/pool, RLS and recovery evidence or documented deferrals. No proof is claimed here.
- [ ] Review synthetic scenarios A–F, name accountable owners for each outstanding question, and require security and operational evidence before affected work proceeds.
- [ ] Record dated, attributable decisions and conditions against the immutable reviewed baseline in the [formal approval record](FORMAL-APPROVAL-RECORD.md) once approval actually occurs. Reconcile the register, ADRs and architecture sources only through that review process.

## 14. Final status

**P0 PRODUCT OWNER DIRECTIONS RECORDED — PENDING FORMAL ARCHITECTURE APPROVAL — NOT AUTHORIZED FOR IMPLEMENTATION.**
